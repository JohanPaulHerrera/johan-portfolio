const projects = [
    [
      "helio",
      "Hélio",
      "Cyanotype editor",
      "A print you can take home",
      "Changing exposure and scale can push a leaf off the page. The print stays visible while you work, and Reset restores the original composition.",
      "On a phone the side panel becomes three tabs below the print. The controls move, but the paper stays put.",
      "blue",
    ],
    [
      "sillage",
      "Sillage",
      "Ballet ticketing",
      "Find two seats together",
      "Comparing two performances shouldn’t cost you the seats you just picked. Each date remembers its selection, with the price beside the seat numbers.",
      "On a phone, the poster shrinks to make space for the seat map. Prices and performances are fictional. Sample tickets stay on this device.",
      "dance",
    ],
    [
      "pleat",
      "Pleat",
      "Origami lesson",
      "One fold at a time",
      "A single still can hide the direction of a fold. Each step uses the same paper model for its preview and replay, so the crease stays visible as the paper moves.",
      "Step 08 opens on the wing fold. The numbered strip lets you go back to the square or revisit a tricky step. Reduced motion keeps the diagrams still.",
      "bird",
    ],
    [
      "syzygy",
      "Syzygy",
      "Lunar observatory",
      "One month of moonlight",
      "A fixed dial makes it easier to compare two days. The desktop timeline shows a month at a glance. A seven-day window on mobile keeps each date easy to tap.",
      "January 2026 imagery and measurements come from NASA’s Scientific Visualization Studio. The animation blends four-hour samples. Select a date to see the northern hemisphere view at noon UTC.",
      "space",
    ],
    [
      "inkling",
      "Inkling",
      "Mini crossword",
      "Keep the clue close",
      "The grid and clue lists share one selection. Tap the same square twice to switch directions without losing your place.",
      "On a phone the active clue stays above a custom keyboard. Progress saves locally, and hints reveal only the letter you choose.",
      "pink",
    ],
  ],
  $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)],
  motion = matchMedia("(prefers-reduced-motion:reduce)"),
  gallery = $("#gallery"),
  home = $("#home"),
  studio = $("#studio"),
  dlg = $("dialog");
all("[data-icon]").forEach((el) => (el.innerHTML = ico(el.dataset.icon)));
gallery.insertAdjacentHTML(
  "afterbegin",
  projects
    .map(
      ([k, n, c, , , , photo], i) =>
        `<a class="project ${k}" style="--i:${i}" href="#${k}" aria-label="Open ${n}, ${c} concept"><figure><img src="${photo}.webp" alt=""></figure><span>${n}</span><small>${c}</small>${ico("arrow-up-right")}</a>`,
    )
    .join(""),
);
all(".views button").forEach(
  (b, i, arr) =>
    (b.onclick = () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      let swap = () => {
        gallery.classList.toggle("list", !!i);
        arr.forEach((x) => x.setAttribute("aria-pressed", b === x));
      };
      if (document.startViewTransition && !motion.matches) document.startViewTransition(swap);
      else swap();
    }),
);
const menu = $("nav button");
function expand(v) {
  menu.setAttribute("aria-expanded", v);
  menu.innerHTML = ico(v ? "x" : "menu");
  $("nav").classList.toggle("open", v);
}
menu.onclick = () => expand(!$(".open"));
document.addEventListener("click", (e) => {
  if (!e.composedPath().includes(menu) && $(".open")) expand(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $(".open")) {
    expand(false);
    menu.focus();
  }
});

const exercises = {
  helio: "Choose Cosmos, switch on Negative, then export your print.",
  sillage: "Pick a seat, switch performances and come back to see your selection.",
  pleat: "Replay the wings, then try step 01 to start with a square.",
  syzygy: "Compare January 3 and 18, then play through the remaining days.",
  inkling: "Select a square twice to switch from Across to Down.",
};

const homeCards = all(".project");
homeCards.forEach((a, i) => {
  const fig = a.querySelector("figure");
  fig.style.viewTransitionName = "cover-" + projects[i][0];
  let hint = document.createElement("span");
  hint.className = "preview-hint";
  hint.textContent = "Open concept";
  hint.setAttribute("aria-hidden", "true");
  fig.append(hint);
});
