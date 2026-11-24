import assert from "node:assert/strict";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:8787");

async function check(path, expectedStatus, options) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    ...options,
  });
  assert.equal(response.status, expectedStatus, path);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff", path);
  assert.equal(response.headers.get("X-Frame-Options"), "DENY", path);
  assert.equal(response.headers.get("Referrer-Policy"), "no-referrer", path);
  assert.equal(response.headers.get("X-Powered-By"), null, path);
  if (origin.protocol === "https:") {
    assert.match(
      response.headers.get("Strict-Transport-Security") ?? "",
      /max-age=[1-9]\d+/,
      path,
    );
  }
  return response;
}

async function checkPage(path, status) {
  const response = await check(path, status);
  const policy = response.headers.get("Content-Security-Policy") ?? "";
  const nonce = policy.match(/'nonce-([\w-]+)'/)?.[1];
  assert.ok(nonce, path);
  assert.match(policy, /frame-ancestors 'none'/, path);
  assert.doesNotMatch(
    policy.match(/script-src[^;]+/)?.[0] ?? "",
    /unsafe-/,
    path,
  );
  assert.equal(response.headers.get("Cache-Control"), "no-store", path);
  const html = await response.text();
  if (path === "/") {
    const stylesheet = html.match(
      /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/,
    )?.[1];
    const script = html.match(
      /<script\b[^>]*src="(\/_next\/static\/[^"]+\.js)"/,
    )?.[1];
    assert.ok(
      stylesheet && script,
      "Homepage includes the built CSS and JavaScript",
    );
    const css = await check(stylesheet, 200, { method: "HEAD" });
    assert.match(css.headers.get("Content-Type") ?? "", /^text\/css\b/);
    const js = await check(script, 200, { method: "HEAD" });
    assert.match(js.headers.get("Content-Type") ?? "", /javascript/);
  }
  for (const script of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    if (!/\bsrc=/.test(script[1]) && script[2].trim()) {
      assert.ok(
        script[1].includes(`nonce="${nonce}"`),
        `Inline script on ${path}`,
      );
    }
  }
  return nonce;
}

const firstNonce = await checkPage("/", 200);
assert.notEqual(await checkPage("/", 200), firstNonce);
await checkPage("/off-track/paintings", 200);
await checkPage("/security-check-missing", 404);
await check("/index", 308);
const head = await check("/", 200, { method: "HEAD" });
assert.equal(await head.text(), "");
const write = await check("/", 405, { method: "POST" });
assert.equal(write.headers.get("Allow"), "GET, HEAD");
await check("/theme-init.js", 200);
await check("/fonts/inter-latin.woff2", 200);
await check("/theme-init.js", 405, { method: "POST" });
await check("/.env", 404);
await check("/media/README.md", 404);
await check("/_next/image", 404);
console.log("Production security checks passed.");
