import assert from "node:assert/strict";
const base = process.argv[2] ?? "http://localhost:5173";
const pages = [
  "/",
  "/off-track",
  "/work",
  "/notes",
  "/about",
  "/off-track/paintings",
  "/work/kirigami",
  "/work/sensor-array",
  "/work/pesticide-dispersion",
];
for (const old of ["/personal-index","/personal-index/paintings"]) {
  const response=await fetch(new URL(old,base),{redirect:"manual"});
  assert.equal(response.status,308);
  assert.equal(new URL(response.headers.get("location"),base).pathname,old.replace("/personal-index","/off-track"));
}
for (const page of pages) {
  const response = await fetch(new URL(page, base));
  assert.equal(response.status, 200, `${page} must render`);
  const html = await response.text();
  if (page === "/") {
    const stylesheet = html.match(
      /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/,
    )?.[1];
    assert.ok(stylesheet, "Homepage links to its stylesheet");
    const css = await fetch(new URL(stylesheet, base));
    assert.equal(css.status, 200, "Homepage stylesheet is served");
    assert.match(css.headers.get("content-type") ?? "", /^text\/css\b/);
  }
  assert.match(html, /<h1\b/, `${page} needs a page heading`);
  if (page === "/off-track") {
    assert.ok(
      html.includes("Off") && html.includes("Filter by subject"),
      "Off Track renders its own heading",
    );
    assert.ok(
      html.includes("asb-events"),
      "Off Track includes the event archive",
    );
    assert.ok(
      html.includes("club-activities"),
      "Off Track includes club activities",
    );
  }
  const nav = html.match(/<nav\b[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav, `${page} needs navigation`);
  for (const route of ["/off-track", "/work", "/notes", "/about"])
    assert.ok(nav.includes(`href="${route}"`), `${page} links to ${route}`);
  assert.ok(!nav.includes('href="/#work"'), "Work should have its own route");
  const counts = [...html.matchAll(/data-photo-count="(\d+)"/g)].map((match) =>
    Number(match[1]),
  );
  assert.ok(
    counts.every((count) => count > 0),
    `${page} has no empty photo galleries`,
  );
  const images = [...html.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(
    (match) => match[1],
  );
  for (const src of new Set(images)) {
    const imageResponse = await fetch(new URL(src, base));
    assert.equal(imageResponse.status, 200, `${src} is available`);
  }
  console.log(
    `${page}: links, ${counts.length} galleries, and ${new Set(images).size} image files passed`,
  );
}
