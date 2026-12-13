/* ==========================================================
   content.js  -  THE ONLY FILE YOU NEED TO EDIT FOR YOUR TEXT

   This file holds your information as plain JavaScript data.
   - Text goes between "quotes".
   - Keep the commas between items, and the [ ] and { } brackets.
   - Add a project by copying one whole { ... }, block and
     pasting it below the last one. Remove one by deleting its block.
   ========================================================== */

/* ---- 1. Site-wide text (shown on the home page) ---- */
const SITE = {
  name: "2braid",                       // top-left logo and browser tab title
  headline: "A bit of information about braids across the globe",       // large text over the video
  intro: "I will highlight a few cultures and include my own artwork based on my interest in my own relationship with braids.",       // smaller text under the headline
  hint: "Drag your cursor across the panels, then click one to open it."  // small instruction, top right
};

/* ---- 2. Projects: one block per panel ----
   id        short lowercase word, no spaces. Becomes the page address (#my-project)
   name      shown on the panel and as the page title
   tag       one line of description under the name
   brand     background color of the panel before it lights up (any CSS color)
   ink       text color on that panel (use a light color on dark brands and vice versa)
   image     path to your photo, e.g. "images/my-project.jpg".
             Leave it as "" to show a colored placeholder instead.
   body      the paragraphs on the project page (add or remove lines)
   facts     small label/value pairs shown beside the text (add or remove pairs)
*/
const PROJECTS = [
  {
    id: "Africa",
    name: "Braids in Africa",
    tag: "smth about it being diverse but the beginnings of recorded history",
    brand: "#2f4bff",
    ink: "#ffffff",
    image: "",
    body: [
      "Cave painting",
      "cornrows",
      "how beginnings were here, europe adopted it turned into dutch braids, in latin america it is integrated within the styles there"
    ],
    facts: [
      ["Year", "2026"],
      ["Role", "Your role"],
      ["Team", "Who worked on it"],
      ["Duration", "How long it took"]
    ]
  },
  {
    id: "project-two",
    name: "Project Two",
    tag: "A short line about this project",
    brand: "#e8e2d4",
    ink: "#111111",
    image: "",
    body: [
      "First paragraph about the project.",
      "Second paragraph."
    ],
    facts: [
      ["Year", "2026"],
      ["Role", "Your role"]
    ]
  },
  {
    id: "project-three",
    name: "Project Three",
    tag: "A short line about this project",
    brand: "#f2b632",
    ink: "#1a1204",
    image: "",
    body: [
      "First paragraph about the project.",
      "Second paragraph."
    ],
    facts: [
      ["Year", "2025"],
      ["Role", "Your role"]
    ]
  },
  {
    id: "project-four",
    name: "Project Four",
    tag: "A short line about this project",
    brand: "#5f7f4c",
    ink: "#f4f7ee",
    image: "",
    body: [
      "First paragraph about the project.",
      "Second paragraph."
    ],
    facts: [
      ["Year", "2026"],
      ["Role", "Your role"]
    ]
  }
];
