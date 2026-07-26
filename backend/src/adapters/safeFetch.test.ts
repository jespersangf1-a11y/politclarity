import { test } from "node:test";
import assert from "node:assert";
import { createRequire } from "node:module";
import * as http from "node:http";
import * as https from "node:https";
import { Agent, fetch as undiciFetch } from "undici";
import {
  assertPublicHttpUrl,
  safeFetch,
  SsrfError,
  buildPinnedLookup,
  buildPinnedDispatcher,
} from "./safeFetch";

const nodeRequire = createRequire(__filename);
const dnsPromises = nodeRequire("node:dns/promises");
// `fetchWithTimeout` now calls undici's OWN `fetch` (imported directly, see Fix A: dropping
// the Node-global-fetch/undici-version coupling), not Node's global `fetch`. Tests that need to
// intercept the outbound call must therefore mock `undici`'s CJS module export (a plain, mutable
// `module.exports.fetch = ...` property - safe to monkey-patch and restore, same pattern as the
// `dns.promises` mocking above) instead of `globalThis.fetch`.
const undiciModule = nodeRequire("undici");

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
  const realFetch = undiciModule.fetch;
  dnsPromises.lookup = async (host: string) => {
    if (host === "internal.example") return [{ address: "10.0.0.5", family: 4 }];
    return [{ address: "93.184.216.34", family: 4 }];
  };
  undiciModule.fetch = (async () =>
    new Response(null, {
      status: 302,
      headers: { location: "http://internal.example/secret" },
    })) as typeof fetch;
  try {
    await assert.rejects(() => safeFetch("http://public.example/start"), SsrfError);
  } finally {
    dnsPromises.lookup = realLookup;
    undiciModule.fetch = realFetch;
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

// --- HTTPS/SNI regression test ---
//
// Claim under test: pinning the connection (via `connect.lookup`) to a validated IP does NOT
// touch TLS SNI/servername, so HTTPS certificate hostname verification still runs against the
// originally-requested hostname, not the pinned IP. This is a real handshake test (not a
// structural guard): a local HTTPS server presents a self-signed cert whose CN/SAN is the test
// hostname below; the client is told to trust that one CA; the pinned dispatcher forces the
// socket to 127.0.0.1 while the request still targets the cert's hostname (which is not, and
// must not need to be, resolvable via real DNS). If pinning ever started overriding
// `servername`/`host` to the IP instead of leaving them as the requested hostname, this
// handshake would fail with a cert hostname mismatch (`ERR_TLS_CERT_ALTNAME_INVALID`).
//
// Cert/key below are a long-lived (100-year), test-only self-signed pair generated once via
// `openssl req -x509 -newkey rsa:2048 -nodes -days 36500 -subj "/CN=safefetch-sni-test.internal"
// -addext "subjectAltName=DNS:safefetch-sni-test.internal"` and committed here so the test is
// fully offline and deterministic (no cert generation, no network, no flakiness).
const SNI_TEST_HOSTNAME = "safefetch-sni-test.internal";
const SNI_TEST_CERT = `-----BEGIN CERTIFICATE-----
MIIDVzCCAj+gAwIBAgIUbTbXGe/fNWkKjCQD/47QgwywQYwwDQYJKoZIhvcNAQEL
BQAwJjEkMCIGA1UEAwwbc2FmZWZldGNoLXNuaS10ZXN0LmludGVybmFsMCAXDTI2
MDcyNjIwMDA1OVoYDzIxMjYwNzAyMjAwMDU5WjAmMSQwIgYDVQQDDBtzYWZlZmV0
Y2gtc25pLXRlc3QuaW50ZXJuYWwwggEiMA0GCSqGSIb3DQEBAQUAA4IBDwAwggEK
AoIBAQC0AnPvNEFGRBrtgmUugscMODAFOqVjtd+lFthmwpqVfzDiCOsE/3IeJ+s6
txu0SPEd+s2Rs0khY4sBBinp8wCHnTHkuFvx5xo6KYgzjOMBCoAhvdFTHe8K8Zfb
LD4xZ6bs3S+F8EMLsQ6NcABEMp+SR+NpFWdpfHYVSM3EMejP4OYeQkW6CtIzbLID
HYGDsN9+BAzTOPfDVf3LiRTmfVu0GSLHT7hRNzt+2Ta6ceqD/XQEAg1nxSE9l8ws
koimOwh9kB3YwL9gy2M9gOFa6BMUTK/CunJLiV/j0BmbsGwqTQIdg8kWi304Txea
UsmiDX2XIkMgduMuLB/zbv9LERJXAgMBAAGjezB5MB0GA1UdDgQWBBS1UzcbTzee
qn/2qrtW3VeFPN+9LDAfBgNVHSMEGDAWgBS1UzcbTzeeqn/2qrtW3VeFPN+9LDAP
BgNVHRMBAf8EBTADAQH/MCYGA1UdEQQfMB2CG3NhZmVmZXRjaC1zbmktdGVzdC5p
bnRlcm5hbDANBgkqhkiG9w0BAQsFAAOCAQEALgYlkCnppzrLQqk8H1LlZSoKM/GE
b41Fm3vPOVrIGsmZTGsznjlwLtwAJ3beq7NwR8SjiKNZe0LEv0G8hIAvSRdVw5aX
YVqnKF3eIdui8gwDmpucHsMU5cNhDDr0C0v5DijkVpCODZflxVzq/j94DJysdGaq
uUFj1Lg3vONWJVCfB1i9k08D/YKHkzkAesM9xUmJh2C6pf+ezfK/UJiQXZuz7sBN
V50BWhuoNPvvbhhCve/6Kp8ldcbIYuq5gj9pcAqgb7ndLkppYWtUPX0tOIveLrkv
Dl/sQ8NqPOwJDyEqxk/grVyAxB4p3XCREijRTYuvoVYURABHgwl/NHBZdw==
-----END CERTIFICATE-----
`;
const SNI_TEST_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC0AnPvNEFGRBrt
gmUugscMODAFOqVjtd+lFthmwpqVfzDiCOsE/3IeJ+s6txu0SPEd+s2Rs0khY4sB
Binp8wCHnTHkuFvx5xo6KYgzjOMBCoAhvdFTHe8K8ZfbLD4xZ6bs3S+F8EMLsQ6N
cABEMp+SR+NpFWdpfHYVSM3EMejP4OYeQkW6CtIzbLIDHYGDsN9+BAzTOPfDVf3L
iRTmfVu0GSLHT7hRNzt+2Ta6ceqD/XQEAg1nxSE9l8wskoimOwh9kB3YwL9gy2M9
gOFa6BMUTK/CunJLiV/j0BmbsGwqTQIdg8kWi304TxeaUsmiDX2XIkMgduMuLB/z
bv9LERJXAgMBAAECggEAJZuNlSAZsxBvf8eKVBlGdKsYfT8vZpGM0/Td6TonCay1
DcRHNZgYw2wbnPy8cQH8PgM0B4ipcqxVUjVzdEkshyi0T9CkhPl/ZT9gEUUR+Bm1
g1cg8HiEhIjM7SFlLPU2zq23TAhSOZMYMzx/EcBxziHuxPmPzV4PXYsEUkULGsLL
vcA0cHx/WIeKFu5MCQC0caDnF8Pis3cN3WmoAmevdVsix/4W7csVuzUKL86y60vI
MH/zQ4cRQNKV9FUkEW8h8mvZKSGvUtAnWG4QEueZwTkPa3yw+g3hCWBR4DWyCBo8
7j9OOsm8/SqijsDK3Ecba7oMyH+89421zW67WPr0YQKBgQDrQksFi0S1trTny5uu
bOXHO9GrNP+PQamlNPFhYf4nq2iqWvd2HdhoiLL84+WohLyZii47NoMtGJXx50UR
Wvd2pN+OaAy3de8/i2kGC6QvtuF7EnZ3IGe6K/bzyFJExSuYKuXd/XoJ3blBlqV+
WXK82JZK4j+E/LDYAtjLvU8LCwKBgQDD4TO2omEAMrLOD0OLmsfaEOLeM+UAQ5Dy
3hlbfZ9Ap1dlJOffQhDnVfnZuCrVJJjQX8xr5FTvb1mG+hUkmtqA/XOwxwfJAuBv
0bPH2LtjKZzaaLDwWP98cvFko0l4box9weziwd2gZZYQxZ1op8XpTSPuBjCvM7/8
a3QofY+FZQKBgQCr4fGCCXCX+vdNa3tBAxsWZ2QW3E/jUKwrofTBm6DfRuLfpDqs
t72HEmkDT1ZZuzE4VLbWWEuaxR24caoKthWbP3Z+SxMPb0DvgmGnIxZALjOrgZ/A
BZMDeF+jWTaSPCRPtvffKvThBHf3raMYHy4vP2b/KzIRbbWe/OV8ZcG8ZQKBgDaF
vuE9PYbSldaphQGc6bgXLy7ufvWd2QDhNWm0A9n5Omha53fLae0aj1s82h9N+oM1
xy7Y9ZNYCTF69tujhuKUqdkw7UfUVyiI1GPyPeaSNKjOr0GXZDX9wJdkpBSzoMN4
cTmFAO2emTC98NyqpnoUEMY2TuLVosDeIA0NNh/JAoGBAKt2+s9v+JwkFt4PEJSr
fWo8sJ3RnxrU0KMcwXSh/mArEYm2X++Nm97fhiZH8/fRmvg8VzSvqJ6A2svKYZE+
/op7vF8zHrttbqIdeYqARhnakrEP51MISXac7x+wWvMnQKs98INZIIiW4yd48GQG
U9SGnqKFPFRYd44gqXq073+u
-----END PRIVATE KEY-----
`;

test("pinning preserves TLS SNI: a real HTTPS handshake against a pinned IP still validates the cert against the requested hostname", async () => {
  const server = https.createServer({ cert: SNI_TEST_CERT, key: SNI_TEST_KEY }, (_req, res) => {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("sni-ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  // Pin to the server's real IP while requesting the cert's hostname, which is NOT resolvable
  // via real DNS - proving (as in the HTTP pin test above) that the socket goes through the pin,
  // not the system resolver. `ca` makes the client trust our self-signed test CA; we do NOT set
  // `servername` - it must default to the requested hostname, exactly like production pinning.
  const dispatcher = new Agent({
    connect: {
      lookup: buildPinnedLookup({ address: "127.0.0.1", family: 4 }),
      ca: SNI_TEST_CERT,
    },
  });
  try {
    const res = await undiciFetch(`https://${SNI_TEST_HOSTNAME}:${port}/`, {
      dispatcher,
    } as Parameters<typeof undiciFetch>[1]);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(await res.text(), "sni-ok");
  } finally {
    await dispatcher.close().catch(() => {});
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("pinning does not silently bypass TLS verification: a hostname NOT covered by the pinned server's cert still fails the handshake", async () => {
  const server = https.createServer({ cert: SNI_TEST_CERT, key: SNI_TEST_KEY }, (_req, res) => {
    res.writeHead(200);
    res.end("sni-ok");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  // Same pin, same trusted CA, but a DIFFERENT hostname than the cert's CN/SAN. If TLS hostname
  // verification were disabled (or pinning secretly forced `servername` to something that
  // happens to validate), this would wrongly succeed instead of throwing a cert mismatch.
  const dispatcher = new Agent({
    connect: {
      lookup: buildPinnedLookup({ address: "127.0.0.1", family: 4 }),
      ca: SNI_TEST_CERT,
    },
  });
  try {
    await assert.rejects(() =>
      undiciFetch(`https://not-the-cert-hostname.internal:${port}/`, {
        dispatcher,
      } as Parameters<typeof undiciFetch>[1])
    );
  } finally {
    await dispatcher.close().catch(() => {});
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("safeFetch wires a pinned undici Agent into every fetch call it makes", async () => {
  const realLookup = dnsPromises.lookup;
  const realFetch = undiciModule.fetch;
  const seenDispatchers: unknown[] = [];
  dnsPromises.lookup = async () => [{ address: "93.184.216.34", family: 4 }];
  undiciModule.fetch = (async (_url: string, init?: RequestInit & { dispatcher?: unknown }) => {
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
    undiciModule.fetch = realFetch;
  }
});
