const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { mount, bookmark, group, data } = require("./helpers");
const { teamBookmarks, stagedBookmarks } = require("./fixtures");

describe("given the team bookmarks", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: teamBookmarks() }); });

  describe("when the page loads", () => {
    it("then offers All plus one chip per group", () => {
      assert.deepEqual(page.chipValues("groupChips"), ["all", "code", "cloud", "ops"]);
      assert.equal(page.isPressed(page.groupChip("all")), true);
    });

    it("then shows the number of bookmarks per group", () => {
      assert.equal(page.chipCount(page.groupChip("all")), 5);
      assert.equal(page.chipCount(page.groupChip("code")), 2);
      assert.equal(page.chipCount(page.groupChip("ops")), 1);
    });

    it("then offers the tags sorted by frequency", () => {
      assert.deepEqual(page.chipValues("tagChips"), ["azure", "git", "console", "docs", "guideline", "monitoring", "repo"]);
    });
  });

  describe("when selecting a group", () => {
    beforeEach(() => page.click(page.groupChip("cloud")));

    it("then shows only that group", () => {
      assert.deepEqual(page.sectionTitles(), ["Cloud"]);
      assert.deepEqual(page.cardNames(), ["Azure Docs", "Azure Portal"]);
    });

    it("then marks the chip as selected", () => {
      assert.equal(page.isPressed(page.groupChip("cloud")), true);
      assert.equal(page.isPressed(page.groupChip("all")), false);
    });

    it("then writes the group to the URL", () => {
      assert.equal(page.params().get("group"), "cloud");
    });

    it("then only offers tags from that group", () => {
      assert.deepEqual(page.chipValues("tagChips"), ["azure", "console", "docs"]);
    });
  });

  describe("when selecting the same group twice", () => {
    beforeEach(() => {
      page.click(page.groupChip("cloud"));
      page.click(page.groupChip("cloud"));
    });

    it("then shows all groups again", () => {
      assert.equal(page.isPressed(page.groupChip("all")), true);
      assert.equal(page.cardNames().length, 5);
    });
  });

  describe("when searching", () => {
    beforeEach(() => page.search("git"));

    it("then the group counts reflect the search", () => {
      assert.equal(page.chipCount(page.groupChip("code")), 2);
      assert.equal(page.chipCount(page.groupChip("cloud")), 0);
    });

    it("then dims groups without matches", () => {
      assert.equal(page.groupChip("cloud").classList.contains("zero"), true);
      assert.equal(page.groupChip("code").classList.contains("zero"), false);
    });
  });

  describe("when selecting a tag", () => {
    beforeEach(() => page.click(page.tagChip("azure")));

    it("then shows only bookmarks with that tag", () => {
      assert.deepEqual(page.cardNames(), ["Azure Docs", "Azure Portal"]);
    });

    it("then writes the tag to the URL", () => {
      assert.deepEqual(page.params().getAll("tag"), ["azure"]);
    });

    it("then highlights the tag on the cards", () => {
      assert.equal(page.card("Azure Portal").querySelector('.tag[data-tag="azure"]').classList.contains("active"), true);
    });
  });

  describe("when selecting two tags", () => {
    beforeEach(() => {
      page.click(page.tagChip("azure"));
      page.click(page.tagChip("docs"));
    });

    it("then shows only bookmarks with both tags", () => {
      assert.deepEqual(page.cardNames(), ["Azure Docs"]);
    });
  });

  describe("when clicking a tag on a card", () => {
    beforeEach(() => page.click(page.card("GitHub").querySelector('.tag[data-tag="repo"]')));

    it("then filters by that tag", () => {
      assert.deepEqual(page.cardNames(), ["GitHub"]);
      assert.equal(page.isPressed(page.tagChip("repo")), true);
    });
  });

  describe("when clicking a selected tag again", () => {
    beforeEach(() => {
      page.click(page.tagChip("azure"));
      page.click(page.tagChip("azure"));
    });

    it("then removes the tag filter", () => {
      assert.equal(page.cardNames().length, 5);
      assert.deepEqual(page.params().getAll("tag"), []);
    });
  });
});

