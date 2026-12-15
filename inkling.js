function inkling() {
  const answer = "#CASEALPHAPARISPRINTSALE#",
    clues = [
      [
        "Detective’s assignment",
        "First Greek letter",
        "City of the Louvre",
        "Send to paper",
        "Bargain event",
      ],
      [
        "Phone downloads",
        "Nutcracker heroine",
        "Month before May",
        "Give off light",
        "Sunrise direction",
      ],
    ],
    nums = [
      [1, 5, 6, 7, 8],
      [5, 1, 2, 3, 4],
    ],
    starts = [1, 2, 3, 4, 5, 10, 15, 20],
    dirs = ["Across", "Down"];
  let state = read("inkling-v1", { letters: Array(25).fill(""), seconds: 0, done: false, hints: 0 }),
    { letters } = state,
    at = 12,
    dir = 0,
    paused = false,
    wrong = [],
    mark = Date.now();
  const line = (d = dir, i = at) => (d ? i % 5 : Math.floor(i / 5)),
    cells = (d = dir, l = line(d)) =>
      Array.from({ length: 5 }, (_, j) => (d ? j * 5 + l : l * 5 + j)).filter((i) => answer[i] !== "#"),
    persist = () => save("inkling-v1", state);
  setup(
    "inkling",
    "Inkling",
    `<header class="between"><img src="${asset("mast.webp")}" alt="Inkling"><div class="row"><h1>Mini crossword</h1><time>00:00</time><button data-do="pause">Pause</button><button data-do="check">Check</button><button data-do="reveal">Reveal</button>${circle("rotate-ccw", "reset", "Restart puzzle")}</div></header>
<div class="game"><section class="board" aria-label="Crossword grid">${[...answer].map((a, i) => (a === "#" ? "<div></div>" : `<button data-do="cell:${i}" id="c${i}"><small>${starts.includes(i) ? starts.indexOf(i) + 1 : ""}</small><b></b></button>`)).join("")}</section>
<section class="clues">${clues.map((set, d) => `<div><h2>${dirs[d]}</h2>${(d ? [1, 2, 3, 4, 0] : [0, 1, 2, 3, 4]).map((i) => `<button data-do="clue:${d * 5 + i}"><b>${nums[d][i]}</b> ${set[i]}</button>`).join("")}</div>`).join("")}<img src="${asset("drop.webp")}" alt=""></section></div>
<div class="hintbar between">${circle("chevron-left", "advance:-1", "Previous clue")}<button aria-live="polite" data-do="flip"></button>${circle("chevron-right", "advance:1", "Next clue")}</div>
<div class="keys">${["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM<"].map((row) => `<div class="center">${[...row].map((k) => `<button data-do="key:${k === "<" ? "Backspace" : k}" aria-label="${k === "<" ? "Backspace" : k}">${k === "<" ? "⌫" : k}</button>`).join("")}</div>`).join("")}</div>`,
  );
  function draw() {
    let sel = cells(),
      l = line();
    all(".board button").forEach((b) => {
      let i = +b.id.slice(1);
      $("b", b).textContent = letters[i];
      b.classList.toggle("word", sel.includes(i));
      b.classList.toggle("wrong", wrong.includes(i));
      b.setAttribute("aria-pressed", at === i);
      b.setAttribute(
        "aria-label",
        `Row ${line(0, i) + 1}, column ${line(1, i) + 1}, ${letters[i] || "blank"}${wrong.includes(i) ? ", incorrect" : ""}`,
      );
    });
    pressed(".clues button", dir ? 5 + ((l + 4) % 5) : l);
    $(".hintbar button:nth-child(2)").innerHTML =
      `<b>${nums[dir][l]} ${dirs[dir]}</b><br>${clues[dir][l]}`;
  }
  function select(n, empty = false) {
    n = (n + 10) % 10;
    dir = +(n >= 5);
    let set = cells(dir, n % 5);
    at = empty ? (set.find((i) => !letters[i]) ?? set[0]) : set[0];
    draw();
  }
  function clock() {
    let now = Date.now();
    if (!paused && !state.done && !document.hidden && !dlg.open) {
      let diff = Math.floor((now - mark) / 1000);
      if (diff) {
        state.seconds += diff;
        mark += diff * 1000;
        if (state.seconds % 5 === 0) persist();
      }
    } else mark = now;
    $("time").textContent = [Math.floor(state.seconds / 60), state.seconds % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  }
  function check(finished = false) {
    wrong = [...answer].flatMap((a, i) => (letters[i] && letters[i] !== a ? [i] : []));
    draw();
    if (wrong.length) {
      toast(wrong.length + " incorrect " + (wrong.length === 1 ? "letter" : "letters") + " marked");
      return;
    }
    if (!finished && !state.done)
      return toast(letters.some(Boolean) ? "All entered letters are right" : "Enter a letter to start");
    state.done = true;
    persist();
    sheet(
      "Puzzle solved!",
      `<p>10 words in ${$("time").textContent} · ${state.hints} letters revealed</p>${btn("View grid", "close")}${btn("Play again", "restart", "paper", "rotate-ccw")}`,
    );
  }
  function type(k) {
    if (state.done) return check(true);
    let row = cells(),
      idx = row.indexOf(at);
    if (k === "Backspace") {
      if (!letters[at] && idx > 0) at = row[idx - 1];
      letters[at] = "";
    } else {
      letters[at] = k.toUpperCase();
      animate(
        $("#c" + at + " b"),
        [{ transform: "scale(.6)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }],
        240,
      );
      if (idx < row.length - 1) at = row[idx + 1];
      else if (row.some((i) => !letters[i])) at = row.find((i) => !letters[i]);
      else {
        let n = dir * 5 + line();
        for (let j = 1; j < 11; j++) {
          let t = (n + j) % 10;
          if (cells(+(t >= 5), t % 5).some((i) => !letters[i])) {
            select(t, true);
            break;
          }
        }
      }
    }
    wrong = wrong.filter((i) => letters[i] && letters[i] !== answer[i]);
    draw();
    persist();
    if (letters.filter(Boolean).length === 23) check(true);
  }
  actions = {
    cell(v) {
      if (+v === at) dir = 1 - dir;
      at = +v;
      draw();
    },
    clue(v) {
      select(+v, true);
    },
    advance(v) {
      select(dir * 5 + line() + +v, true);
    },
    flip() {
      dir = 1 - dir;
      draw();
    },
    key: type,
    check: () => check(),
    reveal() {
      if (!state.done) {
        if (letters[at] !== answer[at]) state.hints++;
        type(answer[at]);
      }
    },
    pause() {
      if (state.done) return check(true);
      paused = true;
      main.classList.add("paused");
      sheet("Paused", btn("Resume", "close", "ink", "play"));
    },
    reset() {
      sheet(
        "Start over?",
        `<p>This clears your letters and resets the timer.</p>${btn("Start over", "restart", "ink", "rotate-ccw")}${btn("Keep playing", "close", "paper", "")}`,
      );
    },
    restart() {
      dlg.close();
      letters.fill("");
      state.done = false;
      state.hints = 0;
      state.seconds = 0;
      wrong = [];
      mark = Date.now();
      select(0);
      persist();
      clock();
    },
  };
  dlg.addEventListener("close", () => {
    paused = false;
    main.classList.remove("paused");
    mark = Date.now();
  });
  document.addEventListener("keydown", (e) => {
    if (dlg.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[A-Za-z]$/.test(e.key) || e.key === "Backspace") {
      e.preventDefault();
      type(e.key);
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      dir = +["ArrowUp", "ArrowDown"].includes(e.key);
      let r = cells(),
        n = r.indexOf(at) + (["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1);
      at = r[(n + r.length) % r.length];
      draw();
      $("#c" + at).focus({ preventScroll: true });
    } else if (e.key === " " && e.target.closest(".board")) {
      e.preventDefault();
      actions.flip();
    }
  });
  window.addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => {
    mark = Date.now();
    persist();
  });
  draw();
  clock();
  setInterval(clock, 300);
}
