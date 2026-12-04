const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { mount, bookmark, group, data } = require("./helpers");
const { teamBookmarks } = require("./fixtures");

describe("given the team bookmarks", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: teamBookmarks() }); });

  describe("when searching for a word in a name", () => {
    beforeEach(() => page.search("grafana"));

    it("then shows only the matching bookmark", () => {
      assert.deepEqual(page.cardNames(), ["Grafana"]);
    });

    it("then hides groups without matches", () => {
      assert.deepEqual(page.sectionTitles(), ["Monitoring"]);
    });

    it("then highlights the match", () => {
      assert.equal(page.$(".card-link mark").textContent, "Grafana");
    });

    it("then shows how many bookmarks match", () => {
      assert.equal(page.countText(), "1 of 5 bookmarks");
    });

    it("then writes the query to the URL", () => {
      assert.equal(page.params().get("q"), "grafana");
    });

    it("then shows the clear filters button", () => {
      assert.equal(page.$("#reset").hidden, false);
    });
  });

  describe("when searching for a word in a description", () => {
    beforeEach(() => page.search("dashboards"));

    it("then finds the bookmark", () => {
      assert.deepEqual(page.cardNames(), ["Grafana"]);
    });
  });

  describe("when searching for a tag", () => {
    beforeEach(() => page.search("guideline"));

    it("then finds the bookmark", () => {
      assert.deepEqual(page.cardNames(), ["Conventional Commits"]);
    });
  });

  describe("when searching for part of a URL", () => {
    beforeEach(() => page.search("learn.microsoft"));

    it("then finds the bookmark", () => {
      assert.deepEqual(page.cardNames(), ["Azure Docs"]);
    });
  });

  describe("when searching for a group name", () => {
    beforeEach(() => page.search("monitoring"));

    it("then finds the bookmarks in that group", () => {
      assert.deepEqual(page.cardNames(), ["Grafana"]);
    });
  });

  describe("when searching for two words", () => {
    beforeEach(() => page.search("azure resources"));

    it("then shows only bookmarks matching both", () => {
      assert.deepEqual(page.cardNames(), ["Azure Portal"]);
    });
  });

  describe("when searching in upper case", () => {
    beforeEach(() => page.search("GITHUB"));

    it("then ignores the case", () => {
      assert.deepEqual(page.cardNames(), ["GitHub"]);
    });
  });

  describe("when searching for something that does not exist", () => {
    beforeEach(() => page.search("kubernetes"));

    it("then shows the empty state", () => {
      assert.equal(page.$$(".card").length, 0);
      assert.equal(page.$(".empty h3").textContent, "Nothing found");
    });
  });

  describe("when clearing the search again", () => {
    beforeEach(async () => {
      await page.search("grafana");
      await page.search("");
    });

    it("then shows all bookmarks", () => {
      assert.equal(page.cardNames().length, 5);
    });

    it("then removes the query from the URL", () => {
      assert.equal(page.window.location.search, "");
    });
  });
});

describe("given a bookmark with accents in its name", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: data(group("g", "G", bookmark("Café Übersicht", "https://cafe.example/"))) }); });

  describe("when searching without accents", () => {
    beforeEach(() => page.search("cafe ubersicht"));

    it("then finds the bookmark", () => {
      assert.deepEqual(page.cardNames(), ["Café Übersicht"]);
    });

    it("then highlights the original characters", () => {
      assert.deepEqual(page.$$(".card-link mark").map((m) => m.textContent), ["Café", "Übersicht"]);
    });
  });
});
