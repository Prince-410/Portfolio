/* ---------------------------------------------------------------------------
   Semester results: the only thing to edit when new results come out.

   To add a semester, add one more block at the end: ["Course", credits, "Grade"].
   SGPA, CGPA, the chart and the tables are all worked out from this list.
--------------------------------------------------------------------------- */
const SEMESTERS = [
  [
    ["Professional Communication", 3, "B+"],
    ["Computer Programming", 4, "A+"],
    ["Basic Electrical Engineering", 4, "A"],
    ["Basic Electronics", 4, "A"],
    ["Mathematics 1", 4, "B+"],
    ["Environmental Science", 2, "B+"],
  ],
  [
    ["Mathematics 2", 4, "B+"],
    ["Human Values", 2, "A"],
    ["Applied Physics", 4, "A"],
    ["Data Structures", 4, "A"],
    ["Front-end Web Development", 4, "A+"],
    ["Python Programming", 4, "B+"],
  ],
  [
    ["Analysis and Design of Algorithms", 4, "A+"],
    ["Database Management Systems", 5, "A+"],
    ["Digital Fundamentals", 4, "A+"],
    ["Effective Technical Communication", 3, "A"],
    ["Mind Mapping", 1, "A"],
    ["Probability and Statistics", 4, "A+"],
  ],
  [
    ["Data Communication and Computer Networks", 4, "A"],
    ["Engineering Economics", 2, "A"],
    ["Discrete Mathematics and Graph Theory", 4, "A"],
    ["Operating System", 5, "A+"],
    ["Object Oriented Programming with Java", 4, "O"],
    ["Ideation and Conceptualization", 1, "A"],
  ],
  [
    ["IoT and Automation", 4, "A+"],
    ["Business Models Canvas", 1, "B+"],
    ["Data Security", 4, "A+"],
    ["Foundation of AI", 3, "A+"],
    ["Machine Learning Essentials", 4, "A+"],
    ["Theory of Computation", 4, "A+"],
  ],
  [
    ["Prototype Modeling", 1, "A+"],
    ["Data Visualization", 3, "A+"],
    ["Agile Software Development and DevOps", 4, "A"],
    ["Deep Learning: Principles and Practices", 4, "A+"],
    ["Network Security", 4, "A+"],
    ["Web Application Development", 4, "A+"],
  ],
];
const GRADE_POINTS = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5 };

/* Gujarat's daily peak demand in megawatts, [my forecast, official figure], from
   28 October to 26 December 2026. Source: data/history/lightgbm.csv and data/peaks/
   in the western-india-peak-forecast repo. */
const DEMAND_START = "2026-10-28";
const DEMAND = [
  [27071, 26093], [27273, 27516], [26866, 27979], [27036, 27291], [25745, 25066], [27454, 27412],
  [27282, 26750], [26989, 26400], [26994, 26188], [26279, 24634], [23607, 22995], [18428, 19189],
  [18247, 18292], [18313, 16240], [19170, 18832], [19921, 20898], [21126, 22221], [22906, 23373],
  [22402, 23014], [25003, 24720], [26546, 25355], [25562, 25093], [25347, 25171], [25134, 24309],
  [25052, 24625], [23481, 24185], [25151, 25634], [24295, 25504], [24827, 24853], [26036, 25389],
  [25807, 25611], [25674, 25869], [24249, 25440], [25921, 26290], [26216, 26223], [25559, 25822],
  [26278, 26304], [26730, 26450], [26713, 26688], [25075, 25798], [27305, 26713], [27435, 26885],
  [26465, 26343], [26772, 26407], [26948, 26413], [26883, 26595], [24693, 25580], [26071, 25796],
  [26727, 25726], [26051, 25892], [26178, 26443], [26239, 26482], [26390, 26962], [25240, 26279],
  [27290, 27403], [27453, 27103], [26726, 26652], [26992, 27096], [27124, 27314], [26785, 27175],
];

const $ = (id) => document.getElementById(id);

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Theme ---------- */

function setUpTheme() {
  const root = document.documentElement;
  const button = $("themeToggle");
  const system = matchMedia("(prefers-color-scheme: dark)");

  function apply(theme) {
    root.dataset.theme = theme;
    button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
    const paper = getComputedStyle(root).getPropertyValue("--paper").trim();
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => (m.content = paper));
  }
  function saved() {
    try { return localStorage.getItem("theme"); } catch { return null; }
  }

  apply(root.dataset.theme);
  button.hidden = false;
  button.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch { /* private window: lasts for this visit */ }
  });
  // Follow the device until the visitor picks a theme.
  system.addEventListener("change", (e) => {
    if (!saved()) apply(e.matches ? "dark" : "light");
  });
}

