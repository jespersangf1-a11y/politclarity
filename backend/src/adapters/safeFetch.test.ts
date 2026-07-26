import { test } from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
import { assertPublicHttpUrl, safeFetch, SsrfError } from "./safeFetch";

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
