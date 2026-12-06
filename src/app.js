(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let storage = null;
  try { storage = window.localStorage; storage.setItem("t", "1"); storage.removeItem("t"); } catch (e) { storage = null; }
  const store = new NotesStore.NotesStore(storage);
  let currentId = null;
  const el = { list: $("note-list"), title: $("title"), body: $("body"), preview: $("preview"), search: $("search"), count: $("count"), warn: $("warn") };
  if (!storage) { el.warn.hidden = false; el.warn.textContent = "Browser storage is unavailable: notes will not be saved after you close this tab."; }

  function renderList() {
    el.list.textContent = "";
    for (const n of store.search(el.search.value)) {
      const li = document.createElement("li");
      li.textContent = n.title;
      li.className = n.id === currentId ? "active" : "";
      li.tabIndex = 0;
      const open = () => select(n.id);
      li.addEventListener("click", open);
      li.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
      el.list.appendChild(li);
    }
    if (!el.list.children.length) { const li = document.createElement("li"); li.className = "empty"; li.textContent = "No notes yet"; el.list.appendChild(li); }
  }
  function select(id) {
    currentId = id;
    const n = store.notes.find((x) => x.id === id);
    el.title.value = n ? n.title : ""; el.body.value = n ? n.body : "";
    el.title.disabled = el.body.disabled = !n;
    refresh();
  }
  function refresh() {
    el.preview.innerHTML = MiniMarkdown.render(el.body.value); // safe: renderer escapes all input
    el.count.textContent = MiniMarkdown.wordCount(el.body.value) + " words";
    renderList();
  }
  $("new").addEventListener("click", () => { const n = store.create("New note", "# New note\n\nStart writing..."); select(n.id); el.title.focus(); });
  $("delete").addEventListener("click", () => {
    if (!currentId || !confirm("Delete this note?")) return;
    store.remove(currentId); select(store.notes[0] ? store.notes[0].id : null);
  });
  el.title.addEventListener("input", () => { store.update(currentId, { title: el.title.value }); renderList(); });
  el.body.addEventListener("input", () => { store.update(currentId, { body: el.body.value }); refresh(); });
  el.search.addEventListener("input", renderList);
  if (!store.notes.length) store.create("Welcome", "# Welcome\n\nThis is a **Markdown** notes app. Notes are saved in your browser.\n\n- Write on the left\n- See the preview on the right\n- Search from the sidebar\n\n```\nconsole.log('hello');\n```\n\n> Everything stays on your device.");
  select(store.notes[0] ? store.notes[0].id : null);
})();
