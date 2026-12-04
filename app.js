(() => {
  "use strict";

  const TAG_LIMIT = 8;
  const FAV_KEY = "bookmarks:favorites";
  const THEME_KEY = "bookmarks:theme";

  const $ = (sel) => document.querySelector(sel);
  const els = {
    title: $("#title"),
    subtitle: $("#subtitle"),
    q: $("#q"),
    groupChips: $("#groupChips"),
    stageChips: $("#stageChips"),
    tagChips: $("#tagChips"),
    count: $("#count"),
    reset: $("#reset"),
    main: $("#main"),
    controls: document.querySelector(".controls"),
    toast: $("#toast"),
    themeToggle: $("#themeToggle"),
  };

  const state = {
    groups: [],
    all: [],
    query: "",
    group: "all",
    tags: new Set(),
    stage: "",
    stageList: [],
    tagsExpanded: false,
    favorites: loadFavorites(),
  };

  function store(key, value) {
    try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch {}
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function loadFavorites() {
    try { return new Set(JSON.parse(read(FAV_KEY) || "[]")); } catch { return new Set(); }
  }
  function saveFavorites() {
    store(FAV_KEY, JSON.stringify([...state.favorites]));
  }

  function applyTheme(theme) {
    if (theme) document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  }
  applyTheme(read(THEME_KEY));
  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme
      || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    store(THEME_KEY, next);
  });

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function parseUrl(url) {
    try {
      const u = new URL(String(url));
      return u.protocol === "http:" || u.protocol === "https:" ? u : null;
    } catch { return null; }
  }

  function hue(str) {
    let h = 0;
    for (const ch of str) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return h % 360;
  }

  function tokens() {
    return norm(state.query).split(/\s+/).filter(Boolean);
  }

  function highlight(text, toks) {
    const raw = String(text ?? "");
    if (!toks.length) return esc(raw);
    const n = norm(raw);
    const hits = new Array(raw.length).fill(false);
    for (const t of toks) {
      let i = n.indexOf(t);
      while (i !== -1) {
        for (let k = i; k < i + t.length && k < hits.length; k++) hits[k] = true;
        i = n.indexOf(t, i + 1);
      }
    }
    let out = "", open = false;
    for (let i = 0; i < raw.length; i++) {
      if (hits[i] && !open) { out += "<mark>"; open = true; }
      if (!hits[i] && open) { out += "</mark>"; open = false; }
      out += esc(raw[i]);
    }
    return open ? out + "</mark>" : out;
  }

  function matches(b, toks, { ignoreGroup = false, ignoreTags = false, ignoreStage = false } = {}) {
    if (!ignoreGroup) {
      if (state.group === "favorites" && !state.favorites.has(b.url)) return false;
      if (state.group !== "all" && state.group !== "favorites" && b.groupId !== state.group) return false;
    }
    if (!ignoreTags) {
      for (const t of state.tags) if (!b.tags.includes(t)) return false;
    }
    if (!ignoreStage && state.stage && !b.stages.includes(state.stage)) return false;
    return toks.every((t) => b.haystack.includes(t));
  }

  const STAGE_ORDER = ["local", "dev", "test", "int", "qa", "staging", "preprod", "prod"];
  const stageRank = (st) => { const i = STAGE_ORDER.indexOf(st); return i === -1 ? STAGE_ORDER.length : i; };
  const stageClass = (st) => (/^prod/.test(st) ? "prod" : "");

  function hasFilters() {
    return Boolean(state.query || state.group !== "all" || state.stage || state.tags.size);
  }

  function visible() {
    const toks = tokens();
    return state.all.filter((b) => matches(b, toks));
  }

  const star = (size, filled = false) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`;
  const ICON_COPY = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';

  function chip({ label, value, count, pressed, cls = "", icon = "" }) {
    if (count === 0) cls += " zero";
    return `<button type="button" class="chip ${cls}" data-value="${esc(value)}" aria-pressed="${pressed}">${icon}${esc(label)}${count != null ? `<span class="n">${count}</span>` : ""}</button>`;
  }

  function renderChips() {
    const toks = tokens();
    const base = state.all.filter((b) => matches(b, toks, { ignoreGroup: true }));

    const groupHtml = [
      chip({ label: "All", value: "all", count: base.length, pressed: state.group === "all" }),
    ];
    if (state.favorites.size) {
      groupHtml.push(chip({
        label: "Favorites", value: "favorites", cls: "fav",
        icon: star(13, true),
        count: base.filter((b) => state.favorites.has(b.url)).length,
        pressed: state.group === "favorites",
      }));
    }
    for (const g of state.groups) {
      groupHtml.push(chip({
        label: g.name, value: g.id,
        count: base.filter((b) => b.groupId === g.id).length,
        pressed: state.group === g.id,
      }));
    }
    els.groupChips.innerHTML = groupHtml.join("");

    const stageBase = state.all.filter((b) => matches(b, toks, { ignoreStage: true }));
    els.stageChips.innerHTML = state.stageList.map((st) => chip({
      label: st.toUpperCase(), value: st, cls: stageClass(st),
      count: stageBase.filter((b) => b.stages.includes(st)).length,
      pressed: state.stage === st,
    })).join("");
    els.stageChips.hidden = state.stageList.length === 0;

    const tagBase = state.all.filter((b) => matches(b, toks, { ignoreTags: true }));
    const counts = new Map();
    for (const b of tagBase) for (const t of b.tags) counts.set(t, (counts.get(t) || 0) + 1);
    for (const t of state.tags) if (!counts.has(t)) counts.set(t, 0);
    const sorted = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b));
    const hidden = sorted.length - TAG_LIMIT;
    const shown = state.tagsExpanded || hidden <= 0
      ? sorted
      : sorted.filter((t, i) => i < TAG_LIMIT || state.tags.has(t));
    let html = shown.map((t) => chip({ label: t, value: t, pressed: state.tags.has(t) })).join("");
    if (hidden > 0) {
      const label = state.tagsExpanded ? "Show less" : `+${sorted.length - shown.length} more`;
      if (state.tagsExpanded || shown.length < sorted.length) {
        html += `<button type="button" class="chip more" data-action="toggle-tags">${label}</button>`;
      }
    }
    els.tagChips.innerHTML = html;
    els.tagChips.hidden = sorted.length === 0;
  }

  function card(b, toks) {
    const fav = state.favorites.has(b.url);
    const stages = b.stages.map((st) =>
      `<button type="button" class="stage-badge ${stageClass(st)}${state.stage === st ? " active" : ""}" data-stage="${esc(st)}">${highlight(st.toUpperCase(), toks)}</button>`
    ).join("");
    const tags = stages + b.tags.map((t) =>
      `<button type="button" class="tag${state.tags.has(t) ? " active" : ""}" data-tag="${esc(t)}">${highlight(t, toks)}</button>`
    ).join("");
    return `
      <article class="card">
        <div class="card-top">
          <span class="avatar" style="--h:${hue(b.host)}" aria-hidden="true">${esc(b.name.trim().charAt(0).toUpperCase())}</span>
          <div class="card-title">
            <a class="card-link" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${highlight(b.name, toks)}</a>
            <span class="host">${highlight(b.host, toks)}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="act copy" data-url="${esc(b.url)}" title="Copy link" aria-label="Copy link">${ICON_COPY}</button>
            <button type="button" class="act fav${fav ? " on" : ""}" data-url="${esc(b.url)}" title="${fav ? "Remove from favorites" : "Add to favorites"}" aria-label="Favorite" aria-pressed="${fav}">${star(16)}</button>
          </div>
        </div>
        ${b.description ? `<p class="desc">${highlight(b.description, toks)}</p>` : ""}
        ${tags ? `<div class="card-tags">${tags}</div>` : ""}
      </article>`;
  }

  function renderList() {
    const toks = tokens();
    const list = visible();

    if (!list.length) {
      els.main.innerHTML = `
        <div class="empty">
          <div class="ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8.5 11h5"/></svg></div>
          <h3>Nothing found</h3>
          <p>No bookmarks match your search and filters.</p>
        </div>`;
    } else {
      const html = [];
      for (const g of state.groups) {
        const items = list.filter((b) => b.groupId === g.id);
        if (!items.length) continue;
        html.push(`
          <section class="group" aria-labelledby="g-${esc(g.id)}">
            <div class="group-head">
              <h2 id="g-${esc(g.id)}">${esc(g.name)}</h2>
              <span class="count">${items.length}</span>
              ${g.description ? `<p>${esc(g.description)}</p>` : ""}
            </div>
            <div class="grid">${items.map((b) => card(b, toks)).join("")}</div>
          </section>`);
      }
      els.main.innerHTML = html.join("");
    }

    const total = state.all.length;
    els.count.textContent = list.length === total
      ? `${total} bookmarks in ${state.groups.length} groups`
      : `${list.length} of ${total} bookmarks`;
    els.reset.hidden = !hasFilters();
  }

  function render() {
    renderChips();
    renderList();
    syncUrl();
  }

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.query) p.set("q", state.query);
    if (state.group !== "all") p.set("group", state.group);
    if (state.stage) p.set("stage", state.stage);
    for (const t of state.tags) p.append("tag", t);
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    state.query = p.get("q") || "";
    state.group = p.get("group") || "all";
    state.stage = (p.get("stage") || "").toLowerCase();
    state.tags = new Set(p.getAll("tag").map((t) => t.toLowerCase()).filter(Boolean));
    els.q.value = state.query;
  }

  let toastTimer;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1600);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    toast("Link copied");
  }

  let debounce;
  function applyQuery() {
    clearTimeout(debounce);
    const q = els.q.value.trim();
    if (q !== state.query) { state.query = q; render(); }
  }
  els.q.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(applyQuery, 60);
  });

  els.groupChips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    const v = btn.dataset.value;
    state.group = state.group === v && v !== "all" ? "all" : v;
    render();
  });

  function toggleStage(st) {
    state.stage = state.stage === st ? "" : st;
    render();
  }

  els.stageChips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (btn) toggleStage(btn.dataset.value);
  });

  function toggleTag(t) {
    state.tags.has(t) ? state.tags.delete(t) : state.tags.add(t);
    render();
  }

  els.tagChips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    if (btn.dataset.action === "toggle-tags") {
      state.tagsExpanded = !state.tagsExpanded;
      renderChips();
    } else {
      toggleTag(btn.dataset.value);
    }
  });

  els.main.addEventListener("click", (e) => {
    const badge = e.target.closest(".stage-badge");
    if (badge) { toggleStage(badge.dataset.stage); return; }

    const tag = e.target.closest(".tag");
    if (tag) { toggleTag(tag.dataset.tag); return; }

    const c = e.target.closest(".act.copy");
    if (c) { copy(c.dataset.url); return; }

    const f = e.target.closest(".act.fav");
    if (f) {
      const url = f.dataset.url;
      if (state.favorites.has(url)) {
        state.favorites.delete(url);
        toast("Removed from favorites");
        if (!state.favorites.size && state.group === "favorites") state.group = "all";
      } else {
        state.favorites.add(url);
        toast("Added to favorites");
      }
      saveFavorites();
      render();
    }
  });

  function resetAll() {
    state.query = ""; state.group = "all"; state.stage = ""; state.tags.clear();
    els.q.value = "";
    render();
  }
  els.reset.addEventListener("click", resetAll);

  document.addEventListener("keydown", (e) => {
    const inField = e.target.matches("input, textarea, [contenteditable]");

    if ((e.key === "/" && !inField) || (e.key?.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      els.q.focus();
      els.q.select();
      return;
    }

    if (e.key === "Escape") {
      if (els.q.value || hasFilters()) resetAll();
      els.q.blur();
      return;
    }

    if (e.key === "Enter" && e.target === els.q) applyQuery();

    const links = [...els.main.querySelectorAll(".card-link")];
    if (!links.length) return;

    if (e.key === "Enter" && e.target === els.q) {
      e.preventDefault();
      window.open(links[0].href, "_blank", "noopener");
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const i = links.indexOf(document.activeElement);
      if (e.target === els.q && e.key === "ArrowDown") {
        e.preventDefault(); links[0].focus(); return;
      }
      if (i === -1) return;
      e.preventDefault();
      if (e.key === "ArrowUp" && i === 0) { els.q.focus(); return; }
      links[Math.max(0, Math.min(links.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].focus();
    }
  });

  new IntersectionObserver(([entry]) => {
    els.controls.classList.toggle("stuck", !entry.isIntersecting);
  }, { threshold: 1 }).observe(document.querySelector(".top"));

  function showError(message) {
    els.main.innerHTML = `
      <div class="empty">
        <div class="ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 8v5M12 16.5v.01"/><circle cx="12" cy="12" r="9"/></svg></div>
        <h3>Could not load bookmarks</h3>
        <p>${esc(message)}</p>
      </div>`;
    els.count.textContent = "";
  }

  function parseBookmark(b, g) {
    if (!b || typeof b !== "object") return null;
    const u = parseUrl(b.url);
    if (!u) {
      console.warn(`bookmarks.js: skipping entry in "${g.name}" without a valid http(s) url`, b);
      return null;
    }
    const list = (v) => [...new Set((Array.isArray(v) ? v : v == null ? [] : [v])
      .map((x) => String(x).trim().toLowerCase()).filter(Boolean))];
    const host = u.host.replace(/^www\./, "");
    const name = String(b.name || host).trim();
    const description = String(b.description || "");
    const tags = list(b.tags);
    const stages = list(b.stage).sort((x, y) => stageRank(x) - stageRank(y) || x.localeCompare(y));
    return {
      name,
      url: u.href,
      description,
      tags,
      stages,
      host,
      groupId: g.id,
      haystack: norm([name, description, u.href, g.name, ...tags, ...stages].join(" ")),
    };
  }

  function init() {
    readUrl();
    const data = window.BOOKMARKS;
    if (!data || typeof data !== "object") {
      showError("bookmarks.js is missing or has a syntax error. Check the browser console.");
      return;
    }

    if (data.title) { els.title.textContent = data.title; document.title = data.title; }
    els.subtitle.textContent = data.subtitle || "";
    els.subtitle.hidden = !data.subtitle;

    const seenIds = new Set();
    state.groups = (Array.isArray(data.groups) ? data.groups : []).map((g, i) => {
      let id = String(g.id || `group-${i + 1}`);
      if (seenIds.has(id)) {
        let n = 2;
        while (seenIds.has(`${id}-${n}`)) n++;
        console.warn(`bookmarks.js: duplicate group id "${id}", using "${id}-${n}"`);
        id = `${id}-${n}`;
      }
      seenIds.add(id);
      return {
        id,
        name: String(g.name || `Group ${i + 1}`),
        description: String(g.description || ""),
        bookmarks: Array.isArray(g.bookmarks) ? g.bookmarks : [],
      };
    });

    state.all = state.groups.flatMap((g) => g.bookmarks.map((b) => parseBookmark(b, g)).filter(Boolean));
    state.stageList = [...new Set(state.all.flatMap((b) => b.stages))]
      .sort((x, y) => stageRank(x) - stageRank(y) || x.localeCompare(y));

    const validGroup = state.group === "all"
      || (state.group === "favorites" && state.favorites.size > 0)
      || state.groups.some((g) => g.id === state.group);
    if (!validGroup) state.group = "all";
    if (!state.stageList.includes(state.stage)) state.stage = "";
    render();
  }

  init();
})();
