// frontend/tests/sanitize.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";

// Load the exact DOMPurify bundle the browser will load.
const dom = new JSDOM("<!DOCTYPE html><body></body>", { runScripts: "outside-only" });
dom.window.eval(
  fs.readFileSync(new URL("../src/vendor/dompurify/purify.min.js", import.meta.url), "utf8")
);
globalThis.DOMPurify = dom.window.DOMPurify;

const { sanitizeToFragment } = await import("../src/sanitizer.js");

function clean(html) {
  const div = dom.window.document.createElement("div");
  div.append(sanitizeToFragment(html));
  return div.innerHTML;
}

test("keeps the formatting Quill can produce", () => {
  const html =
    "<p><strong>b</strong> <em>i</em> <u>u</u></p>" +
    "<ul><li>a</li></ul><ol><li>b</li></ol>";
  assert.equal(clean(html), html);
});

test("removes script tags along with their content", () => {
  assert.equal(clean("<p>hi</p><script>alert(1)</script>"), "<p>hi</p>");
});

test("removes event-handler attributes", () => {
  assert.equal(clean('<p onclick="alert(1)">x</p>'), "<p>x</p>");
});

test("removes elements outside the allowlist", () => {
  for (const html of [
    "<img src=x onerror=alert(1)>",
    "<svg onload=alert(1)><circle/></svg>",
    '<iframe src="https://evil.example"></iframe>',
    '<form action="https://evil.example"><input name=x></form>',
    "<style>body{display:none}</style>",
  ]) {
    assert.equal(clean(html), "", html);
  }
});

test("drops class and style attributes", () => {
  assert.equal(clean('<p class="x" style="color:red">c</p>'), "<p>c</p>");
});

test("neutralizes javascript: and data: link targets", () => {
  for (const href of [
    "javascript:alert(1)",
    "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
  ]) {
    const out = clean(`<a href="${href}">x</a>`);
    assert.ok(!out.includes("href"), out);
  }
});

test("keeps http(s) and mailto links", () => {
  assert.ok(clean('<a href="https://example.com">l</a>').includes('href="https://example.com"'));
  assert.ok(clean('<a href="mailto:me@example.com">m</a>').includes('href="mailto:me@example.com"'));
});

test("forces safe target/rel on every link, overriding the author's", () => {
  const out = clean('<a href="https://example.com" target="_self" rel="opener">t</a>');
  assert.ok(out.includes('target="_blank"'), out);
  assert.ok(out.includes('rel="noopener noreferrer"'), out);
  assert.ok(!out.includes('opener"'), out);
});

test("survives a classic mutation-XSS payload", () => {
  const out = clean(
    '<math><mtext><table><mglyph><style><!--</style>' +
      '<img title="--&gt;&lt;img src=1 onerror=alert(1)&gt;">'
  );
  assert.ok(!out.includes("<img"), out);
  assert.ok(!out.includes("onerror"), out);
});
