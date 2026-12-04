const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
const appJs = fs.readFileSync(path.join(root, "app.js"), "utf8");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stubBrowser(window, { prefersDark = false } = {}) {
  const spies = { opened: [], clipboard: [], warnings: [] };
  window.matchMedia = (query) => ({
    matches: prefersDark && query.includes("dark"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  window.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  };
  window.open = (url) => { spies.opened.push(url); return null; };
  Object.defineProperty(window.navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (text) => { spies.clipboard.push(text); } },
  });
  window.console.warn = (...args) => spies.warnings.push(args.map(String).join(" "));
  return spies;
}

function mount({ bookmarks, url = "http://localhost/", storage = {}, prefersDark = false } = {}) {
  const dom = new JSDOM(indexHtml, { url, runScripts: "outside-only", pretendToBeVisual: true });
  const { window } = dom;
  const spies = stubBrowser(window, { prefersDark });
  for (const [key, value] of Object.entries(storage)) window.localStorage.setItem(key, value);
  if (bookmarks !== undefined) window.BOOKMARKS = bookmarks;
  window.eval(appJs);
  return page(window, spies, { bookmarks, prefersDark });
}

function page(window, spies, options) {
  const { document } = window;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const keydown = (key, target, init = {}) =>
    target.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }));

  return {
    window,
    document,
    $,
    $$,
    ...spies,

    cardNames: () => $$(".card-link").map((a) => a.textContent),
    cardLinks: () => $$(".card-link").map((a) => a.href),
    card: (name) => $$(".card").find((c) => c.querySelector(".card-link").textContent === name),
    sectionTitles: () => $$(".group h2").map((h) => h.textContent),
    countText: () => $("#count").textContent,
    params: () => new window.URLSearchParams(window.location.search),
    storage: (key) => window.localStorage.getItem(key),

    groupChip: (value) => $(`#groupChips .chip[data-value="${value}"]`),
    stageChip: (value) => $(`#stageChips .chip[data-value="${value}"]`),
    tagChip: (value) => $(`#tagChips .chip[data-value="${value}"]`),
    chipValues: (row) => $$(`#${row} .chip[data-value]`).map((c) => c.dataset.value),
    chipCount: (chip) => Number(chip.querySelector(".n").textContent),
    isPressed: (chip) => chip.getAttribute("aria-pressed") === "true",

    click: (el) => el.click(),
    type(text) {
      const input = $("#q");
      input.value = text;
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    },
    async search(text) {
      this.type(text);
      await sleep(80);
    },
    press: (key, init = {}) => keydown(key, document.activeElement || document.body, init),
    pressOn: (el, key, init = {}) => keydown(key, el, init),

    reload() {
      const storage = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        storage[key] = window.localStorage.getItem(key);
      }
      return mount({ ...options, url: window.location.href, storage });
    },
  };
}

const bookmark = (name, url, extra = {}) => ({ name, url, ...extra });
const group = (id, name, ...bookmarks) => ({ id, name, bookmarks });
const data = (...groups) => ({ title: "Test Bookmarks", subtitle: "For tests", groups });

module.exports = { root, sleep, stubBrowser, mount, bookmark, group, data };
