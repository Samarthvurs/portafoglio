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
  const greetings = [
    { t: "Hello", cls: "en" },
    { t: "ನಮಸ್ಕಾರ", cls: "kn" },
    { t: "नमस्ते", cls: "hi" },
    { t: "నమస్కారం", cls: "te" }
  ];
  const STEP = reduced ? 600 : 1000;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let entered = false;

  function showGreeting(i) {
    if (entered) return;
    if (i >= greetings.length) return signIn();
    const g = greetings[i];
    $("#bootWord").innerHTML = `<span class="${g.cls}">${g.t}</span>`;
    later(() => showGreeting(i + 1), STEP);
  }

  function signIn() {
    $("#bootWord").classList.add("gone");
    $("#blName").textContent = C.name;
    const init = $("#blInitial"), av = init.parentElement;
    if (C.photo) av.style.backgroundImage = `url(${C.photo})`; else init.textContent = C.initials;
    later(() => $("#bootLogin").classList.add("show"), 250);
    later(() => { const st = $("#blStatus"); st.textContent = `welcome, ${C.firstName.toLowerCase()}`; st.classList.add("done"); }, 1900);
    later(enterDesktop, 2500);
  }

  function enterDesktop() {
    if (entered) return;
    entered = true;
    timers.forEach(clearTimeout);
    buildDesktop();
    $("#desktop").hidden = false;
    $("#taskbar").hidden = false;
    requestAnimationFrame(() => $("#desktop").classList.add("in"));
    const boot = $("#boot");
    boot.classList.add("out");
    setTimeout(() => boot.remove(), 1100);
  }

  $("#boot").addEventListener("click", enterDesktop);
  document.addEventListener("keydown", e => {
    if (!entered && ["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); enterDesktop(); }
  });

  // wait for the Indic fonts so the first glyphs don't flash in a fallback face
  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  fontsReady.then(() => later(() => showGreeting(0), 200));

  /* ---------------- 3. desktop ---------------- */
  const ICONS = {
    projects: `<circle class="blot" cx="26" cy="28" r="20"/><path d="M5 14.5h13l4 5h21v20.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 22h38" stroke="currentColor" stroke-width="1.4"/>`,
    about: `<circle class="blot" cx="24" cy="26" r="20"/><rect x="10" y="5" width="28" height="38" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="24" cy="19" r="6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M14.5 37c1.8-6 5.4-8.5 9.5-8.5s7.7 2.5 9.5 8.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    articles: `<circle class="blot" cx="24" cy="26" r="20"/><path d="M15 9V5h26v32h-4" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="8" y="9" width="29" height="34" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M14 18h17M14 24h17M14 30h11" stroke="currentColor" stroke-width="1.4"/>`,
    contact: `<circle class="blot" cx="24" cy="26" r="20"/><rect x="5" y="12" width="38" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 13.5 24 27l18.5-13.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    activities: `<circle class="blot" cx="24" cy="28" r="20"/><path d="M19 15 23 2M29 15 25 2" stroke="currentColor" stroke-width="1.4"/><rect x="11" y="14" width="26" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="20" y="17.5" width="8" height="2" rx="1" fill="currentColor"/><circle cx="24" cy="28" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M17 39h14M19 42.5h10" stroke="currentColor" stroke-width="1.4"/>`
  };

  const APPS = {
    projects: { label: "projects", file: "projects/", title: "projects", w: 760, h: 560 },
    about: { label: "about me", file: "about_me.txt", title: "about me", w: 700, h: 540 },
    articles: { label: "articles", file: "articles/", title: "articles", w: 680, h: 500 },
    contact: { label: "contact", file: "contact.card", title: "contact", w: 600, h: 500 },
    activities: { label: "activities", file: "activities &\nleadership", special: true }
  };
  const DESK_ORDER = ["about", "projects", "articles", "activities", "contact"];
  const TASKBAR_ORDER = ["projects", "articles", "about", "contact"];

  let built = false;
  function buildDesktop() {
    if (built) return; built = true;
    $("#watermark").textContent = C.firstName;
    $("#deskOwner").textContent = `${C.firstName.toLowerCase()}'s desk`;
    $("#tbMark").textContent = C.initials;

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
      b.className = "tb-app"; b.dataset.app = id; b.textContent = APPS[id].label;
      b.addEventListener("click", () => taskbarClick(id));
      tb.appendChild(b);
    });
    $("#tbMark").addEventListener("click", showDesktop);

    // sticky note
    makeDraggable($("#note"), $("#note"), {});

    // click empty desktop clears icon selection
    $("#desktop").addEventListener("pointerdown", e => { if (!e.target.closest(".icon")) selectIcon(null); });
  }

  function layoutIcons() {
    const icons = [...document.querySelectorAll(".icon")];
    icons.forEach((el, i) => {
      if (el.dataset.moved && !isSmall()) return;
      if (isSmall()) {
        const cols = 3, cw = (innerWidth - 24) / cols;
        el.style.left = `${12 + (i % cols) * cw + (cw - 104) / 2}px`;
        el.style.top = `${70 + Math.floor(i / cols) * 120}px`;
      } else {
        el.style.left = "28px";
        el.style.top = `${64 + i * 112}px`;
      }
    });
  }
  function selectIcon(el) {
    document.querySelectorAll(".icon.sel").forEach(x => x.classList.remove("sel"));
    if (el) el.classList.add("sel");
  }

  /* generic pointer dragging (icons, sticky note, window bars) */
  function makeDraggable(target, handle, { onClick, onStart, canDrag = () => true, bounds }) {
    handle.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.target.closest(".win-ctrl")) return;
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
    const w = wins[id];
    if (!w) return openApp(id);
    if (w.min) return restore(id);
    if (focusedId === id) return minimize(id);
    focus(id);
  }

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
      <div class="win-body">${RENDER[id]()}</div>`;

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
    if (e.key !== "Escape") return;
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
    projects() {
      return `
        <p class="kicker">selected work · ${String(C.projects.length).padStart(2, "0")}</p>
        <h2 class="display">Things I've <em>made.</em></h2>
        ${C.projects.map((p, i) => `
          <div class="proj">
            <button class="proj-row" aria-expanded="false">
              <span class="proj-num">${String(i + 1).padStart(2, "0")}</span>
              <span><span class="proj-title">${esc(p.title)}</span><span class="proj-blurb">${esc(p.blurb)}</span></span>
              <span class="proj-year">${esc(p.year)}</span>
              <span class="proj-arrow">→</span>
            </button>
            <div class="proj-detail"><div>
              <p class="prose">${esc(p.detail)}</p>
              <div class="chips">${p.tags.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
              <div class="links">${p.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>
            </div></div>
          </div>`).join("")}`;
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
    }
  };

  function wireContent(id, el) {
    if (id === "projects") {
      el.querySelectorAll(".proj-row").forEach(row => row.addEventListener("click", () => {
        const p = row.parentElement, open = !p.classList.contains("open");
        p.classList.toggle("open", open);
        row.setAttribute("aria-expanded", open);
      }));
    }
  }

  /* ---------------- activities & leadership: lanyards ---------------- */
  let swingRAF = null, swings = [];
  function openIDWall() {
    const wall = $("#idwall");
    const host = $("#lanyards");
    host.innerHTML = C.activities.map((a, i) => `
      <div class="lanyard" style="--delay:${i * 0.18}s; --tone:${esc(a.tone)}; --strap:${isSmall() ? 22 : 26 + i * 5}vh">
        <div class="swing">
          <div class="strap"><span>${esc((a.strap + "  ·  ").repeat(4))}</span></div>
          <div class="clip"></div>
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
      </div>`).join("");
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
