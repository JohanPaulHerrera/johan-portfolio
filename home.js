const projects = [
    [
      "helio",
      "Hélio",
      "Cyanotype editor",
      "A print you can take home",
      "How much control does a first-time printmaker need? Three plants and four controls keep the paper in view as the image develops.",
      "On mobile, the settings move below the print. Try a negative, adjust the exposure and export the result as a PNG.",
      "blue",
    ],
    [
      "sillage",
      "Sillage",
      "Ballet ticketing",
      "Find two seats together",
      "I put the stage, seats and running total on one screen. Switching dates preserves a separate selection for each performance.",
      "On a phone, the poster shrinks to make space for the seat map. Prices and performances are fictional. Sample tickets stay on this device.",
      "dance",
    ],
    [
      "pleat",
      "Pleat",
      "Origami lesson",
      "One fold at a time",
      "A numbered strip lets you revisit a difficult fold without restarting the lesson. The opening view shows the wing fold, where the silhouette becomes recognizable.",
      "Start at step 01 to follow the full sequence. On a phone, the paper sits above the instructions so your hand stays clear of the diagram.",
      "bird",
    ],
    [
      "syzygy",
      "Syzygy",
      "Lunar observatory",
      "One month of moonlight",
      "The dial stays in place so you can compare the Moon from one day to the next. Drag the timeline for precise control or play the whole month.",
      "January 2026 imagery and measurements come from NASA’s Scientific Visualization Studio. Each frame shows the northern hemisphere view at noon UTC.",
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
  if (!menu.contains(e.target) && $(".open")) expand(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $(".open")) {
    expand(false);
    menu.focus();
  }
});
