let pos = 0,
  prevKey = "",
  active,
  frame,
  device = "d";
const viewport = $(".viewport");
function fit() {
  if (!frame) return;
  const w = viewport.clientWidth,
    h = viewport.clientHeight;
  let phone = device === "m",
    narrow = w < 730;
  let width = phone ? (narrow ? w : 390) : Math.max(w, 1240),
    height = phone ? (narrow ? h : 844) : Math.max(h, Math.min(850, width * 0.61));
  let scale = Math.min(w / width, h / height);
  if (phone && !narrow) scale *= 0.95;
  if (!phone && w >= 730) {
    width = w;
    height = h;
    scale = 1;
  }
  Object.assign(frame.style, {
    width: width + "px",
    height: height + "px",
    transform: "translate(-50%,-50%) scale(" + scale + ")",
  });
  viewport.classList.toggle("framed", phone && !narrow);
  all("[data-device]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.device === device));
}
let narrowScreen = matchMedia("(max-width:730px)");
narrowScreen.addEventListener("change", (e) => {
  device = e.matches ? "m" : "d";
  fit();
});
window.addEventListener("resize", fit);
all("[data-device]").forEach(
  (b) =>
    (b.onclick = () => {
      device = b.dataset.device;
      fit();
    }),
);
function route() {
  let hash = location.hash.slice(1),
    i = projects.findIndex((p) => p[0] === hash);
  dlg.close();
  if (i === -1) {
    let returning = !studio.hidden;
    viewport.replaceChildren();
    frame = null;
    home.hidden = false;
    studio.hidden = true;
    document.title = "Johan Herrera · UI/UX Designer";
    if (returning) {
      window.scrollTo({ top: pos, behavior: "instant" });
      if (prevKey) $("#gallery ." + prevKey).focus({ preventScroll: true });
    } else if (hash === "top") window.scrollTo(0, 0);
    else if (["work", "about"].includes(hash)) $("#" + hash).scrollIntoView();
    return;
  }
  if (studio.hidden) {
    pos = scrollY;
    device = innerWidth <= 730 ? "m" : "d";
  }
  home.hidden = true;
  studio.hidden = false;
  active = projects[i];
  prevKey = hash;
  document.title = active[1] + " · Johan Herrera";
  $(".studiohead h2").textContent = active[1];
  $(".next").href = "#" + projects[(i + 1) % 5][0];
  $(".next").setAttribute("aria-label", "Next project, " + projects[(i + 1) % 5][1]);
  $(".next").title = projects[(i + 1) % 5][1];
  frame = document.createElement("iframe");
  frame.title = active[1] + " interactive concept";
  frame.src = "demo.html?project=" + hash;
  viewport.replaceChildren(frame);
  fit();
  frame.onload = () => {
    frame.contentDocument?.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !frame.contentDocument.querySelector("dialog[open]"))
        location.hash = "work";
    });
  };
  $(".studiohead h2").focus({ preventScroll: true });
  if (!motion.matches)
    viewport.animate(
      [
        { clipPath: "inset(6% 5% 18% round 32px)", opacity: 0.45 },
        { clipPath: "inset(0% 0% 0% round 0px)", opacity: 1 },
      ],
      { duration: 540, easing: "cubic-bezier(.16,.86,.19,1)" },
    );
}
dlg.addEventListener("click", (e) => {
  if (e.target === dlg) {
    let r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dlg.close();
  }
});
$(".notes").onclick = () => {
  let [k, n, c, t, a, b] = active;
  dlg.innerHTML = `<header class="between"><span class="mono">${c} / Concept</span><button aria-label="Close" class="round">${ico("x")}</button></header><h2 id="summary">${t}</h2><p>${a}</p><p>${b}</p><section class="exercise"><h3>Try it</h3><p>${exercises[k]}</p></section><button class="btn ink">Back to ${n} ${ico("arrow-right")}</button>`;
  all("dialog button").forEach((b) => (b.onclick = () => dlg.close()));
  dlg.showModal();
};
window.addEventListener("hashchange", route);
if (location.hash) route();

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !studio.hidden && !dlg.open) location.hash = "work";
});
