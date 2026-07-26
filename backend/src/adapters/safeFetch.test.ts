import { test } from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
import * as http from "node:http";
import { Agent } from "undici";
import {
  assertPublicHttpUrl,
  safeFetch,
  SsrfError,
  buildPinnedLookup,
  buildPinnedDispatcher,
} from "./safeFetch";

const nodeRequire = createRequire(__filename);
const dnsPromises = nodeRequire("node:dns/promises");

test("assertPublicHttpUrl rejects non-http scheme", async () => {
  await assert.rejects(() => assertPublicHttpUrl("file:///etc/passwd"), SsrfError);
  await assert.rejects(() => assertPublicHttpUrl("not a url"), SsrfError);
});

test("assertPublicHttpUrl blocks internal IP literals", async () => {
  const blocked = [
    "http://127.0.0.1/",
    "http://10.0.0.1/",
    "http://172.16.5.4/",
    "http://192.168.1.1/",
    "http://169.254.169.254/",
    "http://0.0.0.0/",
    "http://[::1]/",
    "http://[fe80::1]/",
    "http://[fc00::1]/",
    "http://[::ffff:127.0.0.1]/",
  ];
  for (const u of blocked) {
    await assert.rejects(() => assertPublicHttpUrl(u), SsrfError, `expected block for ${u}`);
  }
});

test("assertPublicHttpUrl blocks hostname resolving to internal", async () => {
  const real = dnsPromises.lookup;
  dnsPromises.lookup = async () => [{ address: "127.0.0.1", family: 4 }];
  try {
    await assert.rejects(() => assertPublicHttpUrl("http://sneaky.example/"), SsrfError);
  } finally {
    dnsPromises.lookup = real;
  }
});

test("assertPublicHttpUrl allows a public host", async () => {
  const real = dnsPromises.lookup;
  dnsPromises.lookup = async () => [{ address: "93.184.216.34", family: 4 }];
  try {
    await assert.doesNotReject(() => assertPublicHttpUrl("http://example.com/"));
  } finally {
    dnsPromises.lookup = real;
  }
});

test("safeFetch rejects a public->internal redirect at the hop", async () => {
  const realLookup = dnsPromises.lookup;
  const realFetch = globalThis.fetch;
  dnsPromises.lookup = async (host: string) => {
    if (host === "internal.example") return [{ address: "10.0.0.5", family: 4 }];
    return [{ address: "93.184.216.34", family: 4 }];
  };
  globalThis.fetch = (async () =>
    new Response(null, {
      status: 302,
      headers: { location: "http://internal.example/secret" },
    })) as typeof fetch;
  try {
    await assert.rejects(() => safeFetch("http://public.example/start"), SsrfError);
  } finally {
    dnsPromises.lookup = realLookup;
    globalThis.fetch = realFetch;
  }
});

// --- Fix 2: IPv6 IPv4-compatible form (::a.b.c.d) must be blocked, not just ::ffff:a.b.c.d ---

test("assertPublicHttpUrl blocks IPv4-compatible IPv6 literals (::a.b.c.d)", async () => {
  const blocked = ["http://[::127.0.0.1]/", "http://[::169.254.169.254]/", "http://[::10.0.0.1]/"];
  for (const u of blocked) {
    await assert.rejects(() => assertPublicHttpUrl(u), SsrfError, `expected block for ${u}`);
  }
});

// --- Fix 1: DNS-rebinding / TOCTOU pinning ---

test("buildPinnedLookup always answers with the pinned address, regardless of hostname/options asked", () => {
  const lookup = buildPinnedLookup({ address: "203.0.113.9", family: 4 });
  const seen: Array<[unknown, unknown]> = [];
  const callback = (err: unknown, addresses: unknown) => seen.push([err, addresses]);
  // Call it as undici's connector would: with the ORIGINAL (attacker-controlled) hostname and
  // arbitrary options. The pinned lookup must ignore both and always return the one validated
  // address - this is the exact function that gets wired into the per-hop Agent in safeFetch.
  lookup("attacker-controlled-host.example", { all: true }, callback);
  lookup("totally-different-host.example", {}, callback);
  assert.strictEqual(seen.length, 2);
  for (const [err, addresses] of seen) {
    assert.strictEqual(err, null);
    assert.deepStrictEqual(addresses, [{ address: "203.0.113.9", family: 4 }]);
  }
});

test("buildPinnedDispatcher pins the real socket to the validated address while preserving the requested Host header (real local server, no mocks)", async () => {
  let receivedHost: string | undefined;
  const server = http.createServer((req, res) => {
    receivedHost = req.headers.host;
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("pinned-ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  // Pin to the real server's IP (127.0.0.1) while requesting a hostname that does not exist
  // and cannot be resolved by real DNS at all - proving the connection never goes through the
  // system resolver for the actual socket, only through our pre-validated pin.
  const dispatcher = buildPinnedDispatcher({ address: "127.0.0.1", family: 4 });
  try {
    const res = await fetch(`http://this-host-does-not-exist.invalid:${port}/`, { dispatcher } as RequestInit);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(await res.text(), "pinned-ok");
    // Host header sent to the server is still the ORIGINAL requested hostname (SNI-equivalent
    // for HTTP), confirming the pin only changes where the socket connects, not what the
    // server/TLS peer sees as the target - this is what keeps HTTPS cert validation correct.
    assert.strictEqual(receivedHost, `this-host-does-not-exist.invalid:${port}`);
  } finally {
    await dispatcher.close().catch(() => {});
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("safeFetch wires a pinned undici Agent into every fetch call it makes", async () => {
  const realLookup = dnsPromises.lookup;
  const realFetch = globalThis.fetch;
  const seenDispatchers: unknown[] = [];
  dnsPromises.lookup = async () => [{ address: "93.184.216.34", family: 4 }];
  globalThis.fetch = (async (_url: string, init?: RequestInit & { dispatcher?: unknown }) => {
    seenDispatchers.push(init?.dispatcher);
    return new Response("ok", { status: 200 });
  }) as typeof fetch;
  try {
    const res = await safeFetch("http://public.example/");
    assert.strictEqual(res.status, 200);
    assert.strictEqual(seenDispatchers.length, 1);
    assert.ok(seenDispatchers[0] instanceof Agent, "expected a pinned undici Agent as the fetch dispatcher");
  } finally {
    dnsPromises.lookup = realLookup;
    globalThis.fetch = realFetch;
  }
});
