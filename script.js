/* ==========================================================
   script.js
   1. Project content        2. Panel building
   3. Cursor + proximity lighting
   4. Hash routing between home and detail pages
   ========================================================== */

/* ---- 1. Content. Swap these for your own projects. ---- */
const PROJECTS = [
  {
    id: "halden", name: "Halden", tag: "Identity and packaging for a rain-shell label",
    brand: "#2f4bff", ink: "#ffffff",
    art: { sky: ["#8fa4ff", "#1b2a8f"], ground: "#0d1340", shape: "#e9edff" },
    body: [
      "Halden makes waterproof shells for people who walk to work. The brief was to make a technical brand feel calm instead of loud.",
      "We drew the wordmark from the stitched seam on the brand's hood and kept everything else quiet: one blue, one weight, a lot of space. Packaging is a single folded sheet with no plastic.",
      "The launch site ships at 38 KB of CSS and loads in under a second on a train."
    ],
    facts: [["Year", "2026"], ["Role", "Identity, packaging, web"], ["Team", "3 designers, 1 developer"], ["Duration", "11 weeks"]]
  },
  {
    id: "ostra", name: "Ostra", tag: "Art direction for a ceramics collection",
    brand: "#e8e2d4", ink: "#111111",
    art: { sky: ["#f4efe4", "#b9ad94"], ground: "#4d4637", shape: "#1c1913" },
    body: [
      "Ostra fires small batches of tableware in a coastal studio. Each piece is slightly different, so the photography had to show that instead of hiding it.",
      "We shot every plate on the same grey card under one window, then let the catalogue run as a long horizontal strip so pieces can be compared side by side.",
      "Pre-orders for the first collection sold out in four days."
    ],
    facts: [["Year", "2026"], ["Role", "Art direction, photography"], ["Team", "2 designers, 1 photographer"], ["Duration", "6 weeks"]]
  },
  {
    id: "pilar", name: "Pilar", tag: "Wayfinding for a new public library",
    brand: "#f2b632", ink: "#1a1204",
    art: { sky: ["#ffe08a", "#c97b12"], ground: "#4a2a06", shape: "#fff3cf" },
    body: [
      "Pilar is a five-storey library with a double-height reading hall and almost no straight corridors. Visitors needed signs that worked from across the room.",
      "Each floor has one colour and one numeral, set at a size you can read from the escalator. The same system runs on the website, where the floor plan opens before the opening hours do.",
      "Staff report far fewer questions about where the toilets are."
    ],
    facts: [["Year", "2025"], ["Role", "Signage, wayfinding, web"], ["Team", "4 designers"], ["Duration", "5 months"]]
  },
  {
    id: "verro", name: "Verro", tag: "Product site for a refill-first cleaning brand",
    brand: "#5f7f4c", ink: "#f4f7ee",
    art: { sky: ["#b9d3a1", "#2f4a25"], ground: "#16240f", shape: "#eef5e3" },
    body: [
      "Verro sells concentrated cleaner in a returnable glass bottle. The site had to explain refills in one scroll and make reordering a two-tap job.",
      "We built the checkout around the bottle: you pick a size, a scent and how often you run out. Nothing else is on the page.",
      "Repeat orders now make up most of the brand's monthly revenue."
    ],
    facts: [["Year", "2026"], ["Role", "Product design, web"], ["Team", "2 designers, 2 developers"], ["Duration", "9 weeks"]]
  }
];

/* Placeholder "photos". To use real ones, replace the artSVG(...) calls
   below with: `<img src="images/${p.id}.jpg" alt="">` */
