const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { mount, sleep } = require("./helpers");
const { teamBookmarks, stagedBookmarks } = require("./fixtures");

describe("given a shared link with search and filters", () => {
  let page;
  beforeEach(() => {
    page = mount({ bookmarks: stagedBookmarks(), url: "http://localhost/?q=webapp&group=envs&stage=prod&tag=webapp" });
  });

  describe("when the page loads", () => {
    it("then restores the search", () => {
      assert.equal(page.$("#q").value, "webapp");
    });

    it("then restores the filters", () => {
      assert.equal(page.isPressed(page.groupChip("envs")), true);
      assert.equal(page.isPressed(page.stageChip("prod")), true);
      assert.equal(page.isPressed(page.tagChip("webapp")), true);
    });

    it("then shows the filtered result", () => {
      assert.deepEqual(page.cardNames(), ["Web App Prod"]);
    });
  });
});

describe("given a shared link with an unknown group and stage", () => {
  describe("when the page loads", () => {
    it("then falls back to showing everything", () => {
      const page = mount({ bookmarks: stagedBookmarks(), url: "http://localhost/?group=nope&stage=nope" });
      assert.equal(page.isPressed(page.groupChip("all")), true);
      assert.equal(page.cardNames().length, 5);
    });
  });
});

describe("given a link to favorites but no favorites saved", () => {
  describe("when the page loads", () => {
    it("then falls back to showing everything", () => {
      const page = mount({ bookmarks: teamBookmarks(), url: "http://localhost/?group=favorites" });
      assert.equal(page.groupChip("favorites"), null);
      assert.equal(page.cardNames().length, 5);
    });
  });
});

describe("given the team bookmarks without favorites", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: teamBookmarks() }); });

  describe("when the page loads", () => {
    it("then hides the favorites chip", () => {
      assert.equal(page.groupChip("favorites"), null);
    });
  });

  describe("when starring a bookmark", () => {
    beforeEach(() => page.click(page.card("Grafana").querySelector(".act.fav")));

    it("then shows the favorites chip", () => {
      assert.equal(page.chipCount(page.groupChip("favorites")), 1);
    });

    it("then marks the star as active", () => {
      const starButton = page.card("Grafana").querySelector(".act.fav");
      assert.equal(starButton.classList.contains("on"), true);
      assert.equal(starButton.getAttribute("aria-pressed"), "true");
    });

    it("then saves the favorite in the browser", () => {
      assert.deepEqual(JSON.parse(page.storage("bookmarks:favorites")), ["https://grafana.example.com/"]);
    });

    it("then confirms with a toast", () => {
      assert.equal(page.$("#toast").textContent, "Added to favorites");
    });

    it("then keeps the favorite after a reload", () => {
      const reloaded = page.reload();
      assert.equal(reloaded.card("Grafana").querySelector(".act.fav").classList.contains("on"), true);
    });
  });

  describe("when filtering by favorites", () => {
    beforeEach(() => {
      page.click(page.card("Grafana").querySelector(".act.fav"));
      page.click(page.card("GitHub").querySelector(".act.fav"));
      page.click(page.groupChip("favorites"));
    });

    it("then shows only the starred bookmarks", () => {
      assert.deepEqual(page.cardNames(), ["GitHub", "Grafana"]);
    });
  });

  describe("when removing the last favorite while filtering by favorites", () => {
    beforeEach(() => {
      page.click(page.card("Grafana").querySelector(".act.fav"));
      page.click(page.groupChip("favorites"));
      page.click(page.card("Grafana").querySelector(".act.fav"));
    });

    it("then shows everything again", () => {
      assert.equal(page.groupChip("favorites"), null);
      assert.equal(page.isPressed(page.groupChip("all")), true);
      assert.equal(page.cardNames().length, 5);
    });
  });
});

describe("given search and filters are active", () => {
  let page;
  beforeEach(async () => {
    page = mount({ bookmarks: stagedBookmarks() });
    await page.search("webapp");
    page.click(page.groupChip("envs"));
    page.click(page.stageChip("dev"));
    page.click(page.tagChip("webapp"));
  });

  describe("when clicking clear filters", () => {
    beforeEach(() => page.click(page.$("#reset")));

    it("then resets search and every filter", () => {
      assert.equal(page.$("#q").value, "");
      assert.equal(page.isPressed(page.groupChip("all")), true);
      assert.equal(page.isPressed(page.stageChip("dev")), false);
      assert.equal(page.isPressed(page.tagChip("webapp")), false);
      assert.equal(page.cardNames().length, 5);
    });

    it("then clears the URL", () => {
      assert.equal(page.window.location.search, "");
    });

    it("then hides the clear filters button", () => {
      assert.equal(page.$("#reset").hidden, true);
    });
  });

  describe("when pressing Escape", () => {
    beforeEach(() => page.press("Escape"));

    it("then resets search and every filter", () => {
      assert.equal(page.$("#q").value, "");
      assert.equal(page.cardNames().length, 5);
    });
  });
});

describe("given a bookmark card", () => {
  let page;
  beforeEach(() => { page = mount({ bookmarks: teamBookmarks() }); });

  describe("when clicking copy", () => {
    beforeEach(async () => {
      page.click(page.card("GitHub").querySelector(".act.copy"));
      await sleep(0);
    });

    it("then copies the URL", () => {
      assert.deepEqual(page.clipboard, ["https://github.com/"]);
    });

    it("then confirms with a toast", () => {
      assert.equal(page.$("#toast").textContent, "Link copied");
      assert.equal(page.$("#toast").classList.contains("show"), true);
    });
  });
});

describe("given the system prefers light mode", () => {
  describe("when toggling the theme", () => {
    it("then switches to dark and remembers it", () => {
      const page = mount({ bookmarks: teamBookmarks() });
      page.click(page.$("#themeToggle"));
      assert.equal(page.document.documentElement.dataset.theme, "dark");
      assert.equal(page.storage("bookmarks:theme"), "dark");
    });
  });
});

describe("given the system prefers dark mode", () => {
  describe("when toggling the theme", () => {
    it("then switches to light", () => {
      const page = mount({ bookmarks: teamBookmarks(), prefersDark: true });
      page.click(page.$("#themeToggle"));
      assert.equal(page.document.documentElement.dataset.theme, "light");
    });
  });
});

describe("given a saved theme", () => {
  describe("when the page loads", () => {
    it("then applies the saved theme", () => {
      const page = mount({ bookmarks: teamBookmarks(), prefersDark: true, storage: { "bookmarks:theme": "light" } });
      assert.equal(page.document.documentElement.dataset.theme, "light");
    });
  });
});

describe("given broken favorites in the browser storage", () => {
  describe("when the page loads", () => {
    it("then ignores them", () => {
      const page = mount({ bookmarks: teamBookmarks(), storage: { "bookmarks:favorites": "{not json" } });
      assert.equal(page.groupChip("favorites"), null);
      assert.equal(page.cardNames().length, 5);
    });
  });
});
