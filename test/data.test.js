const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { mount, bookmark, group, data } = require("./helpers");

describe("given bookmarks with invalid entries", () => {
  let page;
  beforeEach(() => {
    page = mount({ bookmarks: data(group("g", "G",
      bookmark("Valid", "https://valid.example/"),
      bookmark("No URL"),
      bookmark("Not a URL", "valid.example"),
      bookmark("Script", "javascript:alert(1)"),
      bookmark("FTP", "ftp://files.example/"),
      null,
      "just a string",
    )) });
  });

  describe("when the page loads", () => {
    it("then shows only the valid entries", () => {
      assert.deepEqual(page.cardNames(), ["Valid"]);
    });

    it("then warns about each skipped entry", () => {
      assert.equal(page.warnings.filter((w) => w.includes("skipping entry")).length, 4);
    });

    it("then renders no javascript links", () => {
      assert.equal(page.$$('a[href^="javascript:"]').length, 0);
    });
  });
});

describe("given a bookmark without a name", () => {
  describe("when the page loads", () => {
    it("then uses the host as the name", () => {
      const page = mount({ bookmarks: data(group("g", "G", bookmark(undefined, "https://www.unnamed.example/path"))) });
      assert.deepEqual(page.cardNames(), ["unnamed.example"]);
    });
  });
});

describe("given two groups with the same id", () => {
  let page;
  beforeEach(() => {
    page = mount({ bookmarks: data(
      group("dup", "First", bookmark("A", "https://a.example/")),
      group("dup", "Second", bookmark("B", "https://b.example/")),
    ) });
  });

  describe("when the page loads", () => {
    it("then gives the second group its own id", () => {
      assert.deepEqual(page.chipValues("groupChips"), ["all", "dup", "dup-2"]);
    });

    it("then warns about the duplicate", () => {
      assert.equal(page.warnings.some((w) => w.includes('duplicate group id "dup"')), true);
    });
  });

  describe("when selecting the second group", () => {
    beforeEach(() => page.click(page.groupChip("dup-2")));

    it("then shows only that group", () => {
      assert.deepEqual(page.cardNames(), ["B"]);
    });
  });
});

describe("given groups without id or name", () => {
  describe("when the page loads", () => {
    it("then generates both", () => {
      const page = mount({ bookmarks: { groups: [{ bookmarks: [bookmark("A", "https://a.example/")] }] } });
      assert.deepEqual(page.chipValues("groupChips"), ["all", "group-1"]);
      assert.deepEqual(page.sectionTitles(), ["Group 1"]);
    });
  });
});

describe("given tags with mixed case, whitespace and duplicates", () => {
  describe("when the page loads", () => {
    it("then normalizes them", () => {
      const page = mount({ bookmarks: data(group("g", "G",
        bookmark("A", "https://a.example/", { tags: ["Docs", " docs ", "", "API"] }),
      )) });
      assert.deepEqual(page.chipValues("tagChips"), ["api", "docs"]);
    });
  });
});

describe("given a tag that contains a comma", () => {
  describe("when filtering by it", () => {
    it("then keeps it intact in the URL", () => {
      const page = mount({ bookmarks: data(group("g", "G",
        bookmark("A", "https://a.example/", { tags: ["a,b"] }),
        bookmark("B", "https://b.example/", { tags: ["a"] }),
      )) });
      page.click(page.tagChip("a,b"));
      assert.deepEqual(page.params().getAll("tag"), ["a,b"]);
      assert.deepEqual(page.reload().cardNames(), ["A"]);
    });
  });
});

describe("given data without groups", () => {
  describe("when the page loads", () => {
    it("then shows the empty state", () => {
      const page = mount({ bookmarks: {} });
      assert.equal(page.$(".empty h3").textContent, "Nothing found");
      assert.equal(page.countText(), "0 bookmarks in 0 groups");
    });
  });
});
