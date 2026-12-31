// Outbound HTTP that cannot be pointed at this server's own network (SSRF protection).
// - Only http/https on ports 80/443.
// - Every address a hostname resolves to is checked at connect time (custom DNS lookup), which also defeats
//   DNS rebinding: the address that is checked is the address that is used.
// - IP literals are checked directly, and every redirect hop is re-validated (host allow-list + addresses).
// - Response size and total time are capped.
import dns from "node:dns";
import net from "node:net";
import http from "node:http";
import https from "node:https";
import tls from "node:tls";
import crypto from "node:crypto";
import zlib from "node:zlib";

const blocked = new net.BlockList();
for (const [addr, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
]) blocked.addSubnet(addr, prefix, "ipv4");
for (const [addr, prefix] of [
  ["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8], ["2001:db8::", 32], ["100::", 64],
]) blocked.addSubnet(addr, prefix, "ipv6");

function embeddedV4(ip) {
  const lower = ip.toLowerCase();
  // ::ffff:a.b.c.d / ::ffff:7f00:1 (IPv4-mapped), 64:ff9b::a.b.c.d (NAT64), ::a.b.c.d (deprecated compatible)
  const m = lower.match(/^(?:::ffff:|64:ff9b::|::)(?:0:)?([0-9a-f.:]+)$/);
  if (!m) return null;
  const tail = m[1];
  if (net.isIPv4(tail)) return tail;
  const hx = tail.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (!hx) return null;
  const a = parseInt(hx[1], 16), b = parseInt(hx[2], 16);
  return `${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`;
}

export function isBlockedAddress(ip) {
  if (net.isIPv4(ip)) return blocked.check(ip, "ipv4");
  if (net.isIPv6(ip)) {
    const v4 = embeddedV4(ip);
    if (v4) return blocked.check(v4, "ipv4");
    if (/^2002:/i.test(ip)) {
      // 6to4 embeds an IPv4 address in bits 16–48
      const g = ip.split(":");
      const a = parseInt(g[1] || "0", 16), b = parseInt(g[2] || "0", 16);
      if (blocked.check(`${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`, "ipv4")) return true;
    }
    return blocked.check(ip, "ipv6");
  }
  return true; // not an IP at all
}

export class BlockedRequestError extends Error {
  constructor(message) {
    super(message);
    this.code = "BLOCKED";
  }
}

function guardedLookup(allowPrivate) {
  return (hostname, options, cb) => {
    dns.lookup(hostname, { all: true, verbatim: true }, (err, addrs) => {
      if (err) return cb(err);
      const list = addrs.filter((a) => allowPrivate || !isBlockedAddress(a.address));
      if (!list.length) return cb(new BlockedRequestError(`${hostname} resolves only to private or reserved addresses`));
      if (!allowPrivate && list.length !== addrs.length) return cb(new BlockedRequestError(`${hostname} resolves to a private or reserved address`));
      if (options && options.all) return cb(null, list);
      const pick = list.find((a) => !options?.family || a.family === options.family) || list[0];
      cb(null, pick.address, pick.family);
    });
  };
}

function checkUrl(u, { allowPrivate, isAllowedUrl, allowAnyPort }) {
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new BlockedRequestError(`Protocol not allowed: ${u.protocol}`);
  if (u.username || u.password) throw new BlockedRequestError("URLs with credentials are not allowed");
  const port = u.port ? Number(u.port) : u.protocol === "https:" ? 443 : 80;
  if (!allowPrivate && !allowAnyPort && port !== 80 && port !== 443) throw new BlockedRequestError(`Port not allowed: ${port}`);
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && !allowPrivate && isBlockedAddress(host)) throw new BlockedRequestError(`Address not allowed: ${host}`);
  if (isAllowedUrl && !isAllowedUrl(u)) throw new BlockedRequestError(`Host not allowed: ${u.hostname}`);
}

