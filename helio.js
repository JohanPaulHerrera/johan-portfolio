function helio() {
  const plants = ["Fern", "Seaweed", "Cosmos"],
    settings = [
      ["Exposure", 0, 100, 68, "%"],
      ["Rotation", -90, 90, 15, "°"],
      ["Scale", 60, 160, 110, "%"],
    ];
  setup(
    "helio",
    "Hélio",
    `<header class="between"><strong class="row"><i></i>Hélio</strong><span id="study"></span>${btn("Export PNG", "export", "ink", "arrow-up-right")}</header>
<div class="bench"><section class="desk center"><div class="print pop"><canvas width="1200" height="1600" aria-label="Cyanotype print preview"></canvas></div><div class="zoom row">${circle("minus", "zoom:-1", "Zoom out")}<output>75%</output>${circle("plus", "zoom:1", "Zoom in")}</div></section>
<aside><h1>Print settings</h1><div class="switcher">${["Plant", "Adjust", "Paper"].map((n, i) => `<button data-do="pane:${i}">${n}</button>`).join("")}</div><section class="plants panel"><h2>Specimen</h2><div class="row">${plants.map((n, i) => `<button data-do="plant:${i}" aria-label="${n}" style="background-position:${i * 50}% 50%"></button>`).join("")}</div></section>
<section class="panel">${settings.map(([n, min, max, v, u], i) => `<label><span class="between">${n}<output></output></span><input type="range" min="${min}" max="${max}" value="${v}" aria-label="${n}"></label>`).join("")}</section>
<section class="panel"><button class="negative between" data-do="negative">Negative<i></i></button><button class="row reset" data-do="reset">${ico("rotate-ccw")} Reset</button></section></aside></div>`,
  );
  let index = 0,
    negative = false,
    zoom = 75,
    img = new Image(),
    canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    sliders = all("input"),
    queued = false;
  let layer = document.createElement("canvas"),
    lc = layer.getContext("2d"),
    prior = -1;
  function specimen() {
    if (index === prior) return;
    prior = index;
    let w = img.width / 3;
    layer.width = Math.floor(w) - 4;
    layer.height = img.height;
    lc.drawImage(img, index * w + 2, 0, w - 4, img.height, 0, 0, layer.width, layer.height);
    lc.globalCompositeOperation = "destination-in";
    for (let axis of [0, 1]) {
      let mask = lc.createLinearGradient(0, 0, axis ? 0 : layer.width, axis ? layer.height : 0);
      for (let [pos, c] of [
        [0, "transparent"],
        [0.055, "black"],
        [0.945, "black"],
        [1, "transparent"],
      ])
        mask.addColorStop(pos, c);
      lc.fillStyle = mask;
      lc.fillRect(0, 0, layer.width, layer.height);
    }
  }
  function render() {
    queued = false;
    let [exposure, angle, scale] = sliders.map((s, i) => {
      s.previousElementSibling.querySelector("output").textContent = s.value + settings[i][4];
      s.style.setProperty("--fill", ((s.value - s.min) / (s.max - s.min)) * 100 + "%");
      return +s.value;
    });
    $(".negative").setAttribute("aria-pressed", negative);
    pressed(".plants button", index);
    $("#study").textContent = plants[index] + " study 0" + (index + 1);
    if (!img.naturalWidth) return;
    ctx.save();
    ctx.fillStyle = "#faf9f4";
    ctx.fillRect(0, 0, 1200, 1600);
    ctx.translate(600, 800);
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      let w = k % 2 ? 770 : 570,
        h = k % 2 ? 570 : 770;
      for (let j = 0; j <= 100; j++) {
        let x = w * (j / 50 - 1),
          y = -h + Math.sin(j * 73 + k) * 4 + Math.sin(j * 6.4) * 3;
        ctx.lineTo(x, y);
      }
      ctx.rotate(Math.PI / 2);
    }
    ctx.clip();
    ctx.filter = `brightness(${1.68 - exposure / 100}) contrast(${0.6 + exposure / 170}) ${negative ? "invert(1) hue-rotate(180deg)" : ""}`;
    specimen();
    ctx.fillStyle = "#022286";
    ctx.fillRect(-600, -800, 1200, 1600);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(scale / 100, scale / 100);
    ctx.drawImage(layer, -575, -780, 1150, 1560);
    ctx.restore();
  }
  function change() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  }
  sliders.forEach((s) => (s.oninput = change));
  actions = {
    pane(v) {
      pressed(".switcher button", +v);
      all(".panel").forEach((p, i) => p.classList.toggle("current", i === +v));
    },
    plant(v) {
      index = +v;
      render();
      animate(canvas, [{ opacity: 0.3 }, { opacity: 1 }], 540);
    },
    negative() {
      negative = !negative;
      render();
    },
    zoom(v) {
      zoom = Math.min(150, Math.max(50, zoom + 25 * v));
      $(".print").style.transform = "scale(" + zoom / 75 + ")";
      $(".zoom output").textContent = zoom + "%";
      all(".zoom button").forEach((b, i) => (b.disabled = zoom === (i ? 150 : 50)));
    },
    reset() {
      sliders.forEach((s, i) => (s.value = settings[i][3]));
      index = 0;
      negative = false;
      zoom = 75;
      actions.zoom(0);
      render();
      toast("Original settings restored");
    },
    export() {
      if (!img.naturalWidth) return toast("Preparing artwork…");
      render();
      let a = document.createElement("a");
      a.download = "Helio-" + plants[index] + ".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      toast("PNG ready · 1200 × 1600");
    },
  };
  actions.pane(1);
  render();
  img.onload = render;
  img.src = asset("flora.webp");
  all(".plants button").forEach((b) => (b.style.backgroundImage = "url(" + img.src + ")"));
}
