# Markdown Notes

**Live demo:** [https://ryadlagdim.github.io/markdown-notes/](https://ryadlagdim.github.io/markdown-notes/)

A notes app with a live Markdown preview, instant search and automatic saving in your browser. The Markdown renderer is written from scratch and escapes all input, so a note can never inject HTML or scripts.

## Screenshots

![Editor and live preview](screenshots/app.png)

Responsive from 375px phones to wide desktops:

<img src="screenshots/mobile.png" alt="Mobile view" width="260">

_Screenshots are real captures of the running project._

## Features

- Live Markdown preview: headings, bold, italic, code, code blocks, lists, quotes, links
- Search across titles and bodies
- Notes saved automatically in `localStorage`; works offline
- Safe by design: HTML is escaped, only `http(s)` links are rendered
- Handles corrupted or unavailable storage with a clear warning
- Responsive layout, keyboard accessible

## Requirements

Node.js 16+ (only for the tests)

## Run

Open `index.html` in a browser (no build step, no dependencies).

## Tests

```bash
node tests/markdown.test.js   # or: npm test
```

10 tests: renderer output, XSS escaping, link filtering, store CRUD, persistence, corrupted storage.

## Project structure

```
index.html
styles.css
src/markdown.js   # renderer (UMD: browser + Node)
src/notes.js      # notes store with injectable storage
src/app.js        # DOM wiring
tests/markdown.test.js
```

## License

MIT
