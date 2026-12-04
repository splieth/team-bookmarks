#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const out = path.join(root, "dist", "bookmarks.html");
const dataFile = path.resolve(process.argv[2] || path.join(root, "bookmarks.js"));

if (!fs.existsSync(dataFile)) {
  console.error(`Bookmarks file not found: ${dataFile}`);
  process.exit(1);
}

const read = (name) => fs.readFileSync(path.resolve(root, name), "utf8");
const inlineScript = (code) => `<script>\n${code.replaceAll("</script", "<\\/script")}</script>`;

let html = read("index.html");
const replacements = {
  '<link rel="stylesheet" href="styles.css">': `<style>\n${read("styles.css")}</style>`,
  '<script src="bookmarks.js"></script>': inlineScript(read(dataFile)),
  '<script src="app.js"></script>': inlineScript(read("app.js")),
};

for (const [tag, inlined] of Object.entries(replacements)) {
  if (html.split(tag).length !== 2) {
    console.error(`index.html: expected exactly one ${tag}`);
    process.exit(1);
  }
  html = html.replace(tag, () => inlined);
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Wrote ${path.relative(root, out)}`);
