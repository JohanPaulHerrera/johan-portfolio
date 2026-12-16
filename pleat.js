function pleat() {
  let index = 7;
  let steps = [
    [
      "Crease the square",
      "Start color side up. Fold and unfold both diagonals. Flip the paper and crease across each middle.",
    ],
    [
      "Collapse the base",
      "Bring the left and right corners down to meet the bottom one. Flatten into a square with the open tips down.",
    ],
    [
      "Mark the folds",
      "Fold both lower edges of the top flap to the center. Crease the top triangle down, then unfold all three folds.",
    ],
    [
      "Lift the flap",
      "Lift the front bottom corner up. Tuck the sides inward along the creases and flatten. Repeat on the back.",
    ],
    [
      "Narrow the kite",
      "Fold the lower edges toward the center, leaving a narrow gap. Repeat on the back.",
    ],
    [
      "Neck and tail",
      "Turn one flap like a page on each side. Fold both lower tips up. Turn the flaps back and angle the tips outward.",
    ],
    [
      "Shape the beak",
      "Open the tip of the neck and fold the point down inside. Pinch the new crease closed.",
    ],
    ["Lower the wings", "Fold each wing down along the body."],
    ["Open the body", "Gently pull the wings apart to round out the center. Your crane is complete."],
  ];
  // The large view and the nine previews share a paper model, material and camera.
  function drawing(i) {
    return (
      '<canvas width="320" height="224" aria-label="' +
      steps[i][0] +
      ' — paper fold" role="img"></canvas>'
    );
  }
  const artGrain = document.createElement("canvas");
  artGrain.width = artGrain.height = 384;
  {
    let seed = 57;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const g = artGrain.getContext("2d"),
      noise = g.createImageData(384, 384);
    for (let p = 0; p < noise.data.length; p += 4) {
      let n = rand() * 2 - 1;
      noise.data[p] = noise.data[p + 1] = noise.data[p + 2] = n > 0 ? 255 : 0;
      noise.data[p + 3] = Math.abs(n) * (n > 0 ? 50 : 13);
    }
    g.putImageData(noise, 0, 0);
    for (let i = 0; i < 15300; i++) {
      let x = rand() * 384,
        y = rand() * 384,
        angle = rand() * 6.28,
        len = 2 + rand() * 10;
      g.strokeStyle = i % 3 ? "rgba(255,255,255,.13)" : "rgba(32,40,46,.035)";
      g.lineWidth = 0.3 + rand() * 1.3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
      g.stroke();
    }
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const smooth = (t) => {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  };
  // Orthographic projection of a rigid sheet rotating about an inclined crease.
  // Each panel retains its depth slope when lifted and shares its hinge vertices.
  function hinge(a, b, degrees, slope = 0, pitch = 0) {
    let x = b[0] - a[0],
      y = b[1] - a[1],
      len = Math.hypot(x, y),
      u = x / len,
      v = y / len;
    let r = Math.hypot(1, slope),
      rad = (degrees * Math.PI) / 180,
      C = Math.cos(rad),
      S = Math.sin(rad);
    return ([px, py]) => {
      const dx = px - a[0],
        dy = py - a[1],
        n = -v * dx + u * dy;
      const l = u * dx + v * dy + n * ((-slope * S) / r + (slope * pitch * (1 - C)) / (r * r));
      const q = n * (C - (pitch * S) / r);
      return [a[0] + u * l - v * q, a[1] + v * l + u * q];
    };
  }
  const shade = document.createElement("canvas");
  shade.width = 400;
  shade.height = 280;
  const shadowCtx = shade.getContext("2d");
  shadowCtx.scale(0.5, 0.5);
  function render(canvas, step, amount = 1, small = false) {
    let ctx = canvas.getContext("2d"),
      ratio = canvas.width / 800;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, 800, 560);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    let white = "#fcfdff",
      bright = "#f2f6fa",
      paper = "#e1e9ef",
      gray = "#bfced5",
      dark = "#829aa0";
    function path(points, close = true) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (let p of points.slice(1)) ctx.lineTo(...p);
      if (close) ctx.closePath();
    }
    function face(pts, from = white, to = paper, edge = 1, axis = [0, 1]) {
      let a = pts[axis[0]],
        b = pts[axis[1]],
        color = ctx.createLinearGradient(...a, ...b);
      color.addColorStop(0, from);
      color.addColorStop(1, to);
      path(pts);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.35;
      ctx.stroke();
      ctx.fill();
      if (edge && !small) {
        ctx.strokeStyle = "rgba(255,255,255," + edge * 0.52 + ")";
        ctx.lineWidth = 1.35;
        ctx.stroke();
      }
    }
    function line(pts, width = 1, color = "#48637855", dashes = []) {
      path(pts, false);
      ctx.setLineDash(dashes);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    function guide(start, control, end) {
      if (small) return;
      ctx.save();
      ctx.globalAlpha = 0.95 * smooth((amount - 0.25) / 0.65);
      if (step === 0) {
        ctx.restore();
        return;
      }
      let angle = Math.atan2(end[1] - control[1], end[0] - control[0]);
      ctx.beginPath();
      ctx.moveTo(...start);
      ctx.quadraticCurveTo(...control, ...end);
      ctx.strokeStyle = "#101719";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "butt";
      ctx.setLineDash([13, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(...start, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineWidth = 3.4;
      ctx.stroke();
      ctx.translate(...end);
      ctx.rotate(angle);
      path([
        [6, 0],
        [-23, 11],
        [-17, 0],
        [-23, -11],
      ]);
      ctx.fillStyle = "#101719";
      ctx.fill();
      ctx.restore();
    }
    shadowCtx.clearRect(0, 0, 800, 560);
    function shadow(pts, blur = 13, alpha = 0.24) {
      const s = shadowCtx;
      s.save();
      s.filter = "blur(" + blur * 0.5 + "px)";
      s.beginPath();
      s.moveTo(...pts[0]);
      for (const v of pts.slice(1)) s.lineTo(...v);
      s.closePath();
      s.fillStyle = "rgba(0,57,67," + alpha + ")";
      s.fill();
      s.restore();
    }
    function grain() {
      if (!small) {
        ctx.save();
        ctx.globalAlpha = 0.74;
        ctx.globalCompositeOperation = "source-atop";
        ctx.scale(0.52, 0.52);
        ctx.fillStyle = ctx.createPattern(artGrain, "repeat");
        ctx.fillRect(0, 0, 1600, 1150);
        ctx.restore();
      }
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.drawImage(shade, 0, 0, 800, 560);
      ctx.restore();
    }
    let t = amount,
      L = [162, 273],
      R = [638, 273],
      T = [400, 31],
      B = [400, 516],
      O = [400, 273];
    if (step === 0) {
      const a = [180, 48],
        b = [620, 48],
        d = [180, 488],
        c = [620, 488],
        m = [400, 268];

      face([a, b, m], white, paper);
      face([a, d, m], bright, "#d6e1e5");
      let lift = hinge(b, d, 175 * (1 - t)),
        p = lift(c);
      shadow(
        t < 0.5
          ? [
              [180, 68],
              [620, 68],
              [180, 510],
            ]
          : [
              [180, 68],
              [620, 68],
              [p[0], p[1] + 24],
              [180, 510],
            ],
        14,
        0.33,
      );
      face([b, d, p], t < 0.5 ? gray : bright, t < 0.5 ? white : "#d6e1ea");
      let top = [400, 48],
        side = [180, 268],
        e = lift([620, 268]),
        f = lift([400, 488]);
      for (let [s, end] of [
        [a, m],
        [m, p],
        [b, d],
        [top, m],
        [side, m],
        [m, e],
        [m, f],
      ]) {
        line([s, end], 2, "#869aa44d");
        line([s, end], 1.3, "#61747ca6", [6, 6]);
      }
      grain();
      return;
    }
    if (step === 1 || step === 2) {
      let outer = step === 1 ? 1 - t : 0;
      L = [162 - 109 * outer, 273 - 68 * outer];
      R = [638 + 109 * outer, 273 - 68 * outer];
      shadow(
        [
          [145, 298],
          [395, 38],
          [653, 298],
          [400, 541],
        ],
        15,
        0.31,
      );
      face([T, L, B, R], gray, "#c6d3d7");
      for (let side of [-1, 1]) {
        let edge = side < 0 ? L : R,
          lip = lerp(edge, O, 0.03);
        let inner = [400 + side * (38 + 127 * outer), 294 + outer * 46];
        face([T, edge, inner, B], paper, dark);
        face([T, inner, B], gray, bright);
        const outerFold = step === 1 ? [400 + side * (230 - 193 * outer), 269 + outer * 108] : lip;
        face([T, outerFold, B], side < 0 ? white : "#e5eef3", side < 0 ? "#d5e0e7" : "#c1d0da");
        face([T, outerFold, O], side < 0 ? white : bright, side < 0 ? bright : paper, 0.45);
      }
      line([T, B], 1.2);
      if (step === 2) {
        let apex = [400, 137];
        for (let sign of [-1, 1]) {
          let corner = sign < 0 ? L : R,
            pivot = [400 + sign * 99, 132],
            fold = hinge(B, pivot, 177 * t),
            point = fold(corner);
          face([T, pivot, B], sign < 0 ? white : bright, sign < 0 ? paper : gray);
          face([B, pivot, point], sign < 0 ? "#dee8ed" : "#d0dce3", white, 1, [0, 2]);
          line([point, B], 2, "#8398a561");
        }
        line(
          [
            [301, 132],
            [499, 132],
          ],
          2,
          "#303b45a8",
          [7, 7],
        );
      }
      grain();
      if (step === 1) {
        guide([100, 234], [90, 353], [199, 366]);
        guide([700, 234], [710, 353], [601, 366]);
      } else guide([190, 296], [273, 338], [341, 246]);
      return;
    }
    if (step === 3 || step === 4) {
      const A = [400, 16],
        Z = [400, 530],
        left = [289, 255],
        right = [511, 255];
      shadow(
        [
          [281, 270],
          [401, 22],
          [520, 270],
          [399, 546],
        ],
        14,
        0.33,
      );
      face([A, left, Z, right], gray, "#98abb2");
      let tip = step === 3 ? hinge(left, right, 178 * (1 - t))([400, 19]) : [400, 19];
      for (let s of [-1, 1]) {
        let edge = s < 0 ? left : right;
        const inset = lerp(edge, O, 0.06);
        face([A, edge, Z], s < 0 ? white : bright, s < 0 ? paper : gray);
        face([edge, O, Z], s < 0 ? bright : paper, gray);
        face([tip, inset, O], white, s < 0 ? paper : gray);
        if (step === 3) {
          face([tip, inset, O], s < 0 ? white : bright, s < 0 ? gray : paper, 1, [1, 2]);
          line([tip, inset], 2, "#63778088");
        }
        if (step === 4) {
          let base = [400 + s * 57, 225],
            peak = hinge(Z, base, 174 * t)(edge);
          face([base, Z, peak], s < 0 ? paper : gray, white, 1, [0, 2]);
          line([Z, peak], 1.55);
        }
      }
      line([tip, O, Z]);
      grain();
      if (step === 3) guide([426, 475], [647, 257], [463, 99]);
      else guide([244, 298], [289, 323], [362, 295]);
      return;
    }
    if (step < 7) {
      const A = [400, 22],
        Z = [400, 516],
        U = [400, 202];
      shadow(
        [
          [148, 425],
          [408, 370],
          [650, 432],
          [400, 537],
        ],
        18,
        0.3,
      );
      let ang = step === 5 ? 172 * (1 - t) : 0;
      function arm(s) {
        const a = [400 + s * 67, 278],
          b = [400 + s * 116, 300],
          end = [400 + s * 220, 80],
          mid = [400 + s * 224, 133];
        let rot = hinge(a, b, ang, -0.03, 0),
          tip = rot(end),
          ridge = rot(mid);
        if (s < 0 && step === 6) {
          tip = [180, 80];
          ridge = [186, 112];
          let beak = hinge(tip, ridge, 172 * t)([269, 36]);
          face([tip, ridge, beak], white, gray, 1, [0, 1]);
          line([tip, beak], 2, "#f6ffff");
        }
        let heel = rot([400 + s * 171, 126]);
        face([a, heel, tip, b], gray, white);
        face([tip, heel, a], white, "#a8bac2");
        face([tip, b, a], bright, "#a2b8bf");
        line([a, tip], 2, "#ffffffaa");
      }
      arm(-1);
      arm(1);
      for (let s of [-1, 1]) {
        let edge = [400 + s * 110, 294],
          spine = [400 + s * 61, 260];
        face([A, edge, Z], white, gray);
        face([edge, U, Z], s < 0 ? bright : paper, s < 0 ? paper : gray);
        face([U, spine, Z], s < 0 ? white : gray, paper);
      }
      face([A, U, [290, 294]], white, bright);
      face([A, U, [510, 294]], bright, "#c3d2d9");
      line([A, Z]);
      grain();
      if (step === 5) {
        guide([252, 415], [133, 330], [184, 174]);
        guide([548, 415], [667, 330], [616, 174]);
      } else guide([255, 68], [191, 6], [132, 70]);
      return;
    }
    renderCrane();

    function renderCrane() {
      // Both wing tips rotate about the spine, with the far wing leading.
      const open = step === 8 ? t : 0;
      const far = step === 7 ? 1 - smooth(t * 1.16) : 0,
        near = step === 7 ? 1 - smooth((t - 0.12) / 0.88) : 0;
      const back = hinge([232, 390], [326, 224], far * 41 + open * 15, 1.8, -0.78);
      const front = hinge([312, 366], [531, 261], near * 78 + open * 29, -0.12, -0.15);
      const foot = [289, 505],
        peak = [400, 211 - open * 23],
        fold = [312, 366],
        rear = [531, 262];
      const stem = [192, 54],
        bill = [94, 145],
        brow = [224, 68],
        chin = [204, 102],
        nape = [247, 71],
        base = [346, 267];
      const tail = [613, 6 + open * 12],
        tailBase = [453, 246];
      const tip = front([774, 535]),
        corner = front([601, 300]),
        left = back([5, 309]),
        crease = back([187, 238]);
      shadow(
        [
          [24 + far * 96, 416],
          [226, 374],
          [477, 427],
          [770 - near * 201, 538],
          [492, 527],
          [286, 505],
        ],
        9 + near * 8,
        0.45 - 0.11 * near,
      );
      shadow(
        [
          [224, 441],
          [390, 419],
          [558, 463],
          [289, 510],
        ],
        10,
        0.55,
      );
      shadow(
        [
          [255, 456],
          [411, 435],
          [492, 454],
          [294, 504],
        ],
        3,
        0.48,
      );
      // The far wing lies behind the neck and has two distinct planes.
      const backRoot = [327, 224],
        heel = [232, 390],
        wingRidge = back([160, 297]);
      face([left, crease, backRoot, heel], bright, "#dee7ec");
      face([left, wingRidge, heel], white, paper);
      face([crease, wingRidge, backRoot], bright, gray, 0.5);
      face([wingRidge, backRoot, heel], bright, "#aebec6", 0.55);
      line([left, wingRidge, backRoot], 1.9, "#fefefe9c");
      line([left, heel], 2, "#b9cdd4");
      face([backRoot, peak, [420, 315], heel], white, paper);
      // Tail and central pocket.
      face([tailBase, tail, [535, 263], [463, 381]], white, gray);
      face([tail, [507, 280], [535, 263]], white, "#92adb6");
      line([tailBase, tail], 2, "#fff");
      face([heel, peak, [533, 265], [484, 450], [388, 463], foot], white, "#65918d");
      face([fold, peak, [390, 463]], white, "#789d9a");
      face([peak, [532, 263], [483, 450], [388, 463]], "#c5d5da", "#557f7b", 0, [0, 2]);
      face([peak, [507, 277], fold], bright, gray, 0.5);
      face([peak, [343, 271], fold], white, "#ced7db");
      face([peak, [362, 289], fold], white, "#bac5cc", 0.6);
      face([fold, [406, 377], [390, 463], foot], bright, "#709c99", 0, [0, 2]);
      face(
        [
          [374, 402],
          [425, 396],
          [389, 463],
        ],
        "#94b6b4",
        "#456f70",
        0,
        [0, 2],
      );
      face([heel, [254, 340], foot], "#abc0c5", "#e9eff2");
      face([[254, 340], fold, foot], paper, "#6c898f");
      // Neck, beak and reverse fold.
      face([chin, brow, nape, base, foot], gray, white);
      face([bill, stem, brow], bright, white);
      face([bill, brow, chin], white, "#abbdc5");
      face([chin, brow, [268, 334], foot], "#bbccd0", "#859ea7");
      face([brow, nape, base, foot], "#f6fafb", "#b1c2cb", 0.5, [3, 1]);
      face([nape, base, fold, foot], "#d0dde2", "#fff8f0", 0.35, [0, 2]);
      face([stem, nape, brow], white, paper);
      line([bill, stem, nape], 2.4, "#fff");
      line([brow, foot], 1.8, "#fff8");
      line([foot, fold, peak], 2.8, "#fffc");
      // Near wing with a slightly raised central ridge.
      const ridge = front([408, 315]),
        low = front([539, 467]),
        inner = front([333, 369]),
        lip = front([541, 264]);
      const tint = "#dfe7ed";
      face([fold, rear, lip, corner, tip, low, inner], bright, paper, 0, [0, 4]);
      face([ridge, corner, tip], white, tint, 0.37, [0, 2]);
      face([ridge, lip, corner], bright, "#cad6e0", 0.27);
      face([fold, ridge, tip, low, inner], bright, tint, 0.4, [0, 2]);
      line([inner, low, tip], 2, "#aec7ca");
      line([fold, ridge, tip], 1.2, "#fff9");
      line([fold, inner, low], 1.5, "#fff");
      if (near > 0)
        face(
          [fold, rear, lip, corner, tip, low, inner],
          "rgba(83,110,124," + 0.15 * near + ")",
          "rgba(50,95,117," + 0.08 * near + ")",
          0,
        );
      grain();
      if (step === 7) guide(front([504, 286]), front([610, 321]), front([613, 458]));
      else if (!small && open < 0.96) {
        guide([160, 310], [112, 293], [76, 268]);
        guide([616, 367], [684, 361], [709, 335]);
      }
    }
  }
  setup(
    "pleat",
    "Pleat",
    `<header class="between"><strong class="row"><svg width="43" viewBox="0 0 50 45"><path d="M2 3L29 20L19 28ZM2 42L30 20L38 8L49 16L39 13L32 34Z"/></svg>Pleat</strong><h1>Japanese crane</h1><button class="row" data-do="all">${ico("layout-grid")}<span>All folds</span></button></header>
<section class="lesson"><div class="counter"></div><div class="art"></div><div class="instruction" aria-live="polite"><h2></h2><p></p><button class="row" data-do="replay">${ico("rotate-ccw")} Replay fold</button></div></section>
<footer class="row">${circle("arrow-left", "prev", "Previous step")}<div class="film">${steps.map(([n], i) => `<button data-do="step:${i}" aria-label="Step ${i + 1}, ${n}"><figure>${drawing(i)}</figure>${i + 1}</button>`).join("")}</div>${btn("Next step", "next")}</footer>`,
  );
  const art = $(".art");
  all(".film canvas").forEach((canvas, i) => render(canvas, i, 1, true));
  let frame = 0;
  function stopReplay() {
    cancelAnimationFrame(frame);
    delete art.dataset.playing;
    frame = 0;
  }
  function replay() {
    if (frame) return;
    const still = $("canvas", art),
      i = index;
    if (motion.matches) {
      toast(steps[i][0] + " · Reduced motion");
      return;
    }
    const canvas = still.cloneNode(false);
    art.dataset.playing = "true";
    render(canvas, i);
    still.replaceWith(canvas);
    const start = performance.now();
    let last = -100;
    function tick(now) {
      if (index !== i) return;
      const elapsed = now - start;
      const p = elapsed / 2050;
      if (p >= 1 || motion.matches) {
        canvas.replaceWith(still);
        delete art.dataset.playing;
        sizePaper();
        frame = 0;
        return;
      }
      if (elapsed - last >= 15) {
        let amount = p < 0.31 ? 1 - smooth(p / 0.31) : smooth((p - 0.39) / 0.61);
        render(canvas, i, amount);
        last = elapsed;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function sizePaper() {
    const canvas = $("canvas", art);
    if (!canvas) return;
    const w = Math.min(
      1080,
      Math.max(640, Math.round(canvas.getBoundingClientRect().width * Math.max(1.5, devicePixelRatio))),
    );
    if (canvas.width === w) return;
    canvas.width = w;
    canvas.height = Math.round(0.7 * w);
    render(canvas, index);
  }
  new ResizeObserver(sizePaper).observe(art);
  function show(i) {
    stopReplay();
    index = i;
    dlg.close();
    $(".counter").innerHTML = `<b>0${i + 1}</b> / 09`;
    $("h2").textContent = steps[i][0];
    $(".instruction p").textContent = steps[i][1];
    art.innerHTML = drawing(i);
    sizePaper();
    $(".pleat footer .round").disabled = i === 0;
    $(".pleat footer .btn").innerHTML =
      (i === 8 ? "Finish" : "Next step") + ico(i === 8 ? "check" : "arrow-right");
    pressed(".film button", i);
    animate(art, [{ opacity: 0 }, { opacity: 1 }], 400);
    animate(
      $(".instruction"),
      [
        { transform: "translateY(12px)", opacity: 0.2 },
        { transform: "none", opacity: 1 },
      ],
      450,
    );
  }
  actions = {
    step: (v) => show(+v),
    next() {
      if (index < 8) show(index + 1);
      else
        sheet(
          "Crane complete",
          `<p>Keep your crane upright by opening the base a little wider.</p>${btn("Fold another", "step:0", "ink", "rotate-ccw")}`,
        );
    },
    prev() {
      if (index > 0) show(index - 1);
    },
    replay,
    all() {
      sheet(
        "Japanese crane",
        steps
          .map(
            ([n], i) =>
              `<button class="between foldlink" data-do="step:${i}">0${i + 1} &nbsp; ${n}${ico(i === index ? "check" : "arrow-right")}</button>`,
          )
          .join(""),
      );
    },
  };
  window.addEventListener("keydown", (e) => {
    if (dlg.open) return;
    if (e.key === "ArrowRight") actions.next();
    if (e.key === "ArrowLeft") actions.prev();
  });
  show(index);
}
