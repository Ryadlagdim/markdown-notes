/* Notes store: pure logic with an injectable storage backend (localStorage in the browser). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NotesStore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const KEY = "markdown-notes.v1";

  class NotesStore {
    constructor(storage) {
      this.storage = storage || null;
      this.notes = [];
      this.load();
    }
    load() {
      try {
        const raw = this.storage && this.storage.getItem(KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        this.notes = Array.isArray(parsed) ? parsed.filter((n) => n && typeof n.id === "string") : [];
      } catch (e) {
        this.notes = []; // corrupted storage: start clean instead of crashing
      }
    }
    save() {
      try { if (this.storage) this.storage.setItem(KEY, JSON.stringify(this.notes)); return true; }
      catch (e) { return false; } // quota exceeded or storage disabled
    }
    create(title = "Untitled", body = "") {
      const note = { id: "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title, body, updated: Date.now() };
      this.notes.unshift(note);
      this.save();
      return note;
    }
    update(id, fields) {
      const note = this.notes.find((n) => n.id === id);
      if (!note) return null;
      if (typeof fields.title === "string") note.title = fields.title.slice(0, 120) || "Untitled";
      if (typeof fields.body === "string") note.body = fields.body.slice(0, 100000);
      note.updated = Date.now();
      this.save();
      return note;
    }
    remove(id) {
      const before = this.notes.length;
      this.notes = this.notes.filter((n) => n.id !== id);
      this.save();
      return this.notes.length < before;
    }
    search(query) {
      const q = String(query || "").trim().toLowerCase();
      const list = q ? this.notes.filter((n) => (n.title + " " + n.body).toLowerCase().includes(q)) : this.notes.slice();
      return list.sort((a, b) => b.updated - a.updated);
    }
  }
  return { NotesStore, KEY };
});
