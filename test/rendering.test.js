const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { mount, bookmark, group, data } = require("./helpers");
const { teamBookmarks } = require("./fixtures");

describe("given bookmarks in three groups", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: teamBookmarks() }); });

  describe("when the page loads", () => {
    it("then shows the title and subtitle from the data", () => {
      assert.equal(page.$("#title").textContent, "Test Bookmarks");
      assert.equal(page.$("#subtitle").textContent, "For tests");
      assert.equal(page.document.title, "Test Bookmarks");
    });

    it("then shows the groups in file order", () => {
      assert.deepEqual(page.sectionTitles(), ["Code & Reviews", "Cloud", "Monitoring"]);
    });

    it("then shows every bookmark as a card", () => {
      assert.deepEqual(page.cardNames(), ["GitHub", "Conventional Commits", "Azure Docs", "Azure Portal", "Grafana"]);
    });

    it("then shows the host without www", () => {
      assert.equal(page.card("Conventional Commits").querySelector(".host").textContent, "conventionalcommits.org");
    });

    it("then opens links in a new tab without leaking the opener", () => {
      const link = page.card("GitHub").querySelector(".card-link");
      assert.equal(link.target, "_blank");
      assert.equal(link.rel, "noopener noreferrer");
    });

    it("then shows the total count", () => {
      assert.equal(page.countText(), "5 bookmarks in 3 groups");
    });

    it("then hides the clear filters button", () => {
      assert.equal(page.$("#reset").hidden, true);
    });
  });
});

describe("given a bookmark whose name contains HTML", () => {
  let page;
  beforeEach(() => {
    page = mount({ bookmarks: data(group("g", "G",
      bookmark('<img src=x onerror="alert(1)">', "https://evil.example/", { description: "<b>bold</b>", tags: ["<i>"] }),
    )) });
  });

  describe("when the page loads", () => {
    it("then renders the HTML as text", () => {
      assert.equal(page.$("main img"), null);
      assert.equal(page.$("main b"), null);
      assert.equal(page.cardNames()[0], '<img src=x onerror="alert(1)">');
    });
  });

  describe("when searching for part of the HTML", () => {
    beforeEach(() => page.search("img"));

    it("then highlights the match and still renders the rest as text", () => {
      assert.equal(page.$("main img"), null);
      assert.equal(page.$(".card-link mark").textContent, "img");
    });
  });
});

describe("given no bookmark data", () => {
  describe("when the page loads", () => {
    it("then shows an error instead of cards", () => {
      const page = mount();
      assert.equal(page.$(".empty h3").textContent, "Could not load bookmarks");
      assert.equal(page.$$(".card").length, 0);
    });
  });
});
