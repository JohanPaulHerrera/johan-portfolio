function sillage() {
  let date = 0,
    dates = [
      "Fri, 18 Dec · 7:30 PM",
      "Sat, 19 Dec · 2:00 PM",
      "Sat, 19 Dec · 7:30 PM",
      "Sun, 20 Dec · 2:00 PM",
    ],
    picks = [["C5", "C6"], [], [], []],
    saved = read("tickets", []);
  const nav = `<button data-do="season">Season</button><button data-do="visit">Visit</button><button data-do="tickets">My tickets</button>`;
  setup(
    "sillage",
    "Sillage",
    `<header class="between"><strong>Corps.</strong><nav class="row">${nav}</nav>${circle("menu", "menu", "Open menu")}</header>
<div class="theater"><section class="poster"><img src="${asset("stage.webp")}" alt="A dancer in a black chiffon dress in mid-leap"><div class="enter"><span>Contemporary ballet</span><h1>Sillage</h1></div><p>Act I — 75 min</p></section>
<section class="booking"><h2>Choose seats</h2><div class="between date">${circle("chevron-left", "date:-1", "Previous performance")}<button data-do="season"></button>${circle("chevron-right", "date:1", "Next performance")}</div>
<div class="house"><div class="stage">Stage</div><div class="seats"></div></div>
<div class="legend center"><span>Available</span><span>Selected</span><span>Unavailable</span></div>
<div class="between total" aria-live="polite"></div>${btn("Review seats", "review")}</section></div>`,
  );
  function room() {
    $(".date button:nth-child(2)").textContent = dates[date];
    $(".seats").innerHTML = [..."ABCDE"]
      .map(
        (row, r) =>
          `<div class="row"><small>${row}</small>${Array.from({ length: 10 }, (_, j) => {
            let id = row + (j + 1),
              unavailable =
                (r * 10 + j + date * 4) % 13 === 2 ||
                saved.some((t) => t.date === date && t.seats.includes(id));
            return `<button style="--tilt:${(4.5 - j) * 2}deg;--y:${20 - (4.5 - j) ** 2}%" data-do="seat:${id}" aria-label="${id}${unavailable ? ", unavailable" : ", $48"}" ${unavailable ? "disabled" : ""}></button>`;
          }).join("")}</div>`,
      )
      .join("");
    picks[date] = picks[date].filter((s) => !$('button[data-do="seat:' + s + '"]').disabled);
    update();
    animate($(".house"), [
      { opacity: 0.3, transform: "translateY(-8px)" },
      { opacity: 1, transform: "none" },
    ]);
  }
  function update() {
    let seats = picks[date];
    all(".seats button").forEach((b) =>
      b.setAttribute("aria-pressed", seats.includes(b.dataset.do.slice(5))),
    );
    $(".total").innerHTML =
      `<span>${seats.join(", ") || "No seats"}</span><span>$${48 * seats.length}</span>`;
    $(".booking .btn").disabled = !seats.length;
  }
  function ticket(t) {
    return `<div class="stub"><b>Sillage</b><p>${dates[t.date]} · 2026</p><div class="between"><span>${t.seats.join(", ")}</span>$${t.seats.length * 48}</div></div>`;
  }
  actions = {
    date(v) {
      date = (date + +v + dates.length) % dates.length;
      room();
    },
    seat(s, b) {
      let a = picks[date];
      if (a.length === 6 && !a.includes(s)) return toast("Choose up to six seats");
      toggle(a, s);
      a.sort((x, y) => x.localeCompare(y, "en", { numeric: true }));
      update();
      animate(b, [{ scale: 0.72 }, { scale: 1.15 }, { scale: 1 }], 300);
    },
    review() {
      sheet(
        "Review seats",
        ticket({ date, seats: picks[date] }) +
          `<p>$48 per seat. This concept saves a sample ticket on this device. No booking or payment will be made.</p>${btn("Save sample ticket", "confirm")}${btn("Edit seats", "close", "paper", "")}`,
      );
    },
    confirm() {
      saved.push({ date, seats: picks[date] });
      picks[date] = [];
      save("tickets", saved);
      room();
      actions.tickets();
    },
    tickets() {
      sheet(
        "My tickets",
        saved.length
          ? saved
              .map((t, i) => ticket(t) + btn("Remove sample", "remove:" + i, "paper", "trash-2"))
              .join("")
          : "<p>No sample tickets yet. Select a performance and review your seats to save one.</p>" +
              btn("Choose seats", "close"),
      );
    },
    remove(v) {
      saved.splice(+v, 1);
      save("tickets", saved);
      room();
      actions.tickets();
    },
    menu() {
      sheet("Corps.", `<div class="venues">${nav}</div>`);
    },
    visit() {
      sheet(
        "Your visit",
        "<p>Sillage runs for 75 minutes without an interval. Doors open 30 minutes before the performance.</p><p>This is a fictional season for a ticketing design study.</p>" +
          btn("See performances", "season"),
      );
    },
    season() {
      sheet(
        "December 2026",
        `<p>Sillage · Contemporary ballet</p><div class="venues">${dates.map((d, i) => `<button class="between" data-do="pick:${i}">${d} ${ico(i === date ? "check" : "arrow-right")}</button>`).join("")}</div>`,
      );
    },
    pick(v) {
      date = +v;
      dlg.close();
      room();
    },
  };
  room();
}
