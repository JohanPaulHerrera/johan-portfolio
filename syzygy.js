function syzygy() {
  let day = 6;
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
<section class="observe"><div class="reading"><span></span><h1></h1><div class="light row"><i></i><span></span></div></div>
<div class="scope pop"><svg viewBox="0 0 500 500" aria-hidden="true"><circle cx="250" cy="250" r="232" stroke-width=".55" fill="none"/>${Array.from({ length: 180 }, (_, i) => `<path d="M250 ${i % 45 ? 18 : 7} V${i % 45 ? (i % 5 ? 24 : 28) : 32}" transform="rotate(${i * 2} 250 250)" stroke-width="${i % 45 ? 0.7 : 1.4}"/>`).join("")}<path d="M70 76h12m-6 -6v12 M418 76h12m-6 -6v12 M70 424h12m-6 -6v12 M418 424h12m-6 -6v12"/></svg><div class="moon"><canvas width="730" height="730" aria-hidden="true"></canvas></div></div>
<div class="km">Distance <span></span></div></section>
<section class="timeline"><div class="track"><div class="strip">${lunar.map((d, i) => `<button data-do="day:${i}" aria-label="January ${i + 1}"><i class="moon" style="background-position:${pos(i)}"></i><small>${stamp(i)}</small></button>`).join("")}</div><div class="needle"></div></div><input aria-label="Day in January" type="range" min="0" max="30" value="6"></section>
<footer class="between"><div class="row">${circle("skip-back", "skip:-1", "Previous day")}<button class="row playback" data-do="play"></button>${circle("skip-forward", "skip:1", "Next day")}</div><span class="clock">12:00 UTC</span></footer>`,
  );
  main.style.setProperty("--moon", "url(" + asset("phases.webp") + ")");
  $(".sky").style.boxShadow = Array.from(
    { length: 510 },
    () =>
      `${Math.random() * 98}vw ${Math.random() * 98}vh ${Math.random()}px rgba(255,255,255,${Math.random() * 0.7})`,
  ).join(",");
  const track = $(".track"),
    strip = $(".strip"),
    needle = $(".needle"),
    buttons = all(".track button"),
    slider = $(".timeline input"),
    playBtn = $(".playback");
  const moon = $(".scope .moon"),
    canvas = $("canvas", moon),
    ctx = canvas.getContext("2d");
  const heading = $("h1"),
    calendar = $(".reading>span"),
    illumination = $(".light span"),
    distance = $(".km span"),
    clock = $(".clock");
  const compact = matchMedia("(max-width:740px)"),
    kmFormat = new Intl.NumberFormat("en-US");
  const clamp = (v, max = 30) => Math.max(0, Math.min(max, v)),
    windowStart = (v) => (compact.matches ? clamp(v - 3, 24) : 0);
  let position = motion.matches ? 6 : 2,
    target = position,
    offset = windowStart(position),
    displayed = -1,
    sampled = -1;
  let raf = 0,
    mode = "idle",
    dragState = null,
    initial = !motion.matches,
    width = track.clientWidth;

  // Each strip has five days of four-hour samples. Noon uses the original high-resolution daily atlas.
  const daily = new Image(),
    pages = new Map();
  function preload(page) {
    if (page < 0 || page > 5 || pages.has(page) || motion.matches) return;
    const image = new Image();
    image.decoding = "async";
    pages.set(page, image);
    image.src = asset("orbit-" + page + ".webp");
    image
      .decode()
      .then(() => {
        if (pages.get(page) === image) image.ready = true;
      })
      .catch(() => {});
  }
  let cacheKey = "";
  function prepare(value, dir = 1) {
    const group = clamp(Math.floor(value / 5), 5);
    const key = group + ":" + dir;
    if (cacheKey === key) return;
    cacheKey = key;
    for (const i of pages.keys()) if (Math.abs(i - group) > 1) pages.delete(i);
    preload(group);
    preload(group + dir);
  }
  function render(value) {
    if (!daily.ready) return;
    const d = Math.floor(value),
      sub = (value - d) * 6;
    const page = pages.get(Math.floor(d / 5));
    const dense = page?.ready && !motion.matches;
    const start = dense ? Math.floor(sub) : 0,
      end = dense ? start + 1 : 6;
    function draw(frame, opacity) {
      const noon = frame === 0 || frame === 6;
      const image = noon ? daily : page,
        cols = noon ? 6 : 5,
        edge = image.naturalWidth / cols;
      const tile = noon ? d + frame / 6 : (d % 5) * 5 + frame - 1;
      ctx.globalAlpha = opacity;
      ctx.drawImage(
        image,
        edge * (tile % cols),
        edge * Math.floor(tile / cols),
        edge,
        edge,
        0,
        0,
        canvas.width,
        canvas.height,
      );
    }
    draw(start, 1);
    if (sub > start && d < 30) draw(end, (sub - start) / (end - start));
    ctx.globalAlpha = 1;
  }
  function paint(v, left = windowStart(v)) {
    position = clamp(v);
    offset = left;
    const sample = Math.round(position * 6);
    const nextDay = Math.floor((sample + 3) / 6);
    if (sample !== sampled) {
      sampled = sample;
      let [percent, km] = orbitReadings[sample];
      clock.textContent = String((12 + sample * 4) % 24).padStart(2, "0") + ":00 UTC";
      illumination.textContent = Math.round(percent) + "% illuminated";
      distance.textContent = kmFormat.format(km) + " km";
    }
    if (nextDay !== displayed) {
      day = displayed = nextDay;
      calendar.textContent = stamp(day) + " 2026";
      const label = phase(day);
      if (heading.textContent !== label) {
        const prior = heading.textContent;
        heading.getAnimations().forEach((a) => a.cancel());
        heading.textContent = label;
        if (prior && mode !== "seek" && !dragState)
          animate(
            heading,
            [
              { opacity: 0.64, transform: "translateY(4px)" },
              { opacity: 1, transform: "none" },
            ],
            240,
          );
      }
      buttons.forEach((b, j) => b.setAttribute("aria-pressed", j === day));
      slider.value = day;
      slider.setAttribute("aria-valuetext", stamp(day) + " " + label);
      if (!daily.ready) moon.style.backgroundPosition = pos(day);
    }
    const count = compact.matches ? 7 : 31;
    strip.style.transform = "translate3d(" + (-offset / count) * 100 + "%,0,0)";
    needle.style.transform = "translate3d(" + ((position - offset + 0.5) / count) * width + "px,0,0)";
    render(position);
  }
  function updatePlay(active) {
    playBtn.innerHTML =
      ico(active ? "pause" : "play") + "<span>" + (active ? "Pause" : "Play month") + "</span>";
    playBtn.setAttribute("aria-label", active ? "Pause" : "Play month");
  }
  function stop() {
    initial = false;
    cancelAnimationFrame(raf);
    raf = 0;
    if (mode === "play") updatePlay(false);
    mode = "idle";
    target = position;
  }
  function travel(to, opening = false) {
    stop();
    target = to;
    const from = position,
      origin = offset,
      span = to - from;
    if (motion.matches || (Math.abs(span) < 0.001 && Math.abs(origin - windowStart(to)) < 0.001)) {
      paint(to);
      return;
    }
    mode = opening ? "intro" : "seek";
    const duration = opening ? 2380 : Math.min(1150, 280 + Math.sqrt(Math.abs(span)) * 155);
    const wrap = Math.abs(span) > 29.5 && !opening;
    prepare(to, span >= 0 ? 1 : -1);
    let t0;
    function advance(now) {
      t0 ??= now;
      const p = clamp((now - t0) / duration, 1),
        progress = p * p * (3 - 2 * p);
      if (p >= 1) {
        mode = "idle";
        raf = 0;
        paint(to);
        return;
      }
      if (wrap) {
        // Crossing the month boundary is a short dissolve, not a reverse trip through January.
        paint(p < 0.5 ? from : to);
        if (daily.ready) {
          render(from);
          const edge = daily.naturalWidth / 6;
          ctx.globalAlpha = progress;
          ctx.drawImage(
            daily,
            (to % 6) * edge,
            Math.floor(to / 6) * edge,
            edge,
            edge,
            0,
            0,
            canvas.width,
            canvas.height,
          );
          ctx.globalAlpha = 1;
        }
      } else {
        const value = from + span * progress;
        paint(value, opening ? windowStart(value) : origin + (windowStart(to) - origin) * progress);
      }
      raf = requestAnimationFrame(advance);
    }
    raf = requestAnimationFrame(advance);
  }
  function play() {
    if (mode === "play") {
      stop();
      return;
    }
    const begin = mode === "seek" ? target : position;
    stop();
    const from = begin >= 30 ? 0 : begin;
    mode = "play";
    updatePlay(true);
    prepare(from);
    paint(from);
    let elapsed = 0,
      last;
    function tick(now) {
      if (!document.hidden && last !== undefined) elapsed += Math.min(now - last, 100);
      last = now;
      const next = from + elapsed / 780;
      if (next >= 30) {
        paint(30);
        stop();
        return;
      }
      prepare(next);
      if (motion.matches) {
        if (Math.floor(next) !== position) paint(Math.floor(next));
      } else paint(next);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }
  actions = {
    day(v) {
      travel(+v);
      dlg.close();
    },
    skip(v) {
      const current = mode === "seek" ? target : day;
      actions.day((current + Number(v) + 31) % 31);
    },
    play,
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
        '<p>Watch the light move across the Moon in January 2026. Drag the timeline, step through the days or play from the selected date.</p><p>NASA imagery and readings are sampled every four hours, starting at noon UTC on January 1. The animation blends adjacent images. Selecting a date shows noon. Distances are measured from Earth’s center.</p><a href="https://svs.gsfc.nasa.gov/5587/" target="_blank" rel="noopener">NASA SVS · Ernie Wright ↗</a>',
      );
    },
  };
  slider.oninput = (e) => actions.day(e.target.value);
  function scrub(event) {
    const { bounds, left, startX, origin } = dragState;
    const v = clamp(
      left + ((event.clientX - bounds.left) / bounds.width) * (compact.matches ? 7 : 31) - 0.5,
    );
    if (Math.abs(startX - event.clientX) > 3) dragState.moved = true;
    dragState.to = Math.round(v);
    if (!dragState.moved) return;
    prepare(v, v >= origin ? 1 : -1);
    paint(motion.matches ? dragState.to : v, left);
  }
  // The range is the keyboard control. Avoid a synthesized tap selecting a different
  // date after the mobile strip has already moved under the original touch.
  buttons.forEach((b) => (b.tabIndex = -1));
  track.addEventListener(
    "click",
    (event) => {
      if (event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );
  track.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (e.pointerType === "mouse") e.preventDefault();
    stop();
    dragState = {
      bounds: track.getBoundingClientRect(),
      left: offset,
      startX: e.clientX,
      origin: position,
    };
    track.setPointerCapture(e.pointerId);
    scrub(e);
  };
  track.onpointermove = (e) => {
    if (dragState && track.hasPointerCapture(e.pointerId)) scrub(e);
  };
  track.onlostpointercapture = () => {
    if (!dragState) return;
    const to = dragState.to;
    dragState = null;
    travel(to);
  };
  track.onpointercancel = () => {
    dragState = null;
    travel(day);
  };
  document.addEventListener("keydown", (e) => {
    if (dlg.open || e.target.tagName === "INPUT") return;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      actions.skip(e.key === "ArrowLeft" ? -1 : 1);
    }
    if (e.code === "Space" && e.target === document.body) {
      e.preventDefault();
      play();
    }
  });
  motion.addEventListener("change", () => {
    const to = mode === "seek" || mode === "intro" ? target : day;
    stop();
    paint(to);
    cacheKey = "";
  });
  new ResizeObserver(() => {
    width = track.clientWidth;
    paint(position);
  }).observe(track);
  updatePlay(false);
  paint(position);
  daily.decoding = "async";
  daily.src = asset("phases.webp");
  prepare(position);
  daily
    .decode()
    .then(() => {
      daily.ready = true;
      render(position);
      moon.classList.add("loaded");
      if (initial) travel(6, true);
    })
    .catch(() => {
      if (initial) travel(6, true);
    });
}
