const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { JSDOM } = require("jsdom");
const { root, stubBrowser } = require("./helpers");

function openStandalone(file) {
  const dom = new JSDOM(fs.readFileSync(file, "utf8"), {
    url: "http://localhost/",
    runScripts: "dangerously",
    beforeParse: (window) => stubBrowser(window),
  });
  return dom.window;
}

describe("given a project with a description containing </script>", () => {
  let dir;
  let output;

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "bookmarks-build-"));
    for (const file of ["index.html", "styles.css", "app.js", "build.js"]) {
      fs.copyFileSync(path.join(root, file), path.join(dir, file));
    }
    fs.chmodSync(path.join(dir, "build.js"), 0o755);
    const bookmarks = {
      title: "Built",
      groups: [{ id: "g", name: "G", bookmarks: [
        { name: "Tricky", url: "https://tricky.example/", description: "ends with </script> on purpose" },
        { name: "Plain", url: "https://plain.example/", stage: "prod" },
      ] }],
    };
    fs.writeFileSync(path.join(dir, "bookmarks.js"), `window.BOOKMARKS = ${JSON.stringify(bookmarks)};\n`);
  });

  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  describe("when running ./build.js", () => {
    before(() => {
      output = execFileSync(path.join(dir, "build.js"), { cwd: dir, encoding: "utf8" });
    });

    it("then reports the output file", () => {
      assert.equal(output.trim(), `Wrote ${path.join("dist", "bookmarks.html")}`);
    });

    it("then the output needs no other files", () => {
      const html = fs.readFileSync(path.join(dir, "dist", "bookmarks.html"), "utf8");
      assert.doesNotMatch(html, /<script src=/);
      assert.doesNotMatch(html, /<link rel="stylesheet"/);
    });

    it("then the output renders every bookmark", () => {
      const window = openStandalone(path.join(dir, "dist", "bookmarks.html"));
      const names = [...window.document.querySelectorAll(".card-link")].map((a) => a.textContent);
      assert.deepEqual(names, ["Tricky", "Plain"]);
      assert.equal(window.document.title, "Built");
    });

    it("then the description survives intact", () => {
      const window = openStandalone(path.join(dir, "dist", "bookmarks.html"));
      assert.equal(window.document.querySelector(".desc").textContent, "ends with </script> on purpose");
    });
  });
});

describe("given index.html no longer references app.js", () => {
  let dir;

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "bookmarks-build-"));
    for (const file of ["styles.css", "app.js", "bookmarks.js", "build.js"]) {
      fs.copyFileSync(path.join(root, file), path.join(dir, file));
    }
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8").replace('<script src="app.js"></script>', "");
    fs.writeFileSync(path.join(dir, "index.html"), html);
  });

  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  describe("when running ./build.js", () => {
    it("then it fails with a clear message", () => {
      assert.throws(
        () => execFileSync(path.join(dir, "build.js"), { cwd: dir, encoding: "utf8", stdio: "pipe" }),
        (err) => err.status !== 0 && err.stderr.includes("expected exactly one"),
      );
    });
  });
});

describe("given private links in a file outside the project", () => {
  let dir;
  let elsewhere;

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "bookmarks-build-"));
    elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), "bookmarks-private-"));
    for (const file of ["index.html", "styles.css", "app.js", "bookmarks.js", "build.js"]) {
      fs.copyFileSync(path.join(root, file), path.join(dir, file));
    }
    const privateLinks = { title: "Private", groups: [{ id: "p", name: "P", bookmarks: [{ name: "Secret Wiki", url: "https://wiki.internal.example/" }] }] };
    fs.writeFileSync(path.join(elsewhere, "links.js"), `window.BOOKMARKS = ${JSON.stringify(privateLinks)};\n`);
  });

  after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(elsewhere, { recursive: true, force: true });
  });

  describe("when running ./build.js with that file", () => {
    before(() => {
      execFileSync(path.join(dir, "build.js"), [path.join(elsewhere, "links.js")], { cwd: dir, encoding: "utf8" });
    });

    it("then the output contains the private links", () => {
      const window = openStandalone(path.join(dir, "dist", "bookmarks.html"));
      const names = [...window.document.querySelectorAll(".card-link")].map((a) => a.textContent);
      assert.deepEqual(names, ["Secret Wiki"]);
    });

    it("then the bookmarks.js in the project stays untouched", () => {
      assert.equal(fs.readFileSync(path.join(dir, "bookmarks.js"), "utf8"), fs.readFileSync(path.join(root, "bookmarks.js"), "utf8"));
    });
  });

  describe("when running ./build.js with a file that does not exist", () => {
    it("then it fails with a clear message", () => {
      assert.throws(
        () => execFileSync(path.join(dir, "build.js"), ["nope.js"], { cwd: dir, encoding: "utf8", stdio: "pipe" }),
        (err) => err.status !== 0 && err.stderr.includes("Bookmarks file not found"),
      );
    });
  });
});
