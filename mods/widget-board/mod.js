// A board of widgets. Each one is a feed named widget-*: what it shows, where it came from, and when.
// A widget is only data, so an agent can make one without writing code. guide.md has the form of each shape.
const { on, el, draft } = lillignode;
const known = (n) => typeof n === "number" && Number.isFinite(n);
const say = (n, unit = "") => !known(n) ? "Not known" : (unit === "$" ? "$" : "") + n.toLocaleString("en-US") + (unit && unit !== "$" ? " " + unit : "");
const age = (at) => {
  if (!known(at)) return "time not known";
  const m = Math.floor((Date.now() - at) / 60e3);
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.floor(m / 60) + " h ago" : Math.floor(m / 1440) + " d ago";
};
// Late: older than the widget itself says it should ever be.
const late = (f) => !f.data || !known(f.at) || Date.now() - f.at > (f.data.every || 60) * 2 * 60e3;
const svg = (tag, props, ...inside) => {
  const made = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(props)) made.setAttribute(k, v);
  made.append(...inside);
  return made;
};
const text = (words, props) => { const t = svg("text", props); t.textContent = words; return t; };

const SHAPES = {
  number: (d) => [el("strong", {}, say(d.value, d.unit)), d.note && el("p", { className: "quiet" }, d.note)],
  part: (d) => [el("strong", {}, `${say(d.value)} of ${say(d.of)}`), el("div", { className: "bar" }, el("i", { style: `width:${known(d.value) && d.of > 0 ? Math.min(100, d.value / d.of * 100) : 0}%` })), d.note && el("p", { className: "quiet" }, d.note)],
  columns: (d) => {
    const high = Math.max(...d.points.map((p) => p[1]).filter(known)), top = high > 0 ? high : 1, n = d.points.length, said = el("p", { className: "quiet" }), rest = known(high) ? `Highest ${say(high, d.unit)}, ${d.points.find((p) => p[1] === high)[0]}` : "";
    said.textContent = rest;
    const bars = el("div", { className: "columns", role: "img", ariaLabel: d.points.map((p) => p[0] + " " + say(p[1], d.unit)).join(", "), onpointerleave: () => { said.textContent = rest; } },
      d.points.map((p, i) => el("span", { className: i === n - 1 ? "now" : "", onpointerenter: () => { said.textContent = `${p[0]}: ${say(p[1], d.unit)}`; } }, el("i", { style: `height:${Math.max(2, p[1] / top * 100)}%` }))));
    return [el("strong", {}, say(d.points.at(-1)[1], d.unit), el("small", { className: "quiet" }, " " + d.points.at(-1)[0])), bars, el("div", { className: "ends quiet" }, el("span", {}, d.points[0][0]), el("span", {}, d.points.at(-1)[0])), said];
  },
  list: (d) => d.items.length ? el("ul", {}, d.items.map((i) => el("li", {}, el("b", {}, i[0]), i[1] && el("span", { className: "quiet" }, i[1])))) : el("p", { className: "quiet" }, d.none || "Nothing here."),
  table: (d) => el("table", {}, el("thead", {}, el("tr", {}, d.names.map((n) => el("th", {}, n)))), el("tbody", {}, d.rows.map((r) => el("tr", {}, r.map((c) => el("td", {}, String(c ?? "Not known"))))))),
  // A drawing of one's own: outlines and words, with no code in it.
  drawing: (d) => [svg("svg", { viewBox: `0 0 ${Number(d.wide)} ${Number(d.high)}`, role: "img", "aria-label": d.says || d.title }, ...d.parts.map((p) => p.words ? text(p.words, { x: p.x, y: p.y, class: "t " + (p.tone || "") }) : svg("path", { d: p.path, class: "p " + (p.tone || "") }))), d.note && el("p", { className: "quiet" }, d.note)],
};

let feeds = null, folder = "", agents = [], section = "All", making = false, held = false, waits = false, drawn = "";
const bar = el("div", { id: "bar" }), maker = el("div", { id: "maker", hidden: true }), board = el("div", { id: "board" });
document.getElementById("mod").append(bar, maker, board);