describe("given more than eight tags", () => {
  const tags = ["t01", "t02", "t03", "t04", "t05", "t06", "t07", "t08", "t09", "t10"];
  const manyTags = () => data(group("g", "G", bookmark("Tagged", "https://tagged.example/", { tags })));

  describe("when the page loads", () => {
    let page;
    beforeEach(() => { page = mount({ bookmarks: manyTags() }); });

    it("then shows only the first eight", () => {
      assert.deepEqual(page.chipValues("tagChips"), tags.slice(0, 8));
    });

    it("then offers to show the rest", () => {
      assert.equal(page.$('[data-action="toggle-tags"]').textContent, "+2 more");
    });
  });

  describe("when expanding the tags", () => {
    let page;
    beforeEach(() => {
      page = mount({ bookmarks: manyTags() });
      page.click(page.$('[data-action="toggle-tags"]'));
    });

    it("then shows all tags", () => {
      assert.deepEqual(page.chipValues("tagChips"), tags);
    });

    it("then offers to show fewer", () => {
      assert.equal(page.$('[data-action="toggle-tags"]').textContent, "Show less");
    });
  });

  describe("when a hidden tag is selected via the URL", () => {
    let page;
    beforeEach(() => { page = mount({ bookmarks: manyTags(), url: "http://localhost/?tag=t10" }); });

    it("then keeps the selected tag visible", () => {
      assert.deepEqual(page.chipValues("tagChips"), [...tags.slice(0, 8), "t10"]);
      assert.equal(page.$('[data-action="toggle-tags"]').textContent, "+1 more");
    });
  });
});

describe("given no bookmark has a stage", () => {
  describe("when the page loads", () => {
    it("then hides the stage filter", () => {
      const page = mount({ bookmarks: teamBookmarks() });
      assert.equal(page.$("#stageChips").hidden, true);
    });
  });
});

describe("given bookmarks with stages", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: stagedBookmarks() }); });

  describe("when the page loads", () => {
    it("then offers the stages in pipeline order", () => {
      assert.equal(page.$("#stageChips").hidden, false);
      assert.deepEqual(page.chipValues("stageChips"), ["dev", "int", "prod"]);
    });

    it("then shows the stage as a badge on the card", () => {
      assert.deepEqual(page.card("Admin Console").querySelectorAll(".stage-badge").length, 2);
      assert.equal(page.card("Web App Dev").querySelector(".stage-badge").textContent, "DEV");
    });

    it("then marks prod badges", () => {
      assert.equal(page.card("Web App Prod").querySelector(".stage-badge").classList.contains("prod"), true);
      assert.equal(page.card("Web App Dev").querySelector(".stage-badge").classList.contains("prod"), false);
    });

    it("then shows bookmarks without a stage too", () => {
      assert.equal(page.cardNames().length, 5);
    });
  });

  describe("when selecting a stage", () => {
    beforeEach(() => page.click(page.stageChip("prod")));

    it("then shows only bookmarks for that stage", () => {
      assert.deepEqual(page.cardNames(), ["Web App Prod", "Admin Console"]);
    });

    it("then writes the stage to the URL", () => {
      assert.equal(page.params().get("stage"), "prod");
    });

    it("then shows the clear filters button", () => {
      assert.equal(page.$("#reset").hidden, false);
    });
  });

  describe("when selecting the same stage twice", () => {
    beforeEach(() => {
      page.click(page.stageChip("prod"));
      page.click(page.stageChip("prod"));
    });

    it("then shows all bookmarks again", () => {
      assert.equal(page.cardNames().length, 5);
      assert.equal(page.params().get("stage"), null);
    });
  });

  describe("when switching to another stage", () => {
    beforeEach(() => {
      page.click(page.stageChip("prod"));
      page.click(page.stageChip("dev"));
    });

    it("then only the new stage is selected", () => {
      assert.deepEqual(page.cardNames(), ["Web App Dev"]);
      assert.equal(page.isPressed(page.stageChip("prod")), false);
    });
  });

  describe("when clicking a stage badge on a card", () => {
    beforeEach(() => page.click(page.card("Admin Console").querySelector('.stage-badge[data-stage="int"]')));

    it("then filters by that stage", () => {
      assert.deepEqual(page.cardNames(), ["Admin Console"]);
      assert.equal(page.isPressed(page.stageChip("int")), true);
    });
  });

  describe("when searching", () => {
    beforeEach(() => page.search("webapp"));

    it("then the stage counts reflect the search", () => {
      assert.equal(page.chipCount(page.stageChip("dev")), 1);
      assert.equal(page.chipCount(page.stageChip("int")), 0);
    });
  });

  describe("when searching for a stage name", () => {
    beforeEach(() => page.search("int"));

    it("then finds bookmarks in that stage", () => {
      assert.deepEqual(page.cardNames(), ["Admin Console"]);
    });
  });
});