function once(u, { method, headers, body, timeoutMs, maxBytes, allowPrivate, ca }) {
  return new Promise((resolve, reject) => {
    const lib = u.protocol === "https:" ? https : http;
    const req = lib.request(u, { method, headers, lookup: guardedLookup(allowPrivate), timeout: timeoutMs, ...(ca ? { ca } : {}) }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        return resolve({ status, headers: res.headers, redirect: res.headers.location });
      }
      let stream = res;
      const enc = String(res.headers["content-encoding"] || "").toLowerCase();
      if (enc === "gzip" || enc === "x-gzip") stream = res.pipe(zlib.createGunzip());
      else if (enc === "deflate") stream = res.pipe(zlib.createInflate());
      else if (enc === "br") stream = res.pipe(zlib.createBrotliDecompress());
      const chunks = [];
      let size = 0;
      stream.on("data", (c) => {
        size += c.length;
        if (size > maxBytes) {
          req.destroy();
          stream.destroy();
          reject(Object.assign(new Error(`Response larger than ${maxBytes} bytes`), { code: "TOO_LARGE" }));
          return;
        }
        chunks.push(c);
      });
      stream.on("end", () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks) }));
      stream.on("error", reject);
    });
    req.on("timeout", () => req.destroy(Object.assign(new Error("Request timed out"), { code: "TIMEOUT" })));
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

// Some servers send their certificate without the intermediate that links it to a trusted root. Browsers then
// download that intermediate from the address in the certificate (AIA "CA Issuers"); this does the same, so
// such a server is still fully verified instead of switching verification off.
const intermediates = new Map(); // "host:port" -> PEM

function peerLeaf(u, allowPrivate) {
  return new Promise((resolve, reject) => {
    const host = u.hostname.replace(/^\[|\]$/g, "");
    const s = tls.connect({ host, port: Number(u.port) || 443, servername: net.isIP(host) ? undefined : host, rejectUnauthorized: false, lookup: guardedLookup(allowPrivate), timeout: 10_000 }, () => {
      const leaf = s.getPeerX509Certificate();
      s.end(); // only the certificate is read; nothing is sent
      resolve(leaf);
    });
    s.on("timeout", () => s.destroy(new Error("TLS timeout")));
    s.on("error", reject);
  });
}

async function missingIntermediate(u, allowPrivate) {
  const key = `${u.hostname}:${u.port || 443}`;
  if (intermediates.has(key)) return intermediates.get(key);
  const leaf = await peerLeaf(u, allowPrivate);
  const aia = String(leaf?.infoAccess || "").match(/CA Issuers - URI:(\S+)/);
  if (!aia) return null;
  const r = await safeRequest(aia[1], { maxBytes: 64 * 1024, maxRedirects: 2, timeoutMs: 10_000 });
  if (r.status !== 200) return null;
  let inter;
  try { inter = new crypto.X509Certificate(r.body); } catch { return null; }
  if (!inter.ca || !leaf.checkIssued(inter)) return null; // must be the CA that actually signed this certificate
  const pem = inter.toString();
  intermediates.set(key, pem);
  return pem;
}

/**
 * Fetch a URL safely. Options: method, headers, body (string|Buffer), isAllowedUrl(URL) → boolean (checked on
 * every hop), allowPrivate (tests and local development only), allowAnyPort (other ports than 80/443, still
 * public addresses only), fetchIntermediates (complete a server's incomplete certificate chain, see above),
 * maxBytes, timeoutMs, maxRedirects.
 * Resolves { status, headers, body: Buffer, finalUrl }.
 */
export async function safeRequest(url, opts = {}) {
  const o = {
    method: opts.method || "GET",
    headers: { "Accept-Encoding": "gzip, deflate, br", ...(opts.headers || {}) },
    body: opts.body,
    timeoutMs: opts.timeoutMs ?? 20_000,
    maxBytes: opts.maxBytes ?? 5 * 1024 * 1024,
    allowPrivate: !!opts.allowPrivate,
    isAllowedUrl: opts.isAllowedUrl,
    allowAnyPort: !!opts.allowAnyPort,
  };
  const maxRedirects = opts.maxRedirects ?? 5;
  let u = new URL(url);
  for (let hop = 0; hop <= maxRedirects; hop++) {
    checkUrl(u, o);
    let r;
    try {
      r = await once(u, o);
    } catch (e) {
      if (!(opts.fetchIntermediates && u.protocol === "https:" && e.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE")) throw e;
      const pem = await missingIntermediate(u, o.allowPrivate).catch(() => null);
      if (!pem) throw e;
      r = await once(u, { ...o, ca: [...tls.rootCertificates, pem] }); // still verified, with the missing link added
    }
    if (!r.redirect) return { status: r.status, headers: r.headers, body: r.body, finalUrl: u.href };
    u = new URL(r.redirect, u);
    if (r.status === 303) { o.method = "GET"; o.body = undefined; }
  }
  throw new BlockedRequestError(`Too many redirects (more than ${maxRedirects})`);
}
