/* Tiny, safe Markdown renderer. All input is HTML-escaped first, so notes can never inject markup. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MiniMarkdown = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function inline(text) {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return out;
  }

  function render(source) {
    const lines = String(source).replace(/\r\n?/g, "\n").split("\n");
    const html = [];
    let list = null;      // "ul" | "ol" | null
    let para = [];
    let inCode = false;
    let code = [];

    const flushPara = () => { if (para.length) { html.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; } };
    const closeList = () => { if (list) { html.push("</" + list + ">"); list = null; } };

    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        if (inCode) { html.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>"); code = []; inCode = false; }
        else { flushPara(); closeList(); inCode = true; }
        continue;
      }
      if (inCode) { code.push(line); continue; }

      const heading = /^(#{1,6})\s+(.*)$/.exec(line);
      const ul = /^\s*[-*]\s+(.*)$/.exec(line);
      const ol = /^\s*\d+\.\s+(.*)$/.exec(line);
      const quote = /^>\s?(.*)$/.exec(line);

      if (heading) { flushPara(); closeList(); html.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`); }
      else if (ul || ol) {
        flushPara();
        const kind = ul ? "ul" : "ol";
        if (list !== kind) { closeList(); html.push("<" + kind + ">"); list = kind; }
        html.push("<li>" + inline((ul || ol)[1]) + "</li>");
      }
      else if (quote) { flushPara(); closeList(); html.push("<blockquote>" + inline(quote[1]) + "</blockquote>"); }
      else if (/^---+$/.test(line.trim())) { flushPara(); closeList(); html.push("<hr>"); }
      else if (line.trim() === "") { flushPara(); closeList(); }
      else { closeList(); para.push(line.trim()); }
    }
    if (inCode) html.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>");
    flushPara(); closeList();
    return html.join("\n");
  }

  function wordCount(text) {
    const words = String(text).trim().match(/\S+/g);
    return words ? words.length : 0;
  }

  return { render, escapeHtml, wordCount };
});