function artSVG(p, i) {
  const a = p.art, g = "g" + i;
  const cx = [62, 40, 56, 48][i % 4], r = [150, 120, 170, 135][i % 4];
  return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Placeholder image for ${p.name}">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a.sky[0]}"/><stop offset="1" stop-color="${a.sky[1]}"/></linearGradient></defs>
    <rect width="400" height="700" fill="url(#${g})"/>
    <circle cx="${cx * 4}" cy="${230 + i * 20}" r="${r}" fill="${a.shape}" opacity=".92"/>
    <path d="M0 520 C 90 470 160 560 260 505 S 380 470 400 500 V700 H0Z" fill="${a.ground}" opacity=".55"/>
    <path d="M0 585 C 110 540 200 620 300 570 S 380 555 400 575 V700 H0Z" fill="${a.ground}"/>
    <rect x="${150 + i * 14}" y="360" width="64" height="240" rx="32" fill="${a.ground}"/>
  </svg>`;
}

/* ---- 2. Build the panels (each one is a link, so it works as a button) ---- */
const strip = document.getElementById("strip");
PROJECTS.forEach((p, i) => {
  const a = document.createElement("a");
  a.className = "panel"; a.href = "#" + p.id; a.dataset.id = p.id;
  a.setAttribute("aria-label", p.name + ": " + p.tag);
  a.innerHTML =
    `<div class="layer art">${artSVG(p, i)}</div>` +
    `<div class="layer brand" style="background:${p.brand};color:${p.ink}"><span class="wordmark">${p.name}</span></div>` +
    `<div class="cap"><b>${p.name}</b><span>${p.tag}</span></div>`;
  strip.appendChild(a);
});
const panels = [...strip.children];

/* ---- 3. Cursor dot + proximity lighting ---- */
const dot = document.getElementById("dot");
const headerVideo = document.getElementById("headerVideo");
const coarse = matchMedia("(hover: none), (max-width: 700px)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let mx = innerWidth * 0.3, my = innerHeight * 0.5;   // target position
let cx = mx, cy = my;                                 // smoothed position
let lastMove = 0;          // 0 = pointer never moved, so the idle sweep plays at first
let inStrip = false;
let focusedPanel = null;
const lit = panels.map(() => 0);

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

function frame(t) {
  if (!home.hidden) {
    const idle = !lastMove || t - lastMove > 3000;
    if (idle && !reduced.matches) {          // slow automatic sweep when nobody is pointing
      const s = strip.getBoundingClientRect();
      mx = s.left + s.width * (0.5 + 0.42 * Math.sin(t / 2200));
      my = s.top + s.height / 2;
    }
    cx += (mx - cx) * 0.14; cy += (my - cy) * 0.14;
    dot.style.transform = `translate(${cx}px, ${cy}px)`;
    dot.classList.toggle("off", coarse.matches || !inStrip);

    panels.forEach((p, i) => {
      let target;
      if (coarse.matches) target = 1;
      else if (focusedPanel) target = p === focusedPanel ? 1 : 0.1;
      else {
        const r = p.getBoundingClientRect();
        const d = Math.abs(cx - (r.left + r.width / 2));
        target = Math.max(0, 1 - d / (r.width * 1.15));
        target = target * target * (3 - 2 * target);   // smoothstep
      }
      lit[i] += (target - lit[i]) * 0.18;
      p.style.setProperty("--lit", lit[i].toFixed(3));
    });
  }
  requestAnimationFrame(frame);
}

/* ---- 4. Routing: #halden etc. Plain hash names so links can be shared ---- */
const home = document.getElementById("home");
const detail = document.getElementById("detail");
const dHero = document.getElementById("dHero");
let current = "";
let clicked = null;

strip.addEventListener("click", e => { clicked = e.target.closest(".panel"); });

function fillDetail(p, i) {
  dHero.innerHTML = artSVG(p, i);
  document.getElementById("dTitle").textContent = p.name;
  document.getElementById("dTag").textContent = p.tag;
  document.getElementById("dBody").innerHTML = p.body.map(t => `<p>${t}</p>`).join("");
  document.getElementById("dFacts").innerHTML = p.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  const n = PROJECTS[(i + 1) % PROJECTS.length];
  document.getElementById("dNext").innerHTML =
    `<a href="#">&larr; All work</a><a href="#${n.id}"><small>Next project</small>${n.name} &rarr;</a>`;
  document.title = p.name + " | Tidewell Studio";
}

function apply(id) {
  const i = PROJECTS.findIndex(p => p.id === id);
  if (i >= 0) {
    fillDetail(PROJECTS[i], i);
    home.hidden = true; detail.hidden = false;
    if (headerVideo) headerVideo.pause();          // no need to decode video on a detail page
    window.scrollTo(0, 0);
    document.getElementById("back").focus({ preventScroll: true });
  } else {
    home.hidden = false; detail.hidden = true;
    if (headerVideo && !reduced.matches) headerVideo.play().catch(() => {});
    document.title = "Tidewell Studio";
  }
}

function route() {
  const id = location.hash.slice(1);
  if (id === current) return;
  const leaving = current, entering = id;
  current = id;
  const vt = document.startViewTransition && !reduced.matches;
  if (!vt) { apply(id); return; }

  // Name the visual on the way out and on the way in so the browser morphs one into the other.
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
route();
requestAnimationFrame(frame);
