const assert = require("assert");
const { render, wordCount } = require("../src/markdown");
const { NotesStore } = require("../src/notes");

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok - " + name); }
const mem = () => { const d = {}; return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, d }; };

test("headings and paragraphs", () => {
  assert.strictEqual(render("# Hi\n\ntext here"), "<h1>Hi</h1>\n<p>text here</p>");
});
test("bold, italic and code", () => {
  assert.strictEqual(render("**b** *i* `c`"), "<p><strong>b</strong> <em>i</em> <code>c</code></p>");
});
test("lists", () => {
  assert.strictEqual(render("- a\n- b"), "<ul>\n<li>a</li>\n<li>b</li>\n</ul>");
  assert.strictEqual(render("1. a\n2. b"), "<ol>\n<li>a</li>\n<li>b</li>\n</ol>");
});
test("code blocks keep markup literal", () => {
  assert.strictEqual(render("```\n<b>x</b>\n```"), "<pre><code>&lt;b&gt;x&lt;/b&gt;</code></pre>");
});
test("HTML in notes is escaped (no XSS)", () => {
  const out = render('<script>alert(1)</script> <img src=x onerror=alert(1)>');
  assert.ok(!out.includes("<script") && !out.includes("<img"));
});
test("only http(s) links are rendered as links", () => {
  assert.ok(render("[x](https://example.com)").includes('<a href="https://example.com"'));
  assert.ok(!render("[x](javascript:alert(1))").includes("<a "));
});
test("word count", () => { assert.strictEqual(wordCount("  one two\nthree "), 3); assert.strictEqual(wordCount(""), 0); });
test("store: create, update, search, remove", () => {
  const s = new NotesStore(mem());
  const n = s.create("Shopping", "milk eggs");
  s.create("Ideas", "build an app");
  assert.strictEqual(s.search("milk").length, 1);
  s.update(n.id, { title: "Groceries" });
  assert.strictEqual(s.search("groceries")[0].id, n.id);
  assert.ok(s.remove(n.id));
  assert.strictEqual(s.notes.length, 1);
});
test("store persists and survives corrupted storage", () => {
  const m = mem(); const a = new NotesStore(m); a.create("A", "b");
  assert.strictEqual(new NotesStore(m).notes.length, 1);
  m.d["markdown-notes.v1"] = "{not json";
  assert.strictEqual(new NotesStore(m).notes.length, 0);
});
test("store works without storage", () => { const s = new NotesStore(null); s.create("x"); assert.strictEqual(s.notes.length, 1); });
console.log(`${passed} tests passed`);
