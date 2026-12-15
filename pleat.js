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
  const shapes = [
    [
      "60,10 240,10 240,190 60,190",
      "60,10 150,100 60,190",
      "60,190 240,190 150,100",
      "150,100 240,10 240,190",
    ],
    ["150,4 246,100 150,196 54,100", "54,100 150,4 150,196", "150,4 200,100 150,196"],
    ["150,4 246,100 150,196 54,100", "54,100 150,196 150,60", "246,100 150,196 150,60"],
    ["150,3 202,100 150,197 98,100", "150,3 98,100 150,197", "150,3 172,100 150,197"],
    [
      "150,3 202,100 150,197 98,100",
      "98,100 150,197 150,76",
      "202,100 150,197 150,76",
      "150,3 150,76 98,100",
    ],
    [
      "150,4 192,101 150,197 108,101",
      "108,101 150,197 150,92",
      "150,197 192,101 150,92",
      "112,110 70,20 150,197",
      "150,197 230,20 188,110",
    ],
    [
      "150,4 192,101 150,197 108,101",
      "108,101 150,197 150,92",
      "150,197 192,101 150,92",
      "112,110 75,42 30,65 86,20 150,197",
      "150,197 230,20 188,110",
    ],
    [],
    [
      "14,112 145,78 286,99 147,178",
      "145,78 147,178 202,123",
      "147,178 286,99 202,123",
      "104,135 80,55 31,70 86,29 147,178",
      "148,178 260,6 204,122",
      "145,78 14,112 107,125",
    ],
  ];
  function drawing(i) {
    if (i === 7)
      return `<img src="${asset("final.webp")}" alt="Paper crane with a guide arrow pointing down along the wing">`;
    let guide = [
      "M60 10L240 190M240 10L60 190M150 10V190M60 100H240",
      "M55 100Q57 184 140 193",
      "M104 53H196M54 100Q120 106 148 62",
      "M156 189Q286 100 157 8",
      "M112 112Q135 120 147 91",
      "M150 183Q71 160 78 40",
      "M83 15Q46 8 36 55",
      "",
    ][i];
    return `<svg viewBox="0 0 300 210" role="img" aria-label="${steps[i][0]}">${shapes[i].map((p, j) => `<polygon points="${p}" fill="${["#fefefe", "#d4dfe6", "#f3f6f9", "#e6ecf0", "#cad7dd", "#fff"][j]}" stroke="#f6fbff" stroke-width=".65"/>`).join("")}<path d="${guide}" fill="none" stroke="#121518" stroke-width="1.3" stroke-dasharray="4 3"/></svg>`;
  }
  setup(
    "pleat",
    "Pleat",
    `<header class="between"><strong class="row"><svg width="43" viewBox="0 0 50 45"><path d="M2 3L29 20L19 28ZM2 42L30 20L38 8L49 16L39 13L32 34Z"/></svg>Pleat</strong><h1>Japanese crane</h1><button class="row" data-do="all">${ico("layout-grid")}<span>All folds</span></button></header>
<section class="lesson"><div class="counter"></div><div class="art"></div><div class="instruction" aria-live="polite"><h2></h2><p></p><button class="row" data-do="replay">${ico("rotate-ccw")} Replay fold</button></div></section>
<footer class="row">${circle("arrow-left", "prev", "Previous step")}<div class="film">${steps.map(([n], i) => `<button data-do="step:${i}" aria-label="Step ${i + 1}, ${n}"><figure>${drawing(i)}</figure>${i + 1}</button>`).join("")}</div>${btn("Next step", "next")}</footer>`,
  );
  let art = $(".art");
  function replay() {
    if (index === 7) {
      art.innerHTML =
        drawing(7) +
        '<svg class="hint" viewBox="0 0 300 210"><path d="M193 109 Q233 120 235 176" stroke="#fff" stroke-width="4" fill="none"/></svg>';
      animate(
        $(".hint path"),
        [
          { strokeDasharray: "0 120", opacity: 0 },
          { strokeDasharray: "95 120", opacity: 0.92 },
          { strokeDasharray: "95 120", opacity: 0 },
        ],
        1300,
      );
      return;
    }
    all("polygon", art)
      .slice(1)
      .forEach((p, j) =>
        animate(
          p,
          [
            { transform: "perspective(440px) rotateY(" + (j % 2 ? 115 : -115) + "deg)" },
            { transform: "perspective(440px) rotateY(0)" },
          ],
          840,
          j * 110,
        ),
      );
    animate(
      $("path", art),
      [
        { strokeDashoffset: 80, opacity: 0 },
        { strokeDashoffset: 0, opacity: 1 },
      ],
      1200,
    );
  }
  function show(i) {
    index = i;
    dlg.close();
    $(".counter").innerHTML = `<b>0${i + 1}</b> / 09`;
    $("h2").textContent = steps[i][0];
    $(".instruction p").textContent = steps[i][1];
    art.innerHTML = drawing(i);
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
    replay();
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
    replay() {
      if (index !== 7 || motion.matches) return replay();
      art.innerHTML =
        '<svg class="paperMotion" viewBox="0 0 300 210"><polygon points="2,117 127,85 149,190" fill="#eff5fa"/><polygon points="110,190 151,80 265,5 180,148" fill="#c3d1da"/><polygon points="143,93 230,5 183,127" fill="white"/><polygon points="110,190 84,39 34,52 88,20 139,125" fill="#fff"/><polygon points="110,190 88,20 139,125" fill="#dce6e9"/><polygon points="110,190 151,80 201,130" fill="#f8fbfd"/><polygon class="wing" points="119,140 191,100 296,201" fill="#fff" stroke="#d4dfe5"/><path d="M193 109 Q233 120 235 176 l-5 -7 m5 7 l5 -8" fill="none"/></svg>';
      let wing = $(".wing"),
        paper = $(".paperMotion");
      let a = wing.animate(
        [
          { transform: "perspective(450px) rotateX(-155deg)", fill: "#bdced9" },
          { transform: "perspective(450px) rotateX(0deg)", fill: "#ffffff" },
        ],
        { duration: 1450, easing: "cubic-bezier(.55,.05,.12,1)", fill: "both" },
      );
      a.onfinish = () => {
        if (paper.isConnected) {
          replay();
          animate(art, [{ opacity: 0.25 }, { opacity: 1 }], 480);
        }
      };
    },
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
