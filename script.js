/* ==========================================================
   script.js  -  HOW THE PAGE BEHAVES

   JavaScript runs in the visitor's browser after the page loads. It can
   find elements (document.getElementById), change their styles, and
   react to events (clicks, mouse movement).

   You normally don't edit this file. All your text and photos are in
   index.html. This file only does two things:
   1. Lights up the panels near the cursor
   2. Switches between the home page and a project page
   ========================================================== */

/* ---------- Find the parts of the page we need ---------- */
const home = document.getElementById("home");
const strip = document.getElementById("strip");
const panels = [...strip.querySelectorAll(".panel")];      // every <a class="panel"> in index.html
const pages = [...document.querySelectorAll(".detail")];   // every project page in index.html
const dot = document.getElementById("dot");
const headerVideo = document.getElementById("headerVideo");
const SITE_NAME = document.title;                          // the <title> from index.html
const coarse = matchMedia("(hover: none), (max-width: 700px)");   // true on phones/touch
const reduced = matchMedia("(prefers-reduced-motion: reduce)");   // true if visitor wants less motion


/* ---------- 1. Cursor dot + lighting panels near the cursor ---------- */
let mx = innerWidth * 0.3, my = innerHeight * 0.5;   // where the mouse IS
let cx = mx, cy = my;                                 // where the dot is drawn (it eases toward the mouse)
let lastMove = 0;          // 0 until the mouse moves; while idle, the panels sweep automatically
let inStrip = false;       // is the mouse over the panels?
let focusedPanel = null;   // panel selected with the keyboard (Tab key)
const lit = panels.map(() => 0);   // current brightness (0 to 1) of each panel

// Events: functions that run when something happens.
addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  mx = e.clientX; my = e.clientY; lastMove = performance.now();
});
strip.addEventListener("pointerenter", () => { inStrip = true; });
strip.addEventListener("pointerleave", () => { inStrip = false; dot.classList.remove("big"); });
strip.addEventListener("pointerover", e => dot.classList.toggle("big", !!e.target.closest(".panel")));
panels.forEach(p => {
  p.addEventListener("focus", () => focusedPanel = p);
  p.addEventListener("blur", () => focusedPanel = null);
});

// frame() runs about 60 times a second (requestAnimationFrame) and updates the lighting.
function frame(t) {
  if (!home.hidden) {
    const idle = !lastMove || t - lastMove > 3000;
    if (idle && !reduced.matches) {            // nobody pointing: sweep a pretend cursor left and right
      const s = strip.getBoundingClientRect();
      mx = s.left + s.width * (0.5 + 0.42 * Math.sin(t / 2200));
      my = s.top + s.height / 2;
    }
    cx += (mx - cx) * 0.14; cy += (my - cy) * 0.14;       // ease: move 14% of the remaining distance each frame
    dot.style.transform = `translate(${cx}px, ${cy}px)`;
    dot.classList.toggle("off", coarse.matches || !inStrip);

    panels.forEach((p, i) => {
      let target;                                           // how lit this panel SHOULD be (0 to 1)
      if (coarse.matches) target = 1;                       // phones: always lit
      else if (focusedPanel) target = p === focusedPanel ? 1 : 0.1;
      else {
        const r = p.getBoundingClientRect();                // the panel's position on screen
        const d = Math.abs(cx - (r.left + r.width / 2));    // horizontal distance from cursor to panel center
        target = Math.max(0, 1 - d / (r.width * 1.15));     // closer = brighter
        target = target * target * (3 - 2 * target);        // smoothstep: eases the falloff
      }
      lit[i] += (target - lit[i]) * 0.18;                   // glide toward the target instead of jumping
      p.style.setProperty("--lit", lit[i].toFixed(3));      // hand the number to the CSS (see .art, .brand, .cap)
    });
  }
  requestAnimationFrame(frame);
}


/* ---------- 2. Switching between home and project pages ----------
   Everything is in one HTML file. The part of the address after # (the
   "hash", e.g. #africa) decides which view shows. Clicking a panel
   changes the hash, the browser fires "hashchange", and route() runs.
   Because it's just the address, the browser's Back button works and
   each project has its own shareable link. */
let current = "";

const panelFor = id => panels.find(p => p.getAttribute("href") === "#" + id);
const pageFor = id => pages.find(p => p.dataset.page === id);

// Show the project page whose data-page matches id, or the home page if none does
function apply(id) {
  const page = pageFor(id);
  home.hidden = !!page;
  pages.forEach(p => p.hidden = p !== page);
  if (page) {
    if (headerVideo) headerVideo.pause();                   // stop decoding video while it's hidden
    window.scrollTo(0, 0);
    page.querySelector(".back").focus({ preventScroll: true });
    document.title = page.querySelector(".d-title").textContent + " | " + SITE_NAME;
  } else {
    if (headerVideo && !reduced.matches) headerVideo.play().catch(() => {});
    document.title = SITE_NAME;
  }
}

// Runs whenever the address hash changes. If the browser supports it, the
// switch is wrapped in a "view transition" so the photo morphs smoothly.
function route() {
  const id = location.hash.slice(1);
  if (id === current) return;
  const leaving = current, entering = id;
  current = id;
  if (!document.startViewTransition || reduced.matches) { apply(id); return; }

  // Give the old picture and the new picture the same name ("hero") so the browser animates one into the other.
  const fromEl = leaving
    ? pageFor(leaving)?.querySelector(".d-hero")
    : panelFor(entering)?.querySelector(".art");
  if (fromEl) fromEl.style.viewTransitionName = "hero";
  const t = document.startViewTransition(() => {
    if (fromEl) fromEl.style.viewTransitionName = "";
    apply(id);
    const toEl = entering
      ? pageFor(entering)?.querySelector(".d-hero")
      : panelFor(leaving)?.querySelector(".art");
    if (toEl) toEl.style.viewTransitionName = "hero";
  });
  t.finished.finally(() => {
    pages.forEach(p => p.querySelector(".d-hero").style.viewTransitionName = "");
    panels.forEach(p => p.querySelector(".art").style.viewTransitionName = "");
  });
}
addEventListener("hashchange", route);

// Start everything
route();
requestAnimationFrame(frame);