const wish = el("textarea", { id: "wish", rows: 2, placeholder: "Orders that have not shipped, oldest first" });
const place = el("input", { id: "place", placeholder: "Mine" }), who = el("select", { id: "who" }), told = el("p", { className: "quiet", role: "status" }, "Your agent finds the connector and keeps the widget fresh. This writes the message, and you send it.");
const IDEAS = ["What is on my calendar today", "Pull requests that wait for me", "Money that came in this week", "A drawing of which build steps passed"];
maker.append(el("label", {}, "What do you want to see?", wish), el("div", { className: "ideas" }, IDEAS.map((i) => el("button", { onclick: () => { wish.value = i; wish.focus(); } }, i))),
  el("div", { className: "two" }, el("label", {}, "Section", place), el("label", {}, "Agent", who)), told,
  el("button", { className: "main", onclick: () => {
    if (!wish.value.trim()) { told.textContent = "Say what you want to see first."; wish.focus(); return; }
    if (!who.value) { told.textContent = "Start an agent first."; return; }
    draft(Number(who.value), `Make me a widget for my Widget board: ${wish.value.trim()}. Put it in the section "${place.value.trim() || "Mine"}". Use a connector you already have, and only read with it. If you do not have the right one, tell me which one I need. Save it as a feed whose name starts with widget- in ${folder}, and keep it up to date. ${folder.replace(/feeds$/, "mods/widget-board/guide.md")} says how: read it first.`);
    told.textContent = "Written in the agent's message box. Read it there and send it.";
  } }, "Write the message"));

const lead = () => agents.find((a) => a.lead) || agents[0];
function card(name, f) {
  const d = f.data || {}, old = late(f);
  let inside;
  if (!f.data) inside = []; else try { inside = [SHAPES[d.shape](d)].flat(); } catch { inside = [el("p", {}, "This widget cannot be drawn. What came is not in a form the board knows.")]; }
  return el("article", { className: `${d.shape === "table" || d.shape === "drawing" || d.wide_card ? "wide" : ""} ${old || f.problem ? "old" : ""}` }, el("h3", {}, d.title || name), el("div", { className: "in" }, inside), f.problem && el("p", { className: "why" }, f.problem),
    el("footer", {}, el("span", { className: "quiet" }, f.from ? `${f.from}, ${age(f.at)}` : name), (old || f.problem) && el("b", { className: "badge" }, "Old"),
      lead() && el("button", { title: "Ask " + lead().name + " to bring this up to date", ariaLabel: "Refresh " + (d.title || name), onclick: () => draft(lead().key, `Bring my widget "${d.title || name}" up to date now${f.from ? " from " + f.from : ""}. Its feed is ${name}.json in ${folder}. If you cannot, tell me why.`) }, "Refresh")));
}
function draw() {
  if (held) { waits = true; return; }
  const all = Object.entries(feeds || {}).sort((a, b) => (a[1].data?.order ?? 99) - (b[1].data?.order ?? 99)), names = [...new Set(all.map(([, f]) => f.data?.section || "Mine"))];
  if (section !== "All" && !names.includes(section)) section = "All";
  const options = JSON.stringify(agents.map((a) => [a.key, a.name]));
  if (who.dataset.key !== options) { const was = who.value; who.dataset.key = options; who.replaceChildren(...agents.map((a) => el("option", { value: a.key }, a.name))); who.value = agents.some((a) => String(a.key) === was) ? was : lead()?.key ?? ""; }
  const look = JSON.stringify([feeds, section, making, options, Math.floor(Date.now() / 60e3)]);
  if (look === drawn) return;
  drawn = look;
  const at = document.activeElement?.dataset?.id;
  const b = (id, props, words) => { const made = el("button", props, words); made.dataset.id = id; return made; };
  bar.replaceChildren(el("div", { className: "tabs", role: "group", ariaLabel: "Sections" }, names.length > 1 && ["All", ...names].map((n) => b("s-" + n, { ariaPressed: String(n === section), onclick: () => { section = n; draw(); } }, n))),
    ...(all.some(([, f]) => f.made_up) ? [el("b", { className: "badge" }, "Made-up numbers")] : []),
    ...(feeds ? [b("make", { ariaExpanded: String(making), onclick: () => { making = !making; if (section !== "All") place.value = section; draw(); if (making) wish.focus(); } }, making ? "Close" : "Add a widget")] : []));
  if (at) [...bar.querySelectorAll("[data-id]")].find((x) => x.dataset.id === at)?.focus();
  maker.hidden = !making || !feeds;
  board.replaceChildren(...(all.length ? names.filter((n) => section === "All" || n === section).map((n) => el("section", {}, el("h2", {}, n), el("div", { className: "cards" }, all.filter(([, f]) => (f.data?.section || "Mine") === n).map(([id, f]) => card(id, f)))))
    : !feeds ? [el("p", { className: "quiet" }, "Reading your widgets.")] : [el("div", { id: "empty" }, el("h2", {}, "Nothing on your board yet"), el("p", {}, "Say what you want to keep an eye on. An agent that has the right connector makes the widget and keeps it fresh."), !making && el("button", { className: "main", onclick: () => { making = true; draw(); wish.focus(); } }, "Add your first widget"))]));
}
addEventListener("pointerdown", () => { held = true; });
for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => setTimeout(() => { held = false; if (waits) { waits = false; draw(); } }));
setInterval(draw, 30e3);
on((state) => {
  agents = state.agents;
  feeds = state.feeds;
  folder = state.feeds_folder;
  draw();
});