/* ---------- Line charts ----------
   Positions are percentages, so the chart follows its container without redrawing. */

function lineChart(host, { name, labels, series, min, max, yTicks, xTicks, endLabels, dots, readout }) {
  const last = labels.length - 1;
  const x = (i) => (i / last) * 100;
  const y = (v) => ((max - v) / (max - min)) * 100;
  const area = make("div", "area");

  for (const value of yTicks) {
    const line = make("div", "grid-line");
    line.style.top = `${y(value)}%`;
    line.append(make("span", "tick", value.toLocaleString("en-IN")));
    area.append(line);
  }
  for (const [i, text] of xTicks) {
    const tick = make("span", "tick x", text);
    tick.style.left = `${x(i)}%`;
    area.append(tick);
  }

  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  area.append(svg);

  for (const s of series) {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(3)} ${y(v).toFixed(3)}`).join(""));
    path.setAttribute("class", s.mine ? "mine" : "");
    svg.append(path);
    const point = (i) => {
      const dot = make("i", s.mine ? "dot mine" : "dot");
      dot.style.left = `${x(i)}%`;
      dot.style.top = `${y(s.values[i])}%`;
      return dot;
    };
    if (dots) s.values.forEach((_, i) => area.append(point(i)));
  }

  if (endLabels) {
    // Name each line where it ends. If two lines finish close together, move the names apart.
    const ends = series.map((s) => ({ s, top: y(s.values[last]) })).sort((a, b) => a.top - b.top);
    for (let i = 1; i < ends.length; i++) {
      const overlap = 11 - (ends[i].top - ends[i - 1].top);
      if (overlap > 0) {
        ends[i - 1].top -= overlap / 2;
        ends[i].top += overlap / 2;
      }
    }
    for (const { s, top } of ends) {
      const label = make("span", "end-label", `${s.name} ${s.values[last].toFixed(2)}`);
      label.style.top = `${top}%`;
      area.append(label);
    }
  }

  const cross = make("div", "cross");
  const tip = make("div", "tip");
  tip.setAttribute("role", "status");
  cross.hidden = tip.hidden = true;
  area.append(cross, tip);

  let current = last;
  function show(i) {
    current = Math.max(0, Math.min(last, i));
    cross.style.left = `${x(current)}%`;
    tip.replaceChildren(make("strong", "", labels[current]));
    for (const [value, label, mine] of readout(current)) {
      const row = make("div", "tip-row");
      if (mine !== undefined) row.append(make("i", mine ? "key mine" : "key"));
      row.append(make("b", "", value), " ", make("span", "", label));
      tip.append(row);
    }
    cross.hidden = tip.hidden = false;
    // On the side of the line with more room, and never past the edge of the chart.
    const at = (x(current) / 100) * area.clientWidth;
    const beside = x(current) > 50 ? at - 14 - tip.offsetWidth : at + 14;
    const furthest = host.clientWidth - area.offsetLeft - tip.offsetWidth;
    tip.style.left = `${Math.max(-area.offsetLeft, Math.min(beside, furthest))}px`;
  }
  const hide = () => (cross.hidden = tip.hidden = true);

  host.tabIndex = 0;
  host.setAttribute("role", "group");
  host.setAttribute("aria-label", `${name}. Use the left and right arrow keys to read each point.`);
  const nearest = (e) => {
    const box = area.getBoundingClientRect();
    show(Math.round(((e.clientX - box.left) / box.width) * last));
  };
  host.addEventListener("pointermove", nearest);
  host.addEventListener("pointerdown", nearest);
  // A finger covers the chart, so after a tap the numbers stay until the next tap elsewhere.
  host.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });
  document.addEventListener("pointerdown", (e) => { if (!host.contains(e.target)) hide(); });
  host.addEventListener("focus", () => { if (host.matches(":focus-visible")) show(current); });
  host.addEventListener("blur", hide);
  host.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); show(current + step); }
    else if (e.key === "Escape") hide();
  });
  host.append(area);
}

function setUpDemandChart() {
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const start = Date.parse(`${DEMAND_START}T00:00:00Z`);
  const labels = DEMAND.map((_, i) => day.format(start + i * 86400000));
  const mw = (v) => `${v.toLocaleString("en-IN")} MW`;

  lineChart($("demandPlot"), {
    name: "Peak electricity demand in Gujarat: my forecast and the official figure, 28 October to 26 December 2026",
    labels,
    series: [
      { name: "Official figure", values: DEMAND.map((d) => d[1]) },
      { name: "My forecast", values: DEMAND.map((d) => d[0]), mine: true },
    ],
    min: 15000,
    max: 30000,
    yTicks: [15000, 20000, 25000, 30000],
    xTicks: ["1 Nov", "15 Nov", "1 Dec", "15 Dec"].map((t) => [labels.indexOf(t), t]),
    readout: (i) => [
      [mw(DEMAND[i][0]), "my forecast", true],
      [mw(DEMAND[i][1]), "official figure", false],
      [`${((Math.abs(DEMAND[i][0] - DEMAND[i][1]) / DEMAND[i][1]) * 100).toFixed(1)}%`, "miss"],
    ],
  });
}

/* ---------- Results ---------- */

function setUpResults() {
  let points = 0;
  let credits = 0;
  const results = SEMESTERS.map((courses) => {
    let p = 0;
    let c = 0;
    for (const [, credit, grade] of courses) {
      p += GRADE_POINTS[grade] * credit;
      c += credit;
    }
    points += p;
    credits += c;
    return { sgpa: p / c, cgpa: points / credits };
  });
  const latest = results.length - 1;
  const words = ["one", "two", "three", "four", "five", "six", "seven", "eight"];
  const lowest = Math.min(7, ...results.map((r) => Math.floor(r.sgpa)));

  $("cgpa").textContent = results[latest].cgpa.toFixed(2);
  $("semCount").textContent = words[latest];

  lineChart($("gradesPlot"), {
    name: "SGPA and CGPA by semester",
    labels: results.map((_, i) => `Semester ${i + 1}`),
    series: [
      { name: "CGPA", values: results.map((r) => r.cgpa) },
      { name: "SGPA", values: results.map((r) => r.sgpa), mine: true },
    ],
    min: lowest,
    max: 10,
    yTicks: Array.from({ length: 11 - lowest }, (_, i) => lowest + i),
    xTicks: results.map((_, i) => [i, i + 1]),
    endLabels: true,
    dots: true,
    readout: (i) => [
      [results[i].sgpa.toFixed(2), "SGPA", true],
      [results[i].cgpa.toFixed(2), "CGPA so far", false],
    ],
  });

  // Newest first, with the newest open.
  for (let i = latest; i >= 0; i--) {
    const details = make("details");
    details.open = i === latest;
    const summary = make("summary", "", `Semester ${i + 1}`);
    summary.append(" ", make("span", "", `SGPA ${results[i].sgpa.toFixed(2)}`));

    const table = make("table");
    const head = table.createTHead().insertRow();
    for (const title of ["Course", "Credits", "Grade"]) {
      const th = make("th", "", title);
      th.scope = "col";
      head.append(th);
    }
    const body = table.createTBody();
    for (const [course, credit, grade] of SEMESTERS[i]) {
      const row = body.insertRow();
      const th = make("th", "", course);
      th.scope = "row";
      row.append(th, make("td", "", credit), make("td", "", grade));
    }
    details.append(summary, table);
    $("semesters").append(details);
  }
}

/* ---------- Contact form ---------- */

function setUpForm() {
  const form = $("contactForm");
  const status = $("formStatus");
  const button = form.querySelector("button");
  const address = "princelakhani74@gmail.com";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    // A different subject line each time, so Gmail doesn't fold everyone into one thread.
    data._subject = `${data.subject || "New message"} | ${data.name}, via princelakhani.in`;
    button.disabled = true;
    button.textContent = "Sending…";
    status.className = "";
    status.textContent = "";
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${address}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(20000),
      });
      const reply = await response.json();
      // The service can answer 200 and still refuse the message, so check what it says.
      if (!response.ok || String(reply.success) !== "true") throw new Error(reply.message || response.status);
      form.reset();
      status.className = "sent";
      status.textContent = `Message sent. I’ll reply to ${data.email}.`;
    } catch (error) {
      console.error("Contact form:", error);
      status.className = "failed";
      status.append("Your message didn’t go through, but your text is still here. Try again, or email ");
      const link = make("a", "", address);
      link.href = `mailto:${address}?subject=${encodeURIComponent(data.subject || "Message from " + data.name)}&body=${encodeURIComponent(data.message)}`;
      status.append(link, ".");
    } finally {
      button.disabled = false;
      button.textContent = "Send message";
    }
  });
}

setUpTheme();
setUpDemandChart();
setUpResults();
setUpForm();
