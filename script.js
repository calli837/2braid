/* ==========================================================
   script.js  -  HOW THE PAGE BEHAVES

   JavaScript runs in the visitor's browser after the page loads. It can
   find elements (document.getElementById), create new ones, change their
   text and styles, and react to events (clicks, mouse movement).

   You normally don't edit this file. It reads SITE and PROJECTS from
   content.js (loaded first) and does the rest.

   Sections:
   1. Fill in site-wide text        2. Build the panels
   3. Light panels near the cursor  4. Switch between home and project pages
   ========================================================== */


/* ---------- 1. Fill in site-wide text ----------
   Finds every element with a data-site="..." attribute in index.html and
   puts the matching text from SITE (content.js) inside it. */
document.querySelectorAll("[data-site]").forEach(el => {
  el.textContent = SITE[el.dataset.site] || "";
});
document.title = SITE.name;


/* ---------- 2. Build the panels ----------
   visual() returns the picture for a project: your photo if you set
   image: "..." in content.js, otherwise a colored placeholder drawn
   from the project's brand color. */
function visual(p, i) {
  if (p.image) return `<img src="${p.image}" alt="${p.name}">`;
  const g = "g" + i;
  const cx = [248, 160, 224, 192][i % 4], r = [150, 120, 170, 135][i % 4];
  return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder image for ${p.name}">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
    <rect width="400" height="700" fill="${p.brand}"/>
    <rect width="400" height="700" fill="url(#${g})"/>
    <circle cx="${cx}" cy="${230 + i * 20}" r="${r}" fill="#fff" opacity=".75"/>
    <path d="M0 585 C 110 540 200 620 300 570 S 380 555 400 575 V700 H0Z" fill="#000" opacity=".7"/>
    <rect x="${150 + i * 14}" y="360" width="64" height="240" rx="32" fill="#000" opacity=".7"/>
  </svg>`;
}

// For each project, create one <a> link (a link is what makes it clickable).
// href="#project-one" changes the address bar; section 4 reacts to that.
const strip = document.getElementById("strip");
PROJECTS.forEach((p, i) => {
  const a = document.createElement("a");
  a.className = "panel"; a.href = "#" + p.id; a.dataset.id = p.id;
  a.setAttribute("aria-label", p.name + ": " + p.tag);      // what screen readers announce
  a.innerHTML =
    `<div class="layer art">${visual(p, i)}</div>` +          // layer 1: photo
    `<div class="layer brand" style="background:${p.brand};color:${p.ink}"><span class="wordmark">${p.name}</span></div>` +  // layer 2: brand card
    `<div class="cap"><b>${p.name}</b><span>${p.tag}</span></div>`;  // layer 3: caption
  strip.appendChild(a);
});
const panels = [...strip.children];


/* ---------- 3. Cursor dot + lighting panels near the cursor ---------- */
const dot = document.getElementById("dot");
const headerVideo = document.getElementById("headerVideo");
const coarse = matchMedia("(hover: none), (max-width: 700px)");        // true on phones/touch
const reduced = matchMedia("(prefers-reduced-motion: reduce)");        // true if visitor wants less motion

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


/* ---------- 4. Switching between home and project pages ----------
   There is only one HTML file. The part of the address after # (the
   "hash", e.g. #project-one) decides which view shows. Clicking a panel
   changes the hash, the browser fires "hashchange", and route() runs.
   Because it's just the address, the browser's Back button works and
   each project has its own shareable link. */
const home = document.getElementById("home");
const detail = document.getElementById("detail");
const dHero = document.getElementById("dHero");
let current = "";
let clicked = null;

strip.addEventListener("click", e => { clicked = e.target.closest(".panel"); });

// Fill the project page with the chosen project's information
function fillDetail(p, i) {
  dHero.innerHTML = visual(p, i);
  document.getElementById("dTitle").textContent = p.name;
  document.getElementById("dTag").textContent = p.tag;
  document.getElementById("dBody").innerHTML = p.body.map(t => `<p>${t}</p>`).join("");
  document.getElementById("dFacts").innerHTML = p.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  const n = PROJECTS[(i + 1) % PROJECTS.length];            // the next project (wraps back to the first)
  document.getElementById("dNext").innerHTML =
    `<a href="#">&larr; All work</a><a href="#${n.id}"><small>Next project</small>${n.name} &rarr;</a>`;
  document.title = p.name + " | " + SITE.name;
}

// Show either the project page (if id matches a project) or the home page
function apply(id) {
  const i = PROJECTS.findIndex(p => p.id === id);
  if (i >= 0) {
    fillDetail(PROJECTS[i], i);
    home.hidden = true; detail.hidden = false;
    if (headerVideo) headerVideo.pause();                   // stop decoding video while it's hidden
    window.scrollTo(0, 0);
    document.getElementById("back").focus({ preventScroll: true });
  } else {
    home.hidden = false; detail.hidden = true;
    if (headerVideo && !reduced.matches) headerVideo.play().catch(() => {});
    document.title = SITE.name;
  }
}

// Runs whenever the address hash changes. If the browser supports it, the
// switch is wrapped in a "view transition" so the photo morphs smoothly.
function route() {
  const id = location.hash.slice(1);
  if (id === current) return;
  const leaving = current, entering = id;
  current = id;
  const vt = document.startViewTransition && !reduced.matches;
  if (!vt) { apply(id); return; }

  // Give the old picture and the new picture the same name ("hero") so the browser animates one into the other.
  const fromEl = entering
    ? (clicked && clicked.dataset.id === entering ? clicked : panels.find(p => p.dataset.id === entering))?.querySelector(".art")
    : dHero;
  if (fromEl) fromEl.style.viewTransitionName = "hero";
  const t = document.startViewTransition(() => {
    if (fromEl) fromEl.style.viewTransitionName = "";
    apply(id);
    const toEl = entering ? dHero : panels.find(p => p.dataset.id === leaving)?.querySelector(".art");
    if (toEl) toEl.style.viewTransitionName = "hero";
  });
  t.finished.finally(() => {
    dHero.style.viewTransitionName = "";
    panels.forEach(p => p.querySelector(".art").style.viewTransitionName = "");
  });
}
addEventListener("hashchange", route);

// Start everything
route();
requestAnimationFrame(frame);
