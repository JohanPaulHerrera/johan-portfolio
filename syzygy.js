function syzygy() {
  let day = 6,
    play = null;
  let stamp = (i) => String(i + 1).padStart(2, "0") + " JAN",
    phase = (i) =>
      i === 2
        ? "Full Moon"
        : i === 9
          ? "Last Quarter"
          : i === 17
            ? "New Moon"
            : i === 25
              ? "First Quarter"
              : i < 2 || i > 25
                ? "Waxing Gibbous"
                : i < 9
                  ? "Waning Gibbous"
                  : i < 17
                    ? "Waning Crescent"
                    : "Waxing Crescent",
    pos = (i) => `${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%`;
  setup(
    "syzygy",
    "Syzygy",
    `<div class="sky" aria-hidden="true"></div>
<header class="between"><strong class="row"><i></i>SYZYGY</strong><div class="row"><button class="row" data-do="dates">January 2026 ${ico("chevron-down")}</button>${circle("info", "info", "About this observation")}</div></header>
<section class="observe"><div class="reading"><span></span><h1></h1><div class="light row"></div></div>
<div class="scope pop"><svg viewBox="0 0 500 500" aria-hidden="true"><circle cx="250" cy="250" r="232" stroke-width=".55" fill="none"/>${Array.from({ length: 180 }, (_, i) => `<path d="M250 ${i % 45 ? 18 : 7} V${i % 45 ? (i % 5 ? 24 : 28) : 32}" transform="rotate(${i * 2} 250 250)" stroke-width="${i % 45 ? 0.7 : 1.4}"/>`).join("")}<path d="M70 76h12m-6 -6v12 M418 76h12m-6 -6v12 M70 424h12m-6 -6v12 M418 424h12m-6 -6v12"/></svg><div class="moon"></div></div>
<div class="km">Distance <span></span></div></section>
<section class="timeline"><div class="track">${lunar.map((d, i) => `<button data-do="day:${i}" aria-label="January ${i + 1}"><i class="moon" style="background-position:${pos(i)}"></i><small>${stamp(i)}</small></button>`).join("")}<div class="needle"></div></div><input aria-label="Day in January" type="range" min="0" max="30" value="6"></section>
<footer class="between"><div class="row">${circle("skip-back", "skip:-1", "Previous day")}<button class="row playback" data-do="play"></button>${circle("skip-forward", "skip:1", "Next day")}</div><span>12:00 UTC</span></footer>`,
  );
  main.style.setProperty("--moon", "url(" + asset("phases.webp") + ")");
  $(".sky").style.boxShadow = Array.from(
    { length: 510 },
    () =>
      `${Math.random() * 98}vw ${Math.random() * 98}vh ${Math.random()}px rgba(255,255,255,${Math.random() * 0.7})`,
  ).join(",");
  function paint(i) {
    day = (i + 31) % 31;
    let [percent, , , km] = lunar[day];
    $(".scope .moon").style.backgroundPosition = pos(day);
    $(".reading span").textContent = stamp(day) + " 2026";
    let h = $("h1"),
      n = phase(day);
    if (h.textContent !== n) {
      h.textContent = n;
      animate(
        h,
        [
          { opacity: 0.4, transform: "translateY(7px)" },
          { opacity: 1, transform: "none" },
        ],
        320,
      );
    }
    $(".light").innerHTML = "<i></i>" + Math.round(percent) + "% illuminated";
    $(".km span").textContent = km.toLocaleString("en-US") + " km";
    let start = innerWidth <= 740 ? (dragState?.dates[0] ?? Math.min(24, Math.max(0, day - 3))) : 0,
      count = innerWidth <= 740 ? 7 : 31;
    all(".track button").forEach((b, j) => {
      b.hidden = j < start || j >= start + count;
      b.setAttribute("aria-pressed", day === j);
    });
    $(".needle").style.left = ((day - start + 0.5) / count) * 100 + "%";
    $("input").value = day;
    $("input").setAttribute("aria-valuetext", stamp(day) + " " + n);
  }
  function stop() {
    clearInterval(play);
    play = null;
    $(".playback").innerHTML = ico("play") + "<span>Play month</span>";
    $(".playback").setAttribute("aria-label", "Play month");
  }
  actions = {
    day(v) {
      stop();
      paint(+v);
      dlg.close();
    },
    skip(v) {
      actions.day(day + +v);
    },
    play() {
      if (play) return stop();
      if (day === 30) paint(0);
      $(".playback").innerHTML = ico("pause") + "<span>Pause</span>";
      $(".playback").setAttribute("aria-label", "Pause");
      play = setInterval(() => {
        paint(day + 1);
        if (day === 30) stop();
      }, 650);
    },
    dates() {
      stop();
      sheet(
        "January 2026",
        `<div class="month">${lunar.map((d, i) => `<button data-do="day:${i}" aria-pressed="${i === day}">${i + 1}</button>`).join("")}</div>`,
      );
    },
    info() {
      stop();
      sheet(
        "Syzygy",
        '<p>A month of lunar observations, sampled at noon UTC from the northern hemisphere perspective. Drag across the moons, use the arrows or play all 31 days.</p><p>Phase names describe each day’s closest major phase or the interval between phases. Distances are measured from Earth’s center.</p><a href="https://svs.gsfc.nasa.gov/5587/" target="_blank" rel="noopener">NASA SVS · Ernie Wright ↗</a>',
      );
    },
  };
  $("input").oninput = (e) => actions.day(e.target.value);

  const track = $(".track");
  let dragState = null;
  function scrub(e) {
    const { bounds, dates } = dragState;
    let col = Math.max(
      0,
      Math.min(dates.length - 1, Math.floor(((e.clientX - bounds.x) / bounds.width) * dates.length)),
    );
    if (dates[col] !== day) paint(dates[col]);
  }
  track.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    stop();
    dragState = {
      bounds: track.getBoundingClientRect(),
      dates: all(".track button:not([hidden])").map((b) => Number(b.dataset.do.split(":")[1])),
    };
    track.setPointerCapture(e.pointerId);
    scrub(e);
  };
  track.onpointermove = (e) => {
    if (dragState && track.hasPointerCapture(e.pointerId)) scrub(e);
  };
  track.onlostpointercapture = () => {
    dragState = null;
    paint(day);
  };
  window.addEventListener("resize", () => paint(day));
  document.addEventListener("keydown", (e) => {
    if (!dlg.open && e.target.tagName !== "INPUT" && ["ArrowLeft", "ArrowRight"].includes(e.key))
      actions.skip(e.key === "ArrowLeft" ? -1 : 1);
  });
  stop();
  paint(day);
}
