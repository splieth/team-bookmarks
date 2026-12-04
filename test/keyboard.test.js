const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { mount } = require("./helpers");
const { teamBookmarks } = require("./fixtures");

describe("given the page is open", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: teamBookmarks() }); });

  describe("when pressing /", () => {
    beforeEach(() => page.press("/"));

    it("then focuses the search", () => {
      assert.equal(page.document.activeElement, page.$("#q"));
    });
  });

  describe("when pressing Cmd+K", () => {
    beforeEach(() => page.press("k", { metaKey: true }));

    it("then focuses the search", () => {
      assert.equal(page.document.activeElement, page.$("#q"));
    });
  });

  describe("when pressing Ctrl+K", () => {
    beforeEach(() => page.press("k", { ctrlKey: true }));

    it("then focuses the search", () => {
      assert.equal(page.document.activeElement, page.$("#q"));
    });
  });

  describe("when a key event without a key arrives (e.g. from autofill)", () => {
    it("then nothing breaks", () => {
      assert.doesNotThrow(() => page.press(undefined));
    });
  });
});

describe("given the search is focused", () => {
  let page;
  beforeEach(() => {
    page = mount({ bookmarks: teamBookmarks() });
    page.$("#q").focus();
  });

  describe("when typing / into it", () => {
    it("then the slash is not swallowed", () => {
      const allowed = page.pressOn(page.$("#q"), "/");
      assert.equal(allowed, true);
    });
  });

  describe("when pressing Enter right after typing", () => {
    beforeEach(() => {
      page.type("grafana");
      page.pressOn(page.$("#q"), "Enter");
    });

    it("then opens the first result of the new search", () => {
      assert.deepEqual(page.opened, ["https://grafana.example.com/"]);
    });
  });

  describe("when pressing Enter without any result", () => {
    beforeEach(async () => {
      await page.search("nothing matches this");
      page.pressOn(page.$("#q"), "Enter");
    });

    it("then opens nothing", () => {
      assert.deepEqual(page.opened, []);
    });
  });

  describe("when pressing arrow down", () => {
    beforeEach(() => page.press("ArrowDown"));

    it("then focuses the first card", () => {
      assert.equal(page.document.activeElement.textContent, "GitHub");
    });
  });

  describe("when pressing arrow down twice", () => {
    beforeEach(() => {
      page.press("ArrowDown");
      page.press("ArrowDown");
    });

    it("then focuses the second card", () => {
      assert.equal(page.document.activeElement.textContent, "Conventional Commits");
    });
  });

  describe("when pressing arrow down and then arrow up", () => {
    beforeEach(() => {
      page.press("ArrowDown");
      page.press("ArrowUp");
    });

    it("then focuses the search again", () => {
      assert.equal(page.document.activeElement, page.$("#q"));
    });
  });

  describe("when pressing arrow down past the last card", () => {
    beforeEach(() => {
      for (let i = 0; i < 10; i++) page.press("ArrowDown");
    });

    it("then stays on the last card", () => {
      assert.equal(page.document.activeElement.textContent, "Grafana");
    });
  });

  describe("when pressing Escape", () => {
    beforeEach(() => page.press("Escape"));

    it("then leaves the search", () => {
      assert.notEqual(page.document.activeElement, page.$("#q"));
    });
  });
});
