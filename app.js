(() => {
  const C = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isSmall = () => matchMedia("(max-width: 760px)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- clock ---------------- */
  function tick() {
    const d = new Date();
    const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    $("#tbClock").textContent = `${time} · ${d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).toLowerCase()}`;
  }
  tick(); setInterval(tick, 10000);

  /* ---------------- 1. greeting, then automatic sign-in ---------------- */
  // every word is measured and scaled so its ink is the same height, then centred on that ink —
  // so Hello, ನಮಸ್ಕಾರ, नमस्ते and నమస్కారం all sit identically in the middle of the screen.
  const greetings = [
    { t: "Hello", family: '"Instrument Serif"', weight: 400 },
    { t: "ನಮಸ್ಕಾರ", family: '"Noto Serif Kannada"', weight: 300 },
    { t: "नमस्ते", family: '"Noto Serif Devanagari"', weight: 300 },
    { t: "నమస్కారం", family: '"Noto Serif Telugu"', weight: 300 }
  ];
  const HOLD = reduced ? 700 : 620;          // time each word is on screen
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let entered = false, greetRAF = null;

  function playGreetings() {
    const cv = $("#bootWord"), ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const inkH = Math.min(W * 0.085, H * 0.15, 112), maxW = W * 0.8;
    const words = greetings.map(g => {
      ctx.font = `${g.weight} 100px ${g.family}`;
      const m = ctx.measureText(g.t);
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const k = Math.min(inkH / h, maxW / w);
      return {
        ...g, font: `${g.weight} ${(100 * k).toFixed(2)}px ${g.family}`,
        x: W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) * k / 2,
        y: H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k / 2
      };
    });
    const IN = 130, OUT = 110, ease = t => 1 - Math.pow(1 - t, 3);
    const t0 = performance.now();
    const frame = now => {
      if (entered) return;
      const el = Math.max(0, now - t0), i = Math.floor(el / HOLD);   // rAF's timestamp can be a little before t0
      if (i >= words.length) { ctx.clearRect(0, 0, W, H); return signIn(); }
      const w = words[i], local = el - i * HOLD;
      let alpha = 1, dy = 0;
      if (local < IN) { const p = ease(local / IN); alpha = p; dy = (1 - p) * 14; }
      else if (local > HOLD - OUT) { const p = (local - (HOLD - OUT)) / OUT; alpha = 1 - p; dy = -p * 10; }
      if (reduced) dy = 0;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#FFFFE3";
      ctx.font = w.font;
      ctx.fillText(w.t, w.x, w.y + dy);
      cv.setAttribute("aria-label", w.t);
      greetRAF = requestAnimationFrame(frame);
    };
    greetRAF = requestAnimationFrame(frame);
  }

  function signIn() {
    $("#bootWord").classList.add("gone");
    $("#blName").textContent = `Hi, I'm ${C.fullName || C.name}`;
    const init = $("#blInitial"), av = init.parentElement;
    if (C.photo) av.style.backgroundImage = `url(${C.photo})`; else init.textContent = C.initials;
    later(() => $("#bootLogin").classList.add("show"), 250);
    const st = $("#blStatus");
    later(() => { st.textContent = "rendering the desk"; }, 1150);
    later(() => { st.textContent = "welcome"; st.classList.add("done"); }, 2250);
    later(enterDesktop, 2900);
  }

  function enterDesktop() {
    if (entered) return;
    entered = true;
    timers.forEach(clearTimeout);
    cancelAnimationFrame(greetRAF);
    buildDesktop();
    $("#desktop").hidden = false;
    layoutIcons();                                   // now the note has a size to steer around
    $("#taskbar").hidden = false;
    requestAnimationFrame(() => $("#desktop").classList.add("in"));
    const boot = $("#boot");
    boot.classList.add("out");
    setTimeout(() => boot.remove(), 1100);
    buildSite();
    placeTaskbar();
  }

  $("#boot").addEventListener("click", enterDesktop);
  document.addEventListener("keydown", e => {
    if (!entered && ["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); enterDesktop(); }
  });

  // wait until every greeting font has loaded, so the measurements are of the real glyphs
  const fontsReady = document.fonts
    ? Promise.race([Promise.all(greetings.map(g => document.fonts.load(`${g.weight} 100px ${g.family}`, g.t))), new Promise(r => setTimeout(r, 2500))])
    : Promise.resolve();
  fontsReady.then(() => later(playGreetings, 150));

  /* ---------------- 3. desktop ---------------- */
  const ICONS = {
    projects: `<circle class="blot" cx="26" cy="28" r="20"/><path d="M5 14.5h13l4 5h21v20.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 22h38" stroke="currentColor" stroke-width="1.4"/>`,
    about: `<circle class="blot" cx="24" cy="26" r="20"/><rect x="10" y="5" width="28" height="38" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="24" cy="19" r="6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M14.5 37c1.8-6 5.4-8.5 9.5-8.5s7.7 2.5 9.5 8.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    articles: `<circle class="blot" cx="24" cy="26" r="20"/><path d="M15 9V5h26v32h-4" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="8" y="9" width="29" height="34" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M14 18h17M14 24h17M14 30h11" stroke="currentColor" stroke-width="1.4"/>`,
    contact: `<circle class="blot" cx="24" cy="26" r="20"/><rect x="5" y="12" width="38" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 13.5 24 27l18.5-13.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    activities: `<circle class="blot" cx="24" cy="28" r="20"/><path d="M19 15 23 2M29 15 25 2" stroke="currentColor" stroke-width="1.4"/><rect x="11" y="14" width="26" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="20" y="17.5" width="8" height="2" rx="1" fill="currentColor"/><circle cx="24" cy="28" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M17 39h14M19 42.5h10" stroke="currentColor" stroke-width="1.4"/>`,
    resume: `<circle class="blot" cx="24" cy="26" r="20"/><path d="M11 5h19l8 8v30H11z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M30 5v8h8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M16 20h12M16 25h16M16 30h16M16 35h10" stroke="currentColor" stroke-width="1.4"/>`,
    terminal: `<circle class="blot" cx="24" cy="26" r="20"/><rect x="5" y="9" width="38" height="30" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 15.5h38" stroke="currentColor" stroke-width="1.4"/><path d="M11.5 22l5 4-5 4M20 31h9" fill="none" stroke="currentColor" stroke-width="1.4"/>`
  };

  const APPS = {
    projects: { label: "projects", file: "samarth/", title: "files", w: 780, h: 540 },
    about: { label: "about me", short: "about", file: "about_me.txt", title: "about me", w: 700, h: 540 },
    articles: { label: "articles", file: "articles/", title: "articles", w: 680, h: 500 },
    contact: { label: "contact", file: "contact.card", title: "contact", w: 600, h: 500 },
    activities: { label: "activities", file: "activities &\nleadership", special: true },
    resume: { label: "résumé", file: "resume.pdf", title: "résumé", w: 780, h: 600 },
    terminal: { label: "terminal", file: "terminal", title: "terminal", w: 640, h: 420 }
  };
  const DESK_ORDER = ["about", "projects", "articles", "activities", "resume", "terminal", "contact"];
  const TASKBAR_ORDER = ["projects", "articles", "about", "contact"];

  let built = false;
  function buildDesktop() {
    if (built) return; built = true;

    // icons
    const wrap = $("#icons");
    DESK_ORDER.forEach((id, i) => {
      const a = APPS[id];
      const el = document.createElement("button");
      el.className = "icon";
      el.dataset.app = id;
      el.style.animationDelay = `${0.25 + i * 0.08}s`;
      el.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[id]}</svg><span class="icon-label">${esc(a.file).replace("\n", "<br>")}</span>`;
      el.setAttribute("aria-label", `Open ${a.label}`);
      wrap.appendChild(el);
      makeDraggable(el, el, { onClick: () => openApp(id), onStart: () => selectIcon(el) });
      el.addEventListener("click", e => { if (e.detail === 0) openApp(id); }); // keyboard
    });
    layoutIcons();
    addEventListener("resize", () => { layoutIcons(); keepWindowsInView(); });

    // taskbar
    const tb = $("#tbApps");
    TASKBAR_ORDER.forEach(id => {
      const b = document.createElement("button");
      b.className = "tb-app"; b.dataset.app = id;
      b.innerHTML = APPS[id].short ? `<span class="tb-long">${APPS[id].label}</span><span class="tb-short">${APPS[id].short}</span>` : APPS[id].label;
      b.addEventListener("click", () => taskbarClick(id));
      tb.appendChild(b);
    });
    $("#tbMark").addEventListener("click", () => (inSite ? toTop() : goToSite()));   // laptop ↓ website, website ↑ desk
    $("#tbTheme").addEventListener("click", e => setTheme(isDark() ? "light" : "dark", e.currentTarget));
    syncThemeButton();

    // sticky note
    makeDraggable($("#note"), $("#note"), {});

    // click empty desktop clears icon selection
    $("#desktop").addEventListener("pointerdown", e => { if (!e.target.closest(".icon")) selectIcon(null); });
  }

  // icons are scattered across the desk, a new arrangement every visit (but steady while you're here)
  const SEED = (Math.random() * 2 ** 32) >>> 0;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function layoutIcons() {
    const icons = [...document.querySelectorAll(".icon")];
    if (isSmall()) {
      icons.forEach((el, i) => {
        const cols = 3, cw = (innerWidth - 24) / cols;
        el.style.left = `${12 + (i % cols) * cw + (cw - 104) / 2}px`;
        el.style.top = `${70 + Math.floor(i / cols) * 120}px`;
      });
      return;
    }
    const W = innerWidth, H = innerHeight, IW = 104, IH = 100, PAD = 26;
    const grow = (r, g) => r && { l: r.left - g, t: r.top - g, r: r.right + g, b: r.bottom + g };
    const avoid = [grow($("#note")?.getBoundingClientRect(), 24),
      { l: W / 2 - 420, t: H - 130, r: W / 2 + 420, b: H }].filter(Boolean);
    const hit = (x, y, r) => x < r.r && x + IW > r.l && y < r.b && y + IH > r.t;
    const rand = rng(SEED), placed = [];
    icons.forEach((el, i) => {
      if (el.dataset.moved) return;
      let x, y, ok = false;
      for (let k = 0; k < 400 && !ok; k++) {
        x = 24 + rand() * (W - 48 - IW);
        y = 28 + rand() * (H - 150 - IH);
        ok = !avoid.some(r => hit(x, y, r)) && !placed.some(p => hit(x, y, { l: p.x - PAD, t: p.y - PAD, r: p.x + IW + PAD, b: p.y + IH + PAD }));
      }
      if (!ok) { x = 28 + Math.floor(i / 6) * 112; y = 40 + (i % 6) * 108; }
      placed.push({ x, y });
      el.style.left = `${Math.round(x)}px`; el.style.top = `${Math.round(y)}px`;
    });
  }
  function selectIcon(el) {
    document.querySelectorAll(".icon.sel").forEach(x => x.classList.remove("sel"));
    if (el) el.classList.add("sel");
  }

  /* generic pointer dragging (icons, sticky note, window bars) */
  function makeDraggable(target, handle, { onClick, onStart, canDrag = () => true, bounds }) {
    handle.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.target.closest(".win-ctrl, .note-act")) return;
      onStart && onStart();
      const startX = e.clientX, startY = e.clientY;
      const r = target.getBoundingClientRect();
      const parent = target.offsetParent?.getBoundingClientRect() || { left: 0, top: 0 };
      const ox = startX - r.left, oy = startY - r.top;
      let moved = false;
      const draggable = canDrag();
      handle.setPointerCapture(e.pointerId);

      const move = ev => {
        if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5) return;
        if (!draggable) return;
        moved = true;
        target.classList.add("dragging");
        let x = ev.clientX - ox - parent.left, y = ev.clientY - oy - parent.top;
        const b = bounds ? bounds(r) : { minX: -r.width + 80, maxX: innerWidth - 80, minY: 0, maxY: innerHeight - r.height / 2 };
        x = Math.min(Math.max(x, b.minX), b.maxX);
        y = Math.min(Math.max(y, b.minY), b.maxY);
        target.style.left = `${x}px`; target.style.top = `${y}px`;
        target.dataset.moved = "1";
      };
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        target.classList.remove("dragging");
        if (!moved && onClick) onClick();
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
  }

  /* ---------------- window manager ---------------- */
  const wins = {};
  let z = 20, focusedId = null, cascade = 0;
  const CTRL = {
    min: `<svg viewBox="0 0 12 12"><path d="M2 6h8" stroke="currentColor" stroke-width="1.3"/></svg>`,
    max: `<svg viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
    close: `<svg viewBox="0 0 12 12"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.3"/></svg>`
  };

  function openApp(id) {
    if (APPS[id].special) return openIDWall();
    const w = wins[id];
    if (w) { if (w.min) restore(id); else focus(id); return; }
    createWindow(id);
  }

  function taskbarClick(id) {
    if (inSite) return jumpTo(SECTION_FOR[id]);              // on the website the taskbar is its nav
    const w = wins[id];
    if (!w) { openApp(id); if (id === "projects") wins.projects?.el.querySelector("[data-fx]")?._go(["projects"]); return; }
    if (w.min) return restore(id);
    if (focusedId === id) return minimize(id);
    focus(id);
  }

  const DETAIL = { about: "site-about", projects: "site-work", articles: "site-writing", contact: "site-contact", resume: "site-resume" };
  function createWindow(id) {
    const a = APPS[id];
    const el = document.createElement("section");
    el.className = "win";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", a.title);
    el.innerHTML = `
      <header class="win-bar">
        <span class="win-title"><span class="dot"></span>${esc(a.title)}<span class="dim">${esc(a.file.replace("\n", " "))}</span></span>
        <div class="win-ctrl">
          <button data-act="min" aria-label="Minimise">${CTRL.min}</button>
          <button data-act="max" aria-label="Full screen">${CTRL.max}</button>
          <button data-act="close" aria-label="Close">${CTRL.close}</button>
        </div>
      </header>
      <div class="win-body${id === "terminal" ? " term" : ""}">${RENDER[id]()}${DETAIL[id] ? `<a class="win-more" href="#${DETAIL[id]}" data-more="${DETAIL[id]}">see it in detail <span>↓</span></a>` : ""}</div>`;

    const w = Math.min(a.w, innerWidth - 40), h = Math.min(a.h, innerHeight - 130);
    const off = (cascade++ % 5) * 28;
    el.style.width = `${w}px`; el.style.height = `${h}px`;
    el.style.left = `${Math.min(Math.max(isSmall() ? 8 : 150, (innerWidth - w) / 2 + off), Math.max(16, innerWidth - w - 16))}px`;
    el.style.top = `${Math.max(16, (innerHeight - 80 - h) / 2 - 20 + off)}px`;
    $("#windows").appendChild(el);
    wins[id] = { el, min: false };

    el.addEventListener("pointerdown", () => focus(id));
    el.querySelector(".win-ctrl").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      ({ min: minimize, max: toggleMax, close })[b.dataset.act](id);
    });
    const bar = el.querySelector(".win-bar");
    bar.addEventListener("dblclick", e => { if (!e.target.closest(".win-ctrl")) toggleMax(id); });
    makeDraggable(el, bar, {
      canDrag: () => !el.classList.contains("maxed") && !isSmall(),
      bounds: r => ({ minX: -r.width + 120, maxX: innerWidth - 120, minY: 8, maxY: innerHeight - 110 })
    });
    wireContent(id, el);
    if (id !== "terminal") animateWindowText(el.querySelector(".win-body"));
    focus(id);
  }

  function focus(id) {
    if (focusedId === id && wins[id]?.el.classList.contains("focused")) return;
    focusedId = id;
    Object.entries(wins).forEach(([k, w]) => w.el.classList.toggle("focused", k === id));
    wins[id].el.style.zIndex = ++z;
    syncTaskbar();
  }

  function topVisible() {
    return Object.entries(wins).filter(([, w]) => !w.min).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex)[0]?.[0] || null;
  }

  function minimize(id) {
    const w = wins[id]; if (!w || w.min) return;
    const btn = document.querySelector(`.tb-app[data-app="${id}"]`) || $("#tbMark");
    const br = btn.getBoundingClientRect(), wr = w.el.getBoundingClientRect();
    const dx = br.left + br.width / 2 - (wr.left + wr.width / 2);
    const dy = br.top + br.height / 2 - (wr.top + wr.height / 2);
    w.el.classList.add("anim");
    w.el.style.transform = `translate(${dx}px, ${dy}px) scale(.08)`;
    w.el.classList.add("is-min");
    w.min = true;
    w.el.classList.remove("focused");
    focusedId = null;
    const next = topVisible(); if (next) focus(next); else syncTaskbar();
    setTimeout(() => w.el.classList.remove("anim"), 450);
  }

  function restore(id) {
    const w = wins[id]; if (!w) return;
    w.el.classList.add("anim");
    w.el.classList.remove("is-min");
    w.el.style.transform = "";
    w.min = false;
    focus(id);
    setTimeout(() => w.el.classList.remove("anim"), 450);
  }

  function toggleMax(id) {
    if (isSmall()) return;
    const w = wins[id];
    w.el.classList.add("anim");
    w.el.classList.toggle("maxed");
    w.el.querySelector('[data-act="max"]').setAttribute("aria-label", w.el.classList.contains("maxed") ? "Exit full screen" : "Full screen");
    setTimeout(() => w.el.classList.remove("anim"), 450);
  }

  function close(id) {
    const w = wins[id]; if (!w) return;
    w.el.classList.add("closing");
    delete wins[id];
    if (focusedId === id) { focusedId = null; const next = topVisible(); if (next) focus(next); }
    syncTaskbar();
    setTimeout(() => w.el.remove(), 280);
  }

  function showDesktop() {
    const open = Object.entries(wins).filter(([, w]) => !w.min).map(([k]) => k);
    if (open.length) open.forEach(minimize);
    else Object.keys(wins).forEach(restore);
  }

  function keepWindowsInView() {
    Object.values(wins).forEach(({ el }) => {
      const r = el.getBoundingClientRect();
      if (r.left > innerWidth - 120) el.style.left = `${innerWidth - r.width - 16}px`;
      if (r.top > innerHeight - 110) el.style.top = `${Math.max(8, innerHeight - r.height - 90)}px`;
    });
  }

  function syncTaskbar() {
    document.querySelectorAll(".tb-app").forEach(b => {
      const w = wins[b.dataset.app];
      b.classList.toggle("open", !!w);
      b.classList.toggle("focused", !!w && !w.min && focusedId === b.dataset.app);
    });
  }

  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || inSite) return;
    if (!$("#idwall").hidden) return closeIDWall();
    if (focusedId) close(focusedId);
  });

  /* ---------------- window contents ---------------- */
  const RENDER = {
    about() {
      const A = C.about;
      const portrait = C.photo ? `style="background-image:url(${esc(C.photo)})"` : "";
      return `
        <div class="about-grid">
          <div class="portrait" ${portrait}></div>
          <div>
            <p class="kicker">about me</p>
            <h2 class="display">${esc(A.intro)}</h2>
            ${A.paragraphs.map(p => `<p class="prose">${esc(p)}</p>`).join("")}
          </div>
        </div>
        <div class="rule"></div>
        <p class="sub">right now</p>
        <ul class="now-list">${A.now.map(n => `<li>${esc(n)}</li>`).join("")}</ul>
        <div class="rule"></div>
        <p class="sub">toolkit</p>
        <div class="chips">${A.toolkit.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <div class="rule"></div>
        <p class="sub">education</p>
        <p class="prose">${esc(A.education)}</p>`;
    },
    projects() {                                      // a little file explorer rooted at samarth/; wireExplorer fills it in
      return `<div class="fx" data-fx>
        <div class="fx-bar">
          <button class="fx-back" data-fx-back aria-label="Back" disabled>←</button>
          <nav class="fx-path" aria-label="Path"></nav>
          <span class="fx-count"></span>
        </div>
        <div class="fx-main">
          <aside class="fx-side" aria-label="Places">
            <span class="fx-side-h">places</span>
            ${["", "about", "projects", "leadership", "writing"].map(p => `<button data-fx-place="${p}">${p || "samarth"}</button>`).join("")}
          </aside>
          <div class="fx-view" aria-live="polite"></div>
        </div>
      </div>`;
    },
    articles() {
      return `
        <p class="kicker">writing</p>
        <h2 class="display">Notes &amp; <em>articles.</em></h2>
        ${C.articles.map(a => `
          <a class="art" href="${esc(a.url)}" target="_blank" rel="noopener">
            <span class="art-date">${esc(a.date)}</span>
            <span class="art-title">${esc(a.title)}</span>
            <span class="art-read">${esc(a.read)} ↗</span>
          </a>`).join("")}`;
    },
    contact() {
      const K = C.contact;
      return `
        <p class="kicker">contact</p>
        <h2 class="display">${esc(K.line).replace(/(\S+)$/, "<em>$1</em>")}</h2>
        <p class="prose" style="margin-bottom:24px">${esc(K.note)}</p>
        ${K.channels.map(c => `
          <a class="chan" href="${esc(c.url)}" ${c.url.startsWith("mailto") ? "" : 'target="_blank" rel="noopener"'}>
            <span class="chan-label">${esc(c.label)}</span>
            <span class="chan-val">${esc(c.value)}</span>
            <span>↗</span>
          </a>`).join("")}`;
    },
    resume() {
      const R = C.resume, email = C.contact.channels.find(c => c.label === "email");
      const item = (title, sub, when, note) => `
        <div class="cv-item">
          <div class="cv-row"><span class="cv-title">${esc(title)}</span>${when ? `<span class="cv-when">${esc(when)}</span>` : ""}</div>
          ${sub ? `<div class="cv-sub">${esc(sub)}</div>` : ""}
          ${note ? `<p class="cv-note">${esc(note)}</p>` : ""}
        </div>`;
      return `
        <div class="cv-head">
          <div>
            <p class="kicker">résumé</p>
            <h2 class="cv-name">${esc(C.fullName || C.name)}</h2>
            <div class="cv-meta">
              <span>${esc(R.location)}</span>
              ${email ? `<a href="${esc(email.url)}">${esc(email.value)}</a>` : ""}
              <a href="https://github.com/Samarthvurs" target="_blank" rel="noopener">github ↗</a>
            </div>
          </div>
          ${R.pdf ? `<a class="cv-dl" href="${esc(R.pdf)}" download>download pdf ↓</a>` : ""}
        </div>
        <section class="cv-sec"><span class="cv-label">education</span><div>${R.education.map(e => item(e.title, e.sub, e.when, e.note)).join("")}</div></section>
        <section class="cv-sec"><span class="cv-label">projects</span><div>${C.projects.map(p => item(p.title, p.tags.join(" · "), p.year, p.blurb)).join("")}</div></section>
        <section class="cv-sec"><span class="cv-label">leadership</span><div>${R.leadership.map(e => item(e.title, e.sub, e.when)).join("")}</div></section>
        <section class="cv-sec"><span class="cv-label">skills</span><div>${R.skills.map(g => `<div class="cv-skill"><b>${esc(g.group)}</b><span>${esc(g.items)}</span></div>`).join("")}</div></section>
        <section class="cv-sec"><span class="cv-label">certificates</span><ul class="cv-certs">${R.certificates.map(c => `<li>${esc(c)}</li>`).join("")}</ul></section>`;
    },
    terminal() {
      return `<div class="term-out"></div>
        <label class="term-line"><span class="prompt">guest@${esc(C.firstName.toLowerCase())}:~$</span><input class="term-in" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Terminal input" /></label>`;
    }
  };

  function wireContent(id, el) {
    if (id === "terminal") return wireTerminal(el);
    if (id === "projects") wireExplorer(el.querySelector("[data-fx]"));
  }

  /* ---------------- files: everything lives under samarth/, documents open in their own windows ---------------- */
  const FX_IC = {
    dir: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 12.5h13l4 5h21v22.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="var(--bg-2)" stroke="currentColor" stroke-width="1.4"/><path d="M5 20h38" stroke="currentColor" stroke-width="1.4"/></svg>`,
    doc: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 5h19l9 9v29H11z" fill="var(--bg-2)" stroke="currentColor" stroke-width="1.4"/><path d="M30 5v9h9M17 24h14M17 29h14M17 34h9" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,
    link: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 5h19l9 9v29H11z" fill="var(--bg-2)" stroke="currentColor" stroke-width="1.4"/><path d="M30 5v9h9" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M19 31l11-11m-7 0h7v7" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    app: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="9" width="34" height="30" rx="3" fill="var(--bg-2)" stroke="currentColor" stroke-width="1.4"/><path d="M7 16h34" stroke="currentColor" stroke-width="1.4"/><circle cx="24" cy="28" r="5" fill="none" stroke="var(--accent)" stroke-width="1.6"/></svg>`
  };
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const list = a => `<ul class="doc-list">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const DOCS = {                                          // how each kind of file reads once opened
    readme: p => `
      <p class="kicker">${esc(p.kind || "project")}${p.year ? ` · ${esc(p.year)}` : ""}</p>
      <h2 class="display">${esc(p.title)}</h2>
      <p class="doc-lede">${esc(p.blurb)}</p>
      ${p.problem ? `<h3 class="doc-h">The problem</h3><p class="prose">${esc(p.problem)}</p>` : ""}
      ${p.role ? `<h3 class="doc-h">Role</h3><p class="prose">${esc(p.role)}</p>` : ""}
      <h3 class="doc-h">What I built</h3>${list(p.built || [p.detail])}
      <h3 class="doc-h">Stack</h3><div class="chips">${p.tags.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
      <h3 class="doc-h">Source</h3>
      ${p.links.length ? `<div class="links">${p.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url.replace(/^https?:\/\//, ""))} ↗</a>`).join("")}</div>`
                       : `<p class="prose">The repository isn't public yet — happy to walk you through it, just ask.</p>`}`,
    role: a => `
      <p class="kicker">${esc(a.org)}</p>
      <h2 class="display">${esc(a.role)}</h2>
      <p class="doc-meta">${esc(a.tenure)} · ${esc(a.idNo)}</p>
      <p class="doc-lede">${esc(a.summary)}</p>
      <h3 class="doc-h">What it involves</h3>${list(a.points)}`,
    private: p => `
      <p class="kicker">source</p>
      <h2 class="display">Not public <em>yet.</em></h2>
      <p class="prose">The code for ${esc(p.title)} lives in a private repository for now. Happy to walk you through it — just ask.</p>`,
    now: () => `<p class="kicker">right now</p><h2 class="display">Now.</h2>${list(C.about.now)}`,
    toolkit: () => `<p class="kicker">toolkit</p><h2 class="display">What I reach <em>for.</em></h2><div class="chips">${C.about.toolkit.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>`
  };
  function fsTree() {
    const doc = (name, key, arg, note, dir = "") => ({ kind: "doc", name, note, open: () => openDoc(name, DOCS[key](arg), dir) });
    const app = (name, id, note) => ({ kind: "app", name, note, open: () => openApp(id) });
    return { name: "samarth", kind: "dir", children: [
      { name: "about", kind: "dir", children: [app("about-me.txt", "about"), doc("now.txt", "now", null, "", "about"), doc("toolkit.txt", "toolkit", null, "", "about")] },
      { name: "projects", kind: "dir", children: C.projects.map(p => ({ name: slug(p.title), kind: "dir", note: p.kind || "", children: [
        doc("README.md", "readme", p, "", `projects/${slug(p.title)}`),
        { name: "source", kind: "dir", note: p.links.length ? "github" : "private", children: p.links.length
          ? p.links.map(l => ({ kind: "link", name: `${/github\.com/.test(l.url) ? "github" : slug(l.label)}.url`, href: l.url, note: l.url.replace(/^https?:\/\//, "") }))
          : [doc("not-public-yet.txt", "private", p, "", `projects/${slug(p.title)}/source`)] }
      ] })) },
      { name: "leadership", kind: "dir", children: [...C.activities.map(a => doc(`${slug(a.role)}.md`, "role", a, a.org, "leadership")), app("lanyards.app", "activities", "id cards")] },
      { name: "writing", kind: "dir", children: [app("articles.app", "articles")] },
      app("resume.pdf", "resume"),
      app("contact.card", "contact")
    ] };
  }
  // a document gets a window of its own, one per file
  function openDoc(name, html, dir) {
    const where = `~/samarth/${dir ? dir + "/" : ""}`;
    const id = `doc:${where}${name}`;                        // one window per file, even when names repeat
    APPS[id] = { label: name, file: where, title: name, w: 640, h: 560, doc: true };
    RENDER[id] = () => `<article class="doc">${html}</article>`;
    openApp(id);
  }
  function wireExplorer(fx) {
    if (!fx) return;
    const tree = fsTree();
    let path = [], back = [];
    const view = fx.querySelector(".fx-view");
    const nodeAt = p => p.reduce((n, name) => n.children.find(c => c.name === name), tree);
    function render() {
      const node = nodeAt(path), items = node.children;
      fx.querySelector(".fx-path").innerHTML = ["samarth", ...path].map((c, i, a) =>
        `<button data-fx-crumb="${i}"${i === a.length - 1 ? ' aria-current="true"' : ""}>${esc(c)}</button>`).join('<span class="fx-sep">/</span>');
      fx.querySelector("[data-fx-back]").disabled = !back.length;
      fx.querySelector(".fx-count").textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
      fx.querySelectorAll("[data-fx-place]").forEach(b => b.classList.toggle("on", b.dataset.fxPlace === (path[0] || "") && path.length <= 1));
      view.innerHTML = `<div class="fx-grid">${items.map((it, i) => it.href
        ? `<a class="fx-item" href="${esc(it.href)}" target="_blank" rel="noopener" style="--i:${i}">${FX_IC.link}<span class="fx-name">${esc(it.name)}</span><span class="fx-note">${esc(it.note)}</span></a>`
        : `<button class="fx-item" data-fx-item="${i}" style="--i:${i}">${FX_IC[it.kind]}<span class="fx-name">${esc(it.name)}${it.kind === "dir" ? "/" : ""}</span>${it.note ? `<span class="fx-note">${esc(it.note)}</span>` : ""}</button>`).join("")}</div>`;
      view.scrollTop = 0;
    }
    function go(next) { if (next.join("/") === path.join("/")) return; back.push(path); path = next; render(); }
    fx._go = go;
    fx.addEventListener("click", e => {
      const t = e.target;
      const item = t.closest("[data-fx-item]");
      if (item) { const it = nodeAt(path).children[+item.dataset.fxItem]; return it.kind === "dir" ? go([...path, it.name]) : it.open(); }
      const crumb = t.closest("[data-fx-crumb]");
      if (crumb) return go(path.slice(0, +crumb.dataset.fxCrumb));
      const place = t.closest("[data-fx-place]");
      if (place) return go(place.dataset.fxPlace ? [place.dataset.fxPlace] : []);
      if (t.closest("[data-fx-back]") && back.length) { path = back.pop(); render(); }
    });
    render();
  }

  /* ---------------- terminal banner: block letters + portrait ---------------- */
  const GLYPHS = {
    S: ["███████╗", "██╔════╝", "███████╗", "╚════██║", "███████║", "╚══════╝"],
    A: [" █████╗ ", "██╔══██╗", "███████║", "██╔══██║", "██║  ██║", "╚═╝  ╚═╝"],
    M: ["███╗   ███╗", "████╗ ████║", "██╔████╔██║", "██║╚██╔╝██║", "██║ ╚═╝ ██║", "╚═╝     ╚═╝"],
    R: ["██████╗ ", "██╔══██╗", "██████╔╝", "██╔══██╗", "██║  ██║", "╚═╝  ╚═╝"],
    T: ["████████╗", "╚══██╔══╝", "   ██║   ", "   ██║   ", "   ██║   ", "   ╚═╝   "],
    H: ["██╗  ██╗", "██║  ██║", "███████║", "██╔══██║", "██║  ██║", "╚═╝  ╚═╝"]
  };
  function blockWord(word) {
    const rows = Array.from({ length: 6 }, (_, r) => [...word.toUpperCase()].map(ch => (GLYPHS[ch] || GLYPHS.S)[r]).join(""));
    // solid blocks in ink, the box-drawn shadow lines in slate
    return rows.map(row => row.replace(/(█+)|([^█]+)/g, (m, blk) => blk ? `<b>${blk}</b>` : `<i>${esc(m)}</i>`)).join("\n");
  }
  function bannerHTML() {
    const pic = C.avatar ? `<img class="tb-pic" src="${esc(C.avatar)}" alt="Illustrated portrait of ${esc(C.firstName)}" width="120" height="141">` : "";
    return `<div class="t-banner">${pic}
      <div class="t-banner-text">
        <pre class="t-block" aria-label="${esc(C.firstName)}">${blockWord(C.firstName)}</pre>
        <div class="t-tag">${esc(C.tagline)}</div>
      </div></div>`;
  }

  /* ---------------- terminal ---------------- */
  function wireTerminal(el) {
    const body = el.querySelector(".win-body"), out = el.querySelector(".term-out"), input = el.querySelector(".term-in");
    const history = [];
    let hIdx = 0;
    const print = (html = "", cls = "") => {
      const d = document.createElement("div");
      if (cls) d.className = cls;
      d.innerHTML = html;
      out.appendChild(d);
      body.scrollTop = body.scrollHeight;
    };
    const link = (url, label) => `<a href="${esc(url)}" ${url.startsWith("mailto") ? "" : 'target="_blank" rel="noopener"'}>${esc(label)}</a>`;
    const FILES = ["about_me.txt", "projects/", "articles/", "activities/", "resume.pdf", "contact.card"];
    const OPENABLE = { about: "about", "about_me.txt": "about", projects: "projects", "projects/": "projects", articles: "articles", "articles/": "articles",
      activities: "activities", "activities/": "activities", leadership: "activities", resume: "resume", "resume.pdf": "resume", cv: "resume",
      contact: "contact", "contact.card": "contact", terminal: "terminal" };

    const CMDS = {
      help: ["list commands", () => {
        Object.entries(CMDS).filter(([, v]) => v[0]).forEach(([k, v]) => print(`  <span class="t-acc">${k.padEnd(10)}</span><span class="t-dim">${esc(v[0])}</span>`));
        print(`<span class="t-dim">  tab completes · ↑ ↓ history · esc closes</span>`);
      }],
      whoami: ["who's desk this is", () => { print(bannerHTML()); print(`${esc(C.fullName || C.name)} — ${esc(C.resume.location)}`, "t-dim"); }],
      banner: [null, () => print(bannerHTML())],
      about: ["a little about me", () => { C.about.paragraphs.forEach(p => print(esc(p))); }],
      ls: ["list files", a => {
        const dir = (a[0] || "").replace(/\/$/, "");
        if (!dir) return print(FILES.map(f => f.endsWith("/") ? `<span class="t-acc">${f}</span>` : f).join("   "));
        if (dir === "projects") return C.projects.forEach((p, i) => print(`${String(i + 1).padStart(2, "0")}  ${esc(p.title)}  <span class="t-dim">${esc(p.blurb)}</span>`));
        if (dir === "articles") return C.articles.forEach(x => print(`${esc(x.date)}  ${esc(x.title)}`));
        if (dir === "activities") return C.resume.leadership.forEach(x => print(`${esc(x.title)}  <span class="t-dim">${esc(x.sub)} · ${esc(x.when)}</span>`));
        print(`ls: ${esc(dir)}: no such directory`, "t-err");
      }],
      cat: ["read a file", a => {
        const f = a[0];
        if (!f) return print("cat: which file? try 'ls'", "t-err");
        if (f === "about_me.txt") return CMDS.about[1]();
        if (f === "contact.card") return CMDS.contact[1]();
        if (f === "resume.pdf") { print("it's a pdf, so opening it in a window instead…", "t-dim"); return openApp("resume"); }
        print(`cat: ${esc(f)}: no such file`, "t-err");
      }],
      open: ["open a window — open projects", a => {
        const t = OPENABLE[(a[0] || "").toLowerCase()];
        if (!t) return print(`open: try one of: ${Object.keys(APPS).join(", ")}`, "t-err");
        if (t === "terminal") return print("you're already here.", "t-dim");
        openApp(t); print(`opening ${t}…`, "t-dim");
      }],
      projects: ["what I've built", () => CMDS.ls[1](["projects"])],
      skills: ["my toolkit", () => C.resume.skills.forEach(g => print(`<span class="t-acc">${esc(g.group.padEnd(10))}</span>${esc(g.items)}`))],
      education: ["where I study", () => C.resume.education.forEach(e => { print(esc(e.title)); print(`${esc(e.sub)} · ${esc(e.when)}`, "t-dim"); })],
      resume: ["open my résumé", () => { openApp("resume"); print("opening résumé…", "t-dim"); }],
      contact: ["ways to reach me", () => C.contact.channels.forEach(c => print(`<span class="t-acc">${esc(c.label.padEnd(10))}</span>${c.url && c.url !== "#" ? link(c.url, c.value) : esc(c.value)}`))],
      theme: ["theme dark | light", a => {
        const t = a[0] || (isDark() ? "light" : "dark");
        if (!["dark", "light"].includes(t)) return print("theme: dark or light", "t-err");
        setTheme(t); print(`switched to ${t}.`, "t-dim");
      }],
      hello: ["say hi", () => print("Hello · ನಮಸ್ಕಾರ · नमस्ते · నమస్కారం")],
      date: ["today", () => print(new Date().toString())],
      echo: ["say it back", a => print(esc(a.join(" ")))],
      history: ["what you've typed", () => history.forEach((h, i) => print(`${String(i + 1).padStart(3)}  ${esc(h)}`))],
      clear: ["clean the screen", () => { out.innerHTML = ""; }],
      exit: ["close the terminal", () => close("terminal")],
      site: ["scroll down to the website", () => { print("scrolling down to the website…", "t-dim"); setTimeout(goToSite, 300); }],
      // hidden ones
      namaste: [null, () => CMDS.hello[1]()],
      sudo: [null, () => print("nice try. this desk runs on trust, not root.", "t-dim")],
      rm: [null, () => print("nothing here can be deleted. on purpose.", "t-dim")],
      cd: [null, () => print("there's only one folder here, and you're already in it.", "t-dim")],
      pwd: [null, () => print(`/home/${esc(C.firstName.toLowerCase())}/desk`)],
      github: [null, () => print(link("https://github.com/Samarthvurs", "github.com/Samarthvurs"))]
    };

    function run(line) {
      print(`<span class="prompt">guest@${esc(C.firstName.toLowerCase())}:~$</span> ${esc(line)}`);
      const [cmd, ...args] = line.trim().split(/\s+/);
      if (!cmd) return;
      history.push(line); hIdx = history.length;
      const c = CMDS[cmd.toLowerCase()];
      if (c) c[1](args);
      else print(`command not found: ${esc(cmd)} — try 'help'`, "t-err");
    }

    input.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); run(input.value); input.value = ""; }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; }
      else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
      else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
      else if (e.key === "Tab") {
        e.preventDefault();
        const parts = input.value.split(/\s+/), last = parts[parts.length - 1].toLowerCase();
        const pool = parts.length > 1 ? [...new Set([...Object.keys(OPENABLE), ...FILES])] : Object.keys(CMDS).filter(k => CMDS[k][0]);
        const hits = pool.filter(x => x.startsWith(last));
        if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(" ") + (parts.length === 1 ? " " : ""); }
        else if (hits.length > 1) print(hits.join("   "), "t-dim");
      }
    });
    body.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });

    print(bannerHTML());
    print("type 'help' to look around, or try 'whoami'.", "t-dim");
    print("");
    setTimeout(() => input.focus({ preventScroll: true }), 350);
  }

  /* ---------------- light / dark ---------------- */
  const isDark = () => document.documentElement.dataset.theme === "dark";
  function syncThemeButton() {
    const b = $("#tbTheme");
    if (b) b.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  }
  function setTheme(t, from) {
    if ((t === "dark") === isDark()) return;
    const root = document.documentElement;
    const apply = () => {
      if (t === "dark") root.dataset.theme = "dark"; else delete root.dataset.theme;
      try { localStorage.setItem("theme", t); } catch (e) {}
      syncThemeButton();
    };
    const r = (from || $("#tbTheme")).getBoundingClientRect();
    root.style.setProperty("--vt-x", `${r.left + r.width / 2}px`);
    root.style.setProperty("--vt-y", `${r.top + r.height / 2}px`);
    if (document.startViewTransition && !reduced) document.startViewTransition(apply);   // ink spreads out from the toggle
    else { root.classList.add("theming"); apply(); setTimeout(() => root.classList.remove("theming"), 600); }
  }

  /* ---------------- cursor: a gliding ink arrow ---------------- */
  (function initCursor() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement, arrow = $("#cursor");
    root.classList.add("custom-cursor");
    const HOVER = "a, button, .icon, .win-bar, .card-wrap, .note, [role=button], label.term-line";
    const TEXT = ".term, input, textarea";
    // the arrow glides after the mouse and leans a little into fast sideways moves
    let mx = -100, my = -100, x = -100, y = -100, tilt = 0, raf = null, last = 0;
    function glide(now) {
      const dt = Math.min(48, now - (last || now - 16.67)); last = now;
      const k = reduced ? 1 : 1 - Math.pow(1 - 0.38, dt / 16.67);
      const px = x;
      x += (mx - x) * k; y += (my - y) * k;
      const want = Math.max(-14, Math.min(14, (x - px) * 0.9));
      tilt += (want - tilt) * (1 - Math.pow(1 - 0.18, dt / 16.67));
      arrow.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      if (Math.abs(mx - x) + Math.abs(my - y) > 0.1 || Math.abs(tilt) > 0.05) raf = requestAnimationFrame(glide);
      else { raf = null; last = 0; }
    }
    function update(t) {
      const text = !!t?.closest(TEXT);
      arrow.classList.toggle("text", text);
      arrow.classList.toggle("hover", !text && !!t?.closest(HOVER));
    }
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      if (x < -50) { x = mx; y = my; }
      arrow.classList.add("on");
      if (!raf) raf = requestAnimationFrame(glide);
      update(e.target instanceof Element ? e.target : null);
    }, { passive: true });
    addEventListener("pointerdown", () => arrow.classList.add("down"));
    addEventListener("pointerup", () => arrow.classList.remove("down"));
    root.addEventListener("mouseleave", () => arrow.classList.remove("on"));
    let sTick = false;                                   // content moving under a still pointer: re-read what's there
    addEventListener("scroll", () => {
      if (sTick || mx < 0) return; sTick = true;
      requestAnimationFrame(() => { sTick = false; update(document.elementFromPoint(mx, my)); });
    }, { capture: true, passive: true });
  })();

  /* ---------------- text motion: words rise out of a mask, letters lift, kickers decode ---------------- */
  function splitText(el, mode) {                    // mode: "w" words, "ch" letters; keeps <em>/<br>
    if (!el || el.dataset.split) return;
    el.dataset.split = mode;
    if (mode === "ch") el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span"); w.className = "w";
          if (mode === "ch") {
            w.setAttribute("aria-hidden", "true");
            [...part].forEach(c => { const s = document.createElement("span"); s.className = "ch"; s.textContent = c; s.style.setProperty("--i", i++); w.append(s); });
          } else {
            const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++); w.append(s);
          }
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el);
  }
  const GLYPH = "abcdefghijklmnopqrstuvwxyz0123456789/·_<>";
  function decode(el, delay = 0) {                  // mono kickers resolve left to right from noise
    if (!el || reduced) return;
    const final = el.dataset.text || (el.dataset.text = el.textContent);
    const len = final.length, DUR = 650;
    let t0 = null;
    el.style.minWidth = `${el.offsetWidth}px`;
    const step = now => {
      t0 ??= now + delay;
      const p = (now - t0) / DUR;
      if (p < 0) { requestAnimationFrame(step); return; }
      let out = "";
      for (let i = 0; i < len; i++) {
        const c = final[i];
        out += c === " " || p > i / len * 0.75 + 0.25 ? c : GLYPH[(Math.random() * GLYPH.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step); else { el.textContent = final; el.style.minWidth = ""; }
    };
    requestAnimationFrame(step);
  }
  function animateWindowText(body) {                // every window opens with its heading rising in
    body.querySelectorAll(".display, .cv-name").forEach(h => splitText(h, "w"));
    decode(body.querySelector(".kicker"), 150);
  }

  /* ---------------- one page: desktop on top, website below; the taskbar rides up between them ---------------- */
  let siteBuilt = false, inSite = false;
  const scroller = $("#scroller"), TB = $("#taskbar");
  const SECTIONS = ["about", "work", "leadership", "resume", "writing", "contact"];
  const SECTION_FOR = { projects: "site-work", articles: "site-writing", about: "site-about", contact: "site-contact" };

  const pad2 = n => String(n).padStart(2, "0");
  function badgeHTML(a) {
    return `
        <article class="badge" style="--tone:${esc(a.tone)}">
          <div class="badge-strap"><span>${esc(a.strap)}</span></div>
          <div class="badge-body">
            <span class="slot"></span>
            <p class="badge-org">${esc(a.org)}</p>
            <h3 class="badge-role">${esc(a.role)}</h3>
            <p class="badge-when">${esc(a.tenure)}</p>
            <p class="badge-sum">${esc(a.summary)}</p>
            <ul>${a.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
            <div class="badge-foot"><span class="barcode"></span><span class="badge-id">${esc(a.idNo)}</span></div>
          </div>
        </article>`;
  }

  // the opening: hello, then the portrait walks to the middle and the case file plays out, one side at a time
  function introHTML() {
    const I = C.intro, full = C.fullName || C.name, [first, ...rest] = full.split(" ");
    return `
      <section class="intro" id="site-top" data-pin style="--n:${I.stanzas.length}">
        <div class="in-pin">
          <div class="in-hello">
            <p class="in-hi">${esc(I.hello)}</p>
            <h1 class="in-name">${esc(first)}<br><em>${esc(rest.join(" "))}</em></h1>
          </div>
          ${C.avatar ? `<figure class="in-fig" aria-hidden="true"><img class="in-pic" src="${esc(C.avatar)}" alt="" width="307" height="360"><span class="in-scan" style="--src:url('${esc(C.avatar)}')"></span></figure>` : ""}
          <p class="in-file">${esc(I.file)}</p>
          ${I.stanzas.map((lines, k) => `
            <div class="in-st" data-k="${k}" data-side="${k % 2 ? "right" : "left"}">
              ${lines.map((l, j) => `<p class="in-line" style="--j:${j}">${esc(l)}</p>`).join("")}
            </div>`).join("")}
          <p class="in-count" aria-hidden="true"><span class="in-count-n">00</span> / ${pad2(I.stanzas.length)}</p>
          <span class="hero-scroll" aria-hidden="true">scroll</span>
        </div>
      </section>`;
  }

  // projects: one pinned stage, each project takes its turn in focus as you scroll
  function workHTML() {
    const P = C.projects, n = P.length;
    return `
      <section class="site-sec work" id="site-work" data-pin style="--n:${n}">
        <div class="work-pin">
          <div class="work-side">
            <p class="kicker">selected work · ${pad2(n)}</p>
            <h2 class="display">Made, not <em>mocked up.</em></h2>
            <ol class="work-list">${P.map((p, i) => `
              <li><button data-slot="${i}"><span class="wl-num">${pad2(i + 1)}</span><span class="wl-title">${esc(p.title)}</span></button></li>`).join("")}
            </ol>
            <div class="work-count" aria-hidden="true">
              <span class="wc-roll"><span class="wc-col">${P.map((_, i) => `<span>${pad2(i + 1)}</span>`).join("")}</span></span>
              <span class="wc-of">/ ${pad2(n)}</span>
            </div>
            <div class="work-bar" aria-hidden="true"><i></i></div>
          </div>
          <div class="work-stage">${P.map((p, i) => `
            <article class="wp" data-i="${i}">
              <span class="wp-big" aria-hidden="true">${pad2(i + 1)}</span>
              <p class="wp-kind">${esc(p.kind || "")}${p.year ? ` · ${esc(p.year)}` : ""}</p>
              <h3 class="wp-title">${esc(p.title)}</h3>
              <p class="wp-blurb">${esc(p.blurb)}</p>
              <div class="wp-cols">
                <div>
                  ${p.problem ? `<span class="wp-label">the problem</span><p class="wp-p">${esc(p.problem)}</p>` : ""}
                  ${p.role ? `<span class="wp-label">role</span><p class="wp-p">${esc(p.role)}</p>` : ""}
                </div>
                <div>
                  <span class="wp-label">what I built</span>
                  <ol class="wp-built">${(p.built || [p.detail]).map((b, k) => `<li style="--k:${k}">${esc(b)}</li>`).join("")}</ol>
                </div>
              </div>
              <div class="wp-foot">
                <ol class="wp-pipe" aria-label="Stack">${p.tags.map((t, k) => `<li style="--k:${k}"><i></i><span>${esc(t)}</span></li>`).join("")}</ol>
                ${p.links.length ? `<div class="links">${p.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>` : ""}
              </div>
            </article>`).join("")}
          </div>
        </div>
      </section>`;
  }

  // leadership: the page keeps scrolling down, the cards slide sideways past you
  function leadHTML() {
    return `
      <section class="site-sec lead" id="site-leadership" data-pin>
        <div class="lead-pin">
          <header class="lead-head">
            <p class="kicker">activities &amp; leadership</p>
            <h2 class="display">Off the <em>keyboard.</em></h2>
            <p class="lead-sub">${C.activities.length} roles · ${new Set(C.activities.map(a => a.org)).size} organisations · one habit: showing up for people</p>
            <p class="lead-hint"><b class="lh-pin">keep scrolling</b><b class="lh-swipe">swipe</b> <span>→</span></p>
          </header>
          <div class="lead-track">
            <span class="lead-rail" aria-hidden="true"></span>
            ${C.activities.map((a, i) => `<div class="hang" style="--tone:${esc(a.tone)};--d:${(i % 2) * 26}px"><span class="hang-strap" aria-hidden="true"></span><span class="hang-clip" aria-hidden="true"></span>${badgeHTML(a)}</div>`).join("")}
            <div class="lead-end">
              <p class="lead-end-big">${pad2(C.activities.length)} <em>roles.</em></p>
              <button class="btn-line" data-lanyards>see them as lanyards ↑</button>
            </div>
          </div>
        </div>
      </section>`;
  }

  function finaleHTML() {
    const K = C.contact, email = K.channels.find(c => c.label === "email");
    return `
      <section class="site-sec finale" id="site-contact">
        <p class="kicker">contact</p>
        <h2 class="finale-big">${esc(K.line).replace(/(\S+)$/, "<em>$1</em>")}</h2>
        <p class="prose">${esc(K.note)}</p>
        ${email ? `<a class="finale-mail" href="${esc(email.url)}"><span class="fm-text" data-scramble>${esc(email.value)}</span><span class="fm-arrow">↗</span></a>` : ""}
        <div class="finale-chans">${K.channels.filter(c => c !== email).map(c => `
          <a class="chan" href="${esc(c.url)}" target="_blank" rel="noopener">
            <span class="chan-label">${esc(c.label)}</span>
            <span class="chan-val">${esc(c.value)}</span>
            <span>↗</span>
          </a>`).join("")}
        </div>
      </section>`;
  }

  function buildSite() {
    if (siteBuilt) return; siteBuilt = true;
    $("#siteBody").innerHTML = `
      ${introHTML()}
      <section class="site-sec" id="site-about">${RENDER.about()}</section>
      ${workHTML()}
      ${leadHTML()}
      <section class="site-sec" id="site-resume"><h2 class="display site-only">The short <em>version.</em></h2>${RENDER.resume()}</section>
      <section class="site-sec" id="site-writing">${RENDER.articles()}</section>
      ${finaleHTML()}
      <footer class="site-foot">
        <span>${esc(C.name)} · ${new Date().getFullYear()}</span>
        <span class="foot-note">this site is also a tiny desktop — <button class="btn-line" data-top>back up ↑</button></span>
      </footer>`;

    $("#site").addEventListener("click", e => {
      const j = e.target.closest("[data-jump]");
      if (j) { e.preventDefault(); jumpTo(j.dataset.jump); }
      if (e.target.closest("[data-top]")) toTop();
      const slot = e.target.closest("[data-slot]");
      if (slot) workGo(+slot.dataset.slot);
      if (e.target.closest("[data-lanyards]")) { toTop(); setTimeout(() => openApp("activities"), reduced ? 0 : 900); }
    });
    // the email scrambles itself when you point at it
    $("#site").querySelectorAll("[data-scramble]").forEach(el => el.closest("a").addEventListener("pointerenter", () => decode(el, 0)));
    splitText($("#siteBody .finale-big"), "ch");
    $("#siteBody").querySelectorAll(".wp-title").forEach(h => splitText(h, "t"));   // own mode: the stage drives it, not section reveals
    sizeStages();
    // text + item choreography, played once as each part scrolls in
    splitText($("#siteBody .in-name"), "ch");
    $("#siteBody").querySelectorAll(".site-sec .display").forEach(h => splitText(h, "w"));
    const opts = { root: scroller, threshold: 0, rootMargin: "0px 0px -10% 0px" };
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("seen"); io.unobserve(en.target);
      en.target.querySelectorAll(":scope > .kicker, :scope .work-side > .kicker, :scope .lead-head > .kicker").forEach(k => decode(k, 120));
    }), opts);
    $("#site").querySelectorAll(".site-sec, .intro").forEach(sec => io.observe(sec));
    // each item comes in as it reaches the screen; ones arriving together step in one after another
    const items = new IntersectionObserver(entries => {
      let n = 0;
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.style.setProperty("--d", `${(en.target.closest(".seen") ? 60 : 260) + Math.min(n++, 8) * 70}ms`);
        en.target.classList.add("in"); items.unobserve(en.target);
      });
    }, opts);
    $("#siteBody").querySelectorAll(".site-sec").forEach(sec =>
      sec.querySelectorAll(".prose, .proj, .badge, .art, .chan, .cv-item, .cv-skill, .cv-certs li, .about-grid > *, .chip")
        .forEach(el => { if (el.closest(".work-stage")) return; el.classList.add("stag"); items.observe(el); }));
  }

  // pinned stages: intro, projects, leadership
  const pinned = () => matchMedia("(min-width: 901px) and (min-height: 600px)").matches;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  let workIdx = null, introK = null;                                  // null: nothing chosen yet (-1 means "unpinned, show all")
  function sizeStages() {                               // the leadership section is as tall as its track is wide
    const lead = $("#site-leadership"); if (!lead) return;
    const track = lead.querySelector(".lead-track");
    lead.style.height = pinned() ? `${innerHeight + Math.max(0, track.scrollWidth - innerWidth + 80)}px` : "";
  }
  addEventListener("resize", () => { sizeStages(); workIdx = null; introK = null; stageFX(); });
  const progressOf = sec => clamp01((scroller.scrollTop - sec.offsetTop - $("#site").offsetTop) / Math.max(1, sec.offsetHeight - innerHeight));
  function workGo(i) {
    const sec = $("#site-work"), n = C.projects.length;
    if (!pinned()) { sec.querySelectorAll(".wp")[i]?.scrollIntoView({ behavior: smooth(), block: "start" }); return; }
    scroller.scrollTo({ top: $("#site").offsetTop + sec.offsetTop + (i + 0.5) / n * (sec.offsetHeight - innerHeight), behavior: smooth() });
  }
  // the cards hang from a rail: moving the rail swings them, then they settle like the lanyards on the desk
  let leadX = null, sway = 0, swayV = 0, swayRAF = null, swayT = 0;
  function swayKick(dx) {
    swayV += Math.max(-3, Math.min(3, -dx * 0.05));
    if (!swayRAF) { swayT = 0; swayRAF = requestAnimationFrame(swayStep); }
  }
  function swayStep(now) {
    const dt = Math.min(48, now - (swayT || now - 16.67)) / 16.67; swayT = now;
    swayV += -0.06 * sway * dt; swayV *= Math.pow(0.9, dt); sway += swayV * dt;
    sway = Math.max(-14, Math.min(14, sway));
    document.querySelectorAll(".hang").forEach((h, i) => h.style.rotate = `${(sway * (0.8 + (i % 3) * 0.15)).toFixed(2)}deg`);
    if (Math.abs(sway) > 0.02 || Math.abs(swayV) > 0.02) swayRAF = requestAnimationFrame(swayStep);
    else { swayRAF = null; swayT = 0; }
  }
  function stageFX() {
    if (!siteBuilt) return;
    const pin = pinned();
    // intro: hello → portrait to centre → one stanza at a time, alternating sides
    const intro = $("#site-top");
    if (intro && intro.classList.contains("intro")) {
      const n = C.intro.stanzas.length, p = progressOf(intro);
      const ease = t => t * t * (3 - 2 * t);
      const S0 = 0.24, span = (1 - S0 - 0.04) / n;
      const k = p < S0 ? -1 : Math.min(n - 1, Math.floor((p - S0) / span));
      intro.style.setProperty("--out", ease(clamp01((p - 0.05) / 0.11)).toFixed(3));   // the hello leaves
      intro.style.setProperty("--mv", ease(clamp01((p - 0.08) / 0.14)).toFixed(3));    // the portrait walks in
      if (k !== introK) {
        introK = k;
        intro.querySelectorAll(".in-st").forEach((st, i) => st.classList.toggle("on", i === k));
        intro.dataset.side = k < 0 ? "" : (k % 2 ? "right" : "left");
        intro.querySelector(".in-count-n").textContent = pad2(k + 1);
        const fig = intro.querySelector(".in-fig");
        if (fig && !reduced) { fig.classList.remove("jolt"); void fig.offsetWidth; fig.classList.add("jolt"); }
        if (k >= 0) intro.querySelectorAll(`.in-st[data-k="${k}"] .in-line`).forEach((l, j) => decode(l, 90 + j * 140));
      }
      // the veil turns dark while the case file sits under the nav
      const r = intro.getBoundingClientRect();
      $("#navVeil").classList.toggle("dark", r.top <= 0 && r.bottom > 112);
    }
    // projects: whichever slot you're in has the stage
    const work = $("#site-work");
    if (work) {
      const n = C.projects.length, p = pin ? progressOf(work) : 0;
      const idx = pin ? Math.min(n - 1, Math.floor(p * n)) : -1;
      work.style.setProperty("--wp", p.toFixed(4));
      work.style.setProperty("--fill", `${(clamp01(p * n - Math.max(0, idx)) * 100).toFixed(1)}%`);
      if (idx !== workIdx) {
        workIdx = idx;
        work.querySelectorAll(".wp").forEach((el, i) => el.classList.toggle("on", !pin || i === idx));
        work.querySelectorAll("[data-slot]").forEach((b, i) => b.classList.toggle("on", i === idx));
        work.style.setProperty("--idx", Math.max(0, idx));
      }
    }
    // leadership: vertical scroll becomes sideways travel
    const lead = $("#site-leadership");
    if (lead) {
      const track = lead.querySelector(".lead-track");
      if (pin) {
        const dist = Math.max(0, track.scrollWidth - innerWidth + 80);
        track.style.transform = `translate3d(${(-progressOf(lead) * dist).toFixed(1)}px, 0, 0)`;
        const x = -progressOf(lead) * dist;
        if (!reduced && leadX !== null) swayKick(x - leadX);
        leadX = x;
      } else track.style.transform = "";
    }
  }

  // scroll-linked motion: the desk sinks away, the mark fills as you read
  function scrollFX() {
    const st = scroller.scrollTop, vh = innerHeight;
    const desk = $("#desktop"), p = Math.min(1, st / vh);
    desk.style.setProperty("--p", p.toFixed(4));
    desk.style.transform = p > 0 ? `scale(${1 - p * 0.07})` : "";
    desk.style.borderRadius = p > 0 ? `${p * 34}px` : "";
    if (!siteBuilt || $("#site").hidden) return;
    const siteTop = $("#site").offsetTop, into = st - siteTop;
    const max = scroller.scrollHeight - scroller.clientHeight - siteTop;
    TB.style.setProperty("--prog", Math.max(0, Math.min(1, into / Math.max(1, max))).toFixed(4));
  }

  const smooth = () => (reduced ? "auto" : "smooth");
  function jumpTo(id) {
    const el = $("#" + id); if (!el) return;
    const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - (el.hasAttribute("data-pin") && pinned() ? 0 : 80);   // leave room for the taskbar
    scroller.scrollTo({ top, behavior: smooth() });
  }
  function toTop() { scroller.scrollTo({ top: 0, behavior: smooth() }); }

  // the taskbar sits at the bottom of the desk and scrolls up with it, then sticks to the top of the website
  function placeTaskbar() {
    const h = TB.offsetHeight || 50;
    const base = innerHeight - 14 - h;
    const y = Math.max(14, base - scroller.scrollTop);
    TB.style.top = `${y}px`; TB.style.bottom = "auto";
    const nowSite = y <= 14.5 && scroller.scrollTop > 0;
    if (nowSite !== inSite) {
      inSite = nowSite;
      TB.classList.toggle("on-site", inSite);
      $("#navVeil").classList.toggle("on", inSite);
      $("#navVeil").style.right = `${scroller.offsetWidth - scroller.clientWidth}px`;   // keep the scrollbar clear
      const m = $("#tbMark");
      m.title = inSite ? "Back to the desktop" : "See the website";
      m.setAttribute("aria-label", m.title);
    }
    if (inSite) markActive(); else document.querySelectorAll(".tb-app.on").forEach(b => b.classList.remove("on"));
  }
  function markActive() {                                       // light up the taskbar item for the section you're reading
    const line = innerHeight * 0.4;
    let cur = null;
    SECTIONS.forEach(id => { const el = $("#site-" + id); if (el && el.getBoundingClientRect().top < line) cur = "site-" + id; });
    document.querySelectorAll(".tb-app").forEach(b => b.classList.toggle("on", SECTION_FOR[b.dataset.app] === cur));
  }
  let tbTick = false;
  scroller.addEventListener("scroll", () => {
    if (!tbTick) { tbTick = true; requestAnimationFrame(() => { tbTick = false; placeTaskbar(); stageFX(); if (!reduced) scrollFX(); }); }
  }, { passive: true });
  addEventListener("resize", placeTaskbar);
  // the taskbar floats outside the page; wheel over it still moves the page
  TB.addEventListener("wheel", e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    scroller.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1), left: 0 });
  }, { passive: false });
  // "see it in detail": from a window or the lanyard wall down to its part of the website
  document.addEventListener("click", e => {
    const m = e.target.closest("[data-more]");
    if (!m) return;
    e.preventDefault();
    if (!$("#idwall").hidden) closeIDWall();
    jumpTo(m.dataset.more);
  });

  function goToSite() {                                        // scroll exactly far enough for the taskbar to dock on top
    $("#tbMark").classList.add("used");                       // the first-visit tip has done its job
    requestAnimationFrame(() => scroller.scrollTo({ top: $("#site").offsetTop, behavior: smooth() }));
  }
  // "skip to main content": from the keyboard link at the top, or the sticky note
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-skip]")) return;
    e.preventDefault();
    enterDesktop();
    goToSite();
    setTimeout(() => { const h = $("#site-top"); h.tabIndex = -1; h.focus({ preventScroll: true }); }, reduced ? 0 : 700);
  });

  /* ---------------- activities & leadership: lanyards ---------------- */
  let swingRAF = null, swings = [];
  function openIDWall() {
    const wall = $("#idwall");
    const host = $("#lanyards");
    // fit every card on one row; on narrow screens the row scrolls sideways instead
    const n = C.activities.length, GAP = 44, CARD_W = 270, CARD_H = 400;
    let scale = Math.min(1, (innerWidth - 80 - (n - 1) * GAP) / (n * CARD_W));
    const scroll = scale < 0.6;
    if (scroll) scale = 0.8;                                     // stay readable on phones
    host.classList.toggle("scroll", scroll);
    host.style.setProperty("--card-scale", scale.toFixed(3));
    host.style.setProperty("--lan-w", `${Math.round(CARD_W * scale)}px`);
    host.style.gap = `${Math.round(GAP * scale)}px`;
    const room = innerHeight - 90 - CARD_H * scale - 60;            // space left for the straps
    const base = Math.max(60, Math.min(room, innerHeight * 0.36));
    const drops = [0.78, 1, 0.66, 0.9];

    host.innerHTML = C.activities.map((a, i) => {
      const strapPx = Math.round(base * drops[i % drops.length]);
      const print = (a.strap + "   ·   ").repeat(Math.ceil(strapPx / (a.strap.length * 8)) + 1);
      return `
      <div class="lanyard" style="--delay:${i * 0.14}s; --tone:${esc(a.tone)}; --strap:${strapPx}px">
        <div class="swing">
          <div class="strap"><span>${esc(print)}</span></div>
          <svg class="hook" viewBox="0 0 40 66" aria-hidden="true">
            <defs><linearGradient id="metal${i}" x1="0" x2="1"><stop offset="0" stop-color="#f4f4ee"/><stop offset=".45" stop-color="#a3a39d"/><stop offset=".7" stop-color="#e4e4de"/><stop offset="1" stop-color="#85857f"/></linearGradient></defs>
            <rect x="4" y="0" width="32" height="9" rx="2" fill="url(#metal${i})"/>
            <circle cx="20" cy="17" r="6.5" fill="none" stroke="url(#metal${i})" stroke-width="2.6"/>
            <rect x="15.5" y="22" width="9" height="11" rx="3" fill="url(#metal${i})"/>
            <path d="M20 33c-7 0-9 7-9 13s3 14 9 14 9-6 9-11" fill="none" stroke="url(#metal${i})" stroke-width="3" stroke-linecap="round"/>
            <path d="M29 49l-3-9" stroke="url(#metal${i})" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <div class="card-wrap" role="button" tabindex="0" aria-label="${esc(a.org)} ID card — flip for details">
            <div class="card">
              <div class="face front">
                <div class="slot"></div>
                <div class="card-head"><span class="card-org">${esc(a.org)}</span><span class="card-kind">${esc(a.kind)}</span></div>
                <div class="card-photo" data-id="${esc(a.idNo)}" ${C.photo ? `style="background-image:url(${esc(C.photo)})"` : ""}></div>
                <div class="card-name">${esc(C.name)}</div>
                <div class="card-role">${esc(a.role)}</div>
                <div class="card-foot"><div class="barcode"></div><div class="card-tenure">${esc(a.tenure)}<small>tap to flip ↻</small></div></div>
              </div>
              <div class="face back">
                <div class="slot"></div>
                <div class="back-body">
                  <p class="kicker">${esc(a.kind)} · ${esc(a.idNo)}</p>
                  <h3>${esc(a.role)}<br><em style="color:var(--slate)">${esc(a.org)}</em></h3>
                  <p>${esc(a.summary)}</p>
                  <ul>${a.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
                </div>
                <div class="card-foot"><span class="flip-hint">${esc(a.tenure)}</span><span class="flip-hint">↻ flip back</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>`; }).join("");
    wall.hidden = false;
    wall.classList.remove("out");

    // each card is a damped pendulum hanging from the top of its strap.
    // grab a card and swing it, or brush past it; it settles back on its own.
    const K = 0.005, DAMP = 0.028, MAX = 28;       // stiffness, damping, max tilt (deg)
    const clamp = (x, m) => Math.max(-m, Math.min(m, x));
    swings = [...host.querySelectorAll(".lanyard")].map((lan, i) => {
      const s = { el: lan.querySelector(".swing"), a: (i ? -1 : 1) * 2.5, v: 0, held: false };
      const card = lan.querySelector(".card-wrap");
      let pivot, offset, startX, startY, moved, lastA;
      const pointerAngle = e => -Math.atan2(e.clientX - pivot.x, e.clientY - pivot.y) * 180 / Math.PI;

      card.addEventListener("pointerdown", e => {
        if (e.button !== 0) return;
        const r = lan.getBoundingClientRect();
        pivot = { x: r.left + r.width / 2, y: r.top };
        offset = s.a - pointerAngle(e);
        startX = e.clientX; startY = e.clientY; moved = false; lastA = s.a;
        s.held = true; s.v = 0;
        card.setPointerCapture(e.pointerId);
        card.classList.add("grabbing");
        wake();
      });
      card.addEventListener("pointermove", e => {
        if (!s.held) {                               // brushing past: a very small nudge
          s.v = clamp(s.v - e.movementX * 0.0015, 0.35);
          wake();
          return;
        }
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 6) return;
        moved = true;
        s.a = clamp(pointerAngle(e) + offset, MAX);
      });
      const release = () => {
        if (!s.held) return;
        s.held = false;
        card.classList.remove("grabbing");
        if (!moved) { card.classList.toggle("flipped"); return; }
        s.v = clamp(s.v, 1.6);                       // let go with the swing it had
      };
      card.addEventListener("pointerup", release);
      card.addEventListener("pointercancel", release);
      card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.classList.toggle("flipped"); } });
      s.track = () => { if (s.held) { s.v = s.a - lastA; lastA = s.a; } };
      return s;
    });

    let last = 0;
    const step = t => {
      const dt = last ? Math.min((t - last) / 16.667, 3) : 1;  // frame-rate independent
      last = t;
      let busy = false;
      swings.forEach(s => {
        if (s.held) { s.track(); busy = true; }
        else {
          s.v += (-K * s.a - DAMP * s.v) * dt;
          s.a += s.v * dt;
          if (Math.abs(s.a) > 0.03 || Math.abs(s.v) > 0.003) busy = true;
          else { s.a = 0; s.v = 0; }
        }
        s.el.style.transform = `rotate(${s.a.toFixed(3)}deg)`;
        s.el.style.setProperty("--tilt", s.a.toFixed(2));          // moves the glossy sheen on the card
      });
      swingRAF = busy ? requestAnimationFrame(step) : null;
      if (!busy) last = 0;
    };
    function wake() { if (!swingRAF && !reduced) swingRAF = requestAnimationFrame(step); }
    cancelAnimationFrame(swingRAF); swingRAF = null;
    if (reduced) swings.forEach(s => { s.a = 0; s.el.style.transform = ""; });
    else setTimeout(wake, 600);                      // start settling as the cards land
    setTimeout(() => host.querySelector(".card-wrap")?.focus({ preventScroll: true }), 900);
  }
  function closeIDWall() {
    const wall = $("#idwall");
    wall.classList.add("out");
    setTimeout(() => { wall.hidden = true; cancelAnimationFrame(swingRAF); swingRAF = null; $("#lanyards").innerHTML = ""; }, 340);
  }
  $("#idClose").addEventListener("click", closeIDWall);
  $("#idwall").addEventListener("click", e => { if (e.target === $("#idwall") || e.target === $("#lanyards")) closeIDWall(); });
})();
