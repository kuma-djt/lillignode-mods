// A board of widgets for each project. A widget is a feed named widget-*: what it shows, where it came from, and when.
// It is only data, so an agent can make one without writing code. guide.md has the form of each shape.
// What is on a board, and where, is kept by Lillignode for the project: {by, widgets: [{id, wish, title, section,
// agent, asked, had, at}]}. `had` is the date of the numbers it had when it was asked for. `at` has a place for each
// number of columns the board can have, as [x, y, wide, high].
const { on, el, open, send, keep, pane, helper } = lillignode;
const known = (n) => typeof n === "number" && Number.isFinite(n);
const say = (n, unit = "") => !known(n) ? "Not known" : (unit === "$" ? "$" : "") + n.toLocaleString("en-US") + (unit && unit !== "$" ? " " + unit : "");
const age = (at) => {
  if (!known(at)) return "time not known";
  const m = Math.floor((Date.now() - at) / 60e3);
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.floor(m / 60) + " h ago" : Math.floor(m / 1440) + " d ago";
};
// Late: older than the widget itself says it should ever be. One that does not say is never late; it shows its age.
const late = (f) => !!f.data && f.data.every > 0 && (!known(f.at) || Date.now() - f.at > f.data.every * 2 * 60e3);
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
  // In a narrow place a table of many columns stands as one block for each row, with the column's name before each value.
  table: (d) => el("table", { className: d.names.length > 3 ? "many" : "" }, el("thead", {}, el("tr", {}, d.names.map((n) => el("th", {}, n)))), el("tbody", {}, d.rows.map((r) => el("tr", {}, r.map((c, i) => { const cell = el("td", {}, String(c ?? "Not known")); cell.dataset.name = d.names[i] ?? ""; return cell; }))))),
  // A drawing of one's own: outlines and words, with no code in it.
  drawing: (d) => [svg("svg", { viewBox: `0 0 ${Number(d.wide)} ${Number(d.high)}`, role: "img", "aria-label": d.says || d.title }, ...d.parts.map((p) => p.words ? text(p.words, { x: p.x, y: p.y, class: "t " + (p.tone || "") }) : svg("path", { d: p.path, class: "p " + (p.tone || "") }))), d.note && el("p", { className: "quiet" }, d.note)],
};

let state = { agents: [], feeds: null, kept: null }, section = "All", making = false, bringing = false, menu = null, held = false, waits = false, drawn = "";
let mine = null; // what was set out here and is not back from Lillignode yet: {folder, n, value, sent}
const unsent = new Map(); // why a message was not sent, by the widget it was for
const sending = new Map(), ASKED_AFTER = 1500; // since when a message is on its way; one that takes this long waits for the person
const root = document.getElementById("mod");
const bar = el("div", { id: "bar" }), said = el("p", { id: "said", role: "status", hidden: true }), maker = el("div", { id: "maker", hidden: true }), shelf = el("div", { id: "shelf", hidden: true }), board = el("div", { id: "board" });
root.append(bar, said, maker, shelf, board);
const tell = (words) => { said.textContent = words; said.hidden = !words; };

// ---------- what is kept ----------
const here = () => state.front && state.front.id;
const stored = (folder) => state.kept?.[folder] || { n: 0, value: {} };
const valueOf = (folder) => (mine && mine.folder === folder ? mine.value : stored(folder).value);
const widgetsIn = (folder) => (Array.isArray(valueOf(folder).widgets) ? valueOf(folder).widgets : []);
// Changes are kept one after another: the next one goes once Lillignode has given the last one back.
async function save(change) {
  const folder = here(), value = { ...valueOf(folder), ...change };
  if (mine && mine.sent) { mine = { ...mine, value, more: true }; return true; }
  mine = { folder, n: stored(folder).n, value, sent: true };
  const went = await keep(folder, value);
  if (went.outcome !== "sent") { mine = null; tell(went.words); draw(); return false; }
  settle();
  return true;
}
function settle() {
  if (!mine || stored(mine.folder).n <= mine.n) return;
  const { more, value, folder } = mine;
  mine = null;
  if (more && folder === here()) save(value);
}
const change = (id, part) => save({ widgets: widgetsIn(here()).map((w) => (w.id === id ? { ...w, ...part } : w)) });

// ---------- who makes them ----------
const crew = (folder = here()) => state.agents.filter((a) => a.in === folder && !["exit", "stop"].includes(a.state));
const maker1 = () => { const all = crew(), by = valueOf(here()).by; return all.find((a) => a.name === by) || all.find((a) => /^widget/.test(a.name)) || all.find((a) => a.lead) || all[0]; };
const about = (id) => `First read ${state.feeds_folder.replace(/feeds$/, "mods/widget-board/guide.md")}, which says how a widget is saved. Use a connector you already have, and only read with it. Save it once, now, as ${id}.json in ${state.feeds_folder}. Do not set up a script or a task that runs by itself, unless I ask for one. If you do not have the connector it needs, tell me which one.`;
const HELPER = "Ask for widgets for the Widget board. Make each one as its guide says, from a connector you have, and only read with it. Save the file you were given, check that it is there, and say in one line what it shows. If a connector is missing, say which one.";

// Sends the message for one widget. Its place on the board is there already, and says how it goes.
async function ask(w, agent, words) {
  unsent.delete(w.id);
  sending.set(w.id, Date.now());
  setTimeout(draw, ASKED_AFTER + 100);
  const went = await send(agent.key, words), took = Date.now() - sending.get(w.id);
  sending.delete(w.id);
  if (went.outcome !== "sent") unsent.set(w.id, went.words);
  // The page may have asked the person first. The agent has had it only since then.
  else if (took > ASKED_AFTER) await change(w.id, { asked: Date.now() });
  draw();
}
const again = async (w, f) => {
  const agent = crew().find((a) => a.name === w.agent) || maker1();
  if (!agent) return tell("Start an agent in this project first.");
  if (!await change(w.id, { agent: agent.name, asked: Date.now(), had: f?.data ? f.at : 0 })) return undefined;
  draw();
  return ask(w, agent, f && f.data ? `Bring my widget "${f.data.title || w.id}" up to date now${f.from ? " from " + f.from : ""}. ${about(w.id)}` : `Make a widget for my Widget board: ${w.wish}. ${about(w.id)}`);
};

// How the last message for a widget went, while its numbers are not here yet: {words, busy, stuck, agent}, or null.
function going(w, f, folder) {
  if (sending.has(w.id)) return { words: Date.now() - sending.get(w.id) > ASKED_AFTER ? "Not sent yet. Answer the question above first." : "Sending it.", busy: true };
  if (unsent.has(w.id)) return { words: "Not sent. " + unsent.get(w.id), stuck: true };
  const ago = Date.now() - w.asked;
  if (!w.asked || (f && f.data && (f.at !== w.had || ago > 10 * 60e3))) return null;
  const agent = state.agents.find((a) => a.in === folder && a.name === w.agent), name = w.agent;
  if (!agent || ["exit", "stop"].includes(agent.state)) return { words: `${name} is not running any more.`, stuck: true };
  const since = ago < 60e3 ? "" : `, ${age(w.asked).replace(" ago", "")} so far`;
  if (agent.state === "need") return { words: `${name} needs you before it can go on.`, agent, need: true };
  if (agent.state === "work" || agent.state === "start") return { words: `${name} is ${f && f.data ? "bringing it up to date" : "building it"}${since}.`, busy: true, agent };
  if (agent.state === "unknown") return { words: `${name} was asked${since}. It does not say what it is doing.`, busy: true, agent };
  if (ago < 30e3) return { words: `${name} has your message.`, busy: true, agent };
  return f && f.data ? { words: `${name} finished, and the numbers are the ones from before.`, agent } : { words: `${name} stopped without making it. Its pane says why.`, stuck: true, agent };
}

// ---------- the form ----------
const wish = el("textarea", { id: "wish", rows: 2, placeholder: "Orders that have not shipped, oldest first" });
const place = el("input", { id: "place", placeholder: "Mine", maxLength: 40 }), who = el("select", { id: "who", onchange: () => { if (who.value === "new") hire(); else name(); } }), go = el("button", { className: "main", type: "button" }, "Send"), told = el("p", { className: "quiet", role: "status" });
const FIRST = "Sending starts the agent on it. The widget's place on the board shows how it goes.";
const IDEAS = ["What is on my calendar today", "Pull requests that wait for me", "Money that came in this week", "A drawing of which build steps passed"];
maker.append(el("label", {}, "What do you want to see?", wish), el("div", { className: "ideas" }, IDEAS.map((i) => el("button", { type: "button", onclick: () => { wish.value = i; wish.focus(); } }, i))),
  el("div", { className: "two" }, el("label", {}, "Section", place), el("label", {}, "Who builds it", who)), told, go);
const name = () => { const a = crew().find((x) => String(x.key) === who.value); go.textContent = a ? "Send to " + a.name : "Send"; };
async function hire() {
  const lead = crew().find((a) => a.lead) || crew().find((a) => !a.helps), were = new Set(state.agents.map((a) => a.key));
  who.dataset.key = ""; fill();
  if (!lead) { told.textContent = "Start an agent in this project first."; return; }
  const went = await helper({ of: lead.key, name: "widgets", instructions: HELPER });
  if (went.outcome !== "sent") return;
  const hired = crew().find((a) => !were.has(a.key));
  if (hired) { fill(); who.value = hired.key; name(); told.textContent = `${hired.name} is here, and builds your widgets.`; }
}
function fill() {
  const all = crew(), key = JSON.stringify([here(), all.map((a) => [a.key, a.name])]);
  if (who.dataset.key === key) return;
  const was = who.value, first = maker1();
  who.dataset.key = key;
  who.replaceChildren(...all.map((a) => el("option", { value: a.key }, a.name + (a.helps ? ", a helper" : ""))), ...(all.length ? [el("option", { value: "new" }, "Add a helper for widgets…")] : []));
  who.value = all.some((a) => String(a.key) === was) ? was : first?.key ?? "";
  name();
}
maker.onkeydown = (e) => { if (e.key === "Enter" && e.target === wish && !e.shiftKey && !e.isComposing) { e.preventDefault(); go.click(); } };
// A mod's frame may not submit a form, so this is a button's press.
go.onclick = async () => {
  const words = wish.value.trim().replace(/\s+/g, " ").replace(/\.$/, ""), agent = crew().find((a) => String(a.key) === who.value);
  if (!words) { told.textContent = "Say what you want to see first."; wish.focus(); return; }
  if (!agent) { told.textContent = "Start an agent in this project first. Then it can build a widget."; return; }
  const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").slice(0, 3).join("-").slice(0, 24).replace(/-$/, "");
  const id = ["widget", slug, Math.random().toString(36).slice(2, 7)].filter(Boolean).join("-"), into = place.value.trim() || "Mine";
  const w = { id, wish: words.slice(0, 500), title: words.slice(0, 80), section: into, agent: agent.name, asked: Date.now(), at: {} };
  if (cols()) w.at[cols()] = room(widgetsIn(here()).filter((x) => x.section === into), w).slice(0, 2);
  go.disabled = true;
  const kept = await save({ by: agent.name, widgets: [...widgetsIn(here()), w] });
  go.disabled = false;
  if (!kept) return;
  making = false; section = section === "All" ? "All" : into; wish.value = ""; tell(""); draw();
  board.querySelector(`[data-w="${id}"]`)?.scrollIntoView({ block: "nearest" });
  ask(w, agent, `Make a widget for my Widget board: ${w.wish}. ${about(id)}`);
};

// ---------- where each one stands ----------
const ROW = 40, GAP = 12;
const cols = () => { const w = board.clientWidth; return w >= 720 ? 6 : w >= 440 ? 4 : 2; };
const SIZE = { number: [2, 3], part: [2, 4], columns: [2, 6], list: [2, 5], table: [4, 6], drawing: [4, 6] };
const sizeOf = (w, n = cols()) => { const f = state.feeds?.[w.id], [wide, low] = SIZE[f?.data?.shape] || [2, 4], high = f?.data?.shape === "table" ? Math.max(low, Math.min(10, 3 + (f.data.rows?.length || 0))) : low, at = w.at?.[n] || []; return [Math.min(n, at[2] || (f?.data?.wide_card ? 4 : wide)), at[3] || high]; };
const hits = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
// The first room for one, reading along the rows.
function room(others, w, n = cols()) {
  const taken = [...laid(others, null, n).values()], [wide, high] = sizeOf(w, n);
  for (let y = 0; ; y++) for (let x = 0; x + wide <= n; x++) if (!taken.some((t) => hits(t, [x, y, wide, high]))) return [x, y, wide, high];
}
// Every widget's place. The one being moved stays where it is put, and what it would cover goes down.
function laid(list, moving = null, n = cols()) {
  const out = new Map(), at = (w) => w.at?.[n];
  const put = (w, r) => { const p = [Math.max(0, Math.min(r[0], n - r[2])), r[1], r[2], r[3]]; while ([...out.values()].some((t) => hits(t, p))) p[1]++; out.set(w.id, p); };
  if (moving) out.set(moving.id, moving.at);
  for (const w of list.filter((x) => at(x) && x.id !== moving?.id).sort((a, b) => at(a)[1] - at(b)[1] || at(a)[0] - at(b)[0])) put(w, [at(w)[0], at(w)[1], ...sizeOf(w, n)]);
  for (const w of list.filter((x) => !at(x) && x.id !== moving?.id)) {
    const [wide, high] = sizeOf(w, n), taken = [...out.values()];
    search: for (let y = 0; ; y++) for (let x = 0; x + wide <= n; x++) if (!taken.some((t) => hits(t, [x, y, wide, high]))) { out.set(w.id, [x, y, wide, high]); break search; }
  }
  return out;
}
const area = ([x, y, w, h]) => `${y + 1} / ${x + 1} / span ${h} / span ${w}`;
const inSection = (name) => widgetsIn(here()).filter((w) => w.section === name);
const show = (places) => { for (const [id, r] of places) { const card = board.querySelector(`[data-w="${id}"]`); if (card) card.style.gridArea = area(r); } };
// Keeps every place in a section as it stands, so that nothing there moves by itself later.
function settleAt(id, at) {
  const w = widgetsIn(here()).find((x) => x.id === id), places = laid(inSection(w.section), { id, at }), n = cols();
  return save({ widgets: widgetsIn(here()).map((x) => (places.has(x.id) ? { ...x, at: { ...x.at, [n]: places.get(x.id) } } : x)) });
}
const toSection = (id, name) => { const w = widgetsIn(here()).find((x) => x.id === id); if (name && name !== w.section) change(id, { section: name, at: {} }); };

// Moves one by its top, or sizes it by its corner. The others make room as it goes.
function drag(e, w, sizing) {
  if (e.button) return;
  const card = e.currentTarget.closest("article"), grid = card.parentElement, n = cols(), list = inSection(w.section), from = laid(list).get(w.id), box = grid.getBoundingClientRect(), cell = (box.width + GAP) / n;
  const grip = e.currentTarget, x0 = e.clientX, y0 = e.clientY, off = scrollY;
  let at = from, over = null, moved = false;
  grip.setPointerCapture(e.pointerId);
  const move = (m) => {
    const dx = m.clientX - x0, dy = m.clientY - y0 + scrollY - off;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    card.classList.add(sizing ? "sizing" : "moving");
    const right = Math.round(dx / cell), down = Math.round(dy / (ROW + GAP));
    if (m.clientY > innerHeight - 40) scrollBy(0, 12); else if (m.clientY < 40) scrollBy(0, -12);
    over?.classList.remove("over"); over = null;
    if (!sizing) {
      const under = document.elementsFromPoint(m.clientX, m.clientY).map((x) => x.closest("[data-section]")).find(Boolean);
      if (under && under.dataset.section !== w.section && under.dataset.section !== "All") { over = under; over.classList.add("over"); }
    }
    at = sizing ? [from[0], from[1], Math.max(1, Math.min(n - from[0], from[2] + right)), Math.max(2, Math.min(20, from[3] + down))] : [Math.max(0, Math.min(n - from[2], from[0] + right)), Math.max(0, from[1] + down), from[2], from[3]];
    show(laid(list, { id: w.id, at }));
    if (!sizing) card.style.translate = `${dx - (at[0] - from[0]) * cell}px ${dy - (at[1] - from[1]) * (ROW + GAP)}px`;
  };
  const end = (m) => {
    grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", end); grip.removeEventListener("pointercancel", end);
    card.classList.remove("moving", "sizing"); card.style.translate = "";
    over?.classList.remove("over");
    if (!moved) return;
    if (m.type === "pointercancel") show(laid(list));
    else if (over) toSection(w.id, over.dataset.section);
    else if (String(at) !== String(from)) settleAt(w.id, at); else show(laid(list));
    drawn = "";
  };
  grip.addEventListener("pointermove", move); grip.addEventListener("pointerup", end); grip.addEventListener("pointercancel", end);
}
function step(e, w) {
  const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!by) return;
  e.preventDefault();
  const [x, y, wide, high] = laid(inSection(w.section)).get(w.id), n = cols();
  settleAt(w.id, e.shiftKey ? [x, y, Math.max(1, Math.min(n - x, wide + by[0])), Math.max(2, Math.min(20, high + by[1]))] : [Math.max(0, Math.min(n - wide, x + by[0])), Math.max(0, y + by[1]), wide, high]);
  draw();
}

// ---------- drawing ----------
const press = (id, props, ...inside) => { const b = el("button", { type: "button", ...props }, ...inside); b.dataset.id = id; return b; };
const inside = (f) => { try { return [SHAPES[f.data.shape](f.data)].flat(); } catch { return [el("p", {}, "This widget cannot be drawn. What came is not in a form the board knows.")]; } };
const titleOf = (w, f) => f?.data?.title || w.title || w.id;
function card(w, folder, alone) {
  const f = state.feeds[w.id], now = going(w, f, folder), old = f && late(f), title = titleOf(w, f), has = f && f.data;
  const more = menu === w.id && !alone, grip = !alone && press("g-" + w.id, { className: "grip", title: "Drag to move it", ariaLabel: `Move ${title}. The arrow keys move it, and with Shift they size it.`, onkeydown: (e) => step(e, w) }, "⠿");
  const top = el("header", {}, grip, el("h3", {}, title), !alone && press("m-" + w.id, { className: "more", ariaLabel: "More for " + title, ariaExpanded: String(more), onclick: () => { menu = more ? null : w.id; draw(); } }, "⋯"));
  if (!alone) top.onpointerdown = (e) => { if (!e.target.closest(".more")) drag(e, w, false); };
  const acts = now && [now.agent && (now.need || now.stuck) && press("o-" + w.id, { className: now.need ? "main" : "", onclick: () => open(now.agent.key, { beside: true }) }, "Open " + now.agent.name), now.stuck && press("a-" + w.id, { onclick: () => again(w, f) }, "Send it again")];
  const made = el("article", { className: `${old || f?.problem ? "old" : ""} ${has ? "" : "coming"} ${now?.busy ? "busy" : ""}` }, top,
    more ? options(w, title) : has ? el("div", { className: "in" }, inside(f)) : el("div", { className: "in wait" }, now?.busy && el("div", { className: "bones", ariaHidden: "true" }, el("i"), el("i"), el("i")), el("p", { role: "status" }, now ? now.words : f?.problem || "Nothing has come for it yet."), now && !now.busy && el("div", { className: "acts" }, acts), !now && el("div", { className: "acts" }, press("a-" + w.id, { onclick: () => again(w, f) }, "Send it again"))),
    has && f.problem && el("p", { className: "why" }, f.problem),
    has && now && el("p", { className: "why", role: "status" }, now.words + " ", acts),
    has && el("footer", {}, el("span", { className: "quiet" }, f.from ? `${f.from}, ${age(f.at)}` : age(f.at)), (old || f.problem) && el("b", { className: "badge" }, "Old"), f.made_up && el("b", { className: "badge" }, "Made up"),
      folder === here() && !now?.busy && press("r-" + w.id, { ariaLabel: "Refresh " + title, title: "Sends its agent for new numbers", onclick: () => again(w, f) }, "Refresh")),
    !alone && el("i", { className: "corner", title: "Drag to size it", onpointerdown: (e) => drag(e, w, true) }));
  made.dataset.w = w.id;
  return made;
}
function options(w, title) {
  const into = el("input", { value: w.section, maxLength: 40, ariaLabel: "Section of " + title });
  into.dataset.id = "i-" + w.id;
  const done = () => { menu = null; toSection(w.id, into.value.trim()); draw(); };
  into.onkeydown = (e) => { if (e.key === "Enter") done(); };
  return el("div", { className: "in options" }, el("label", {}, "Section", el("span", { className: "row" }, into, press("d-" + w.id, { onclick: done }, "Move"))),
    press("p-" + w.id, { onclick: () => { menu = null; pane(w.id); draw(); } }, "Open it as a small pane"),
    press("x-" + w.id, { onclick: () => { menu = null; save({ widgets: widgetsIn(here()).filter((x) => x.id !== w.id) }); tell(`${title} is off the board. "Bring one in" has it.`); draw(); } }, "Take it off the board"));
}
// What another project's board has, and what is saved and on no board.
function others() {
  const own = new Set(widgetsIn(here()).map((w) => w.id)), seen = new Set(), out = [];
  for (const folder of Object.keys(state.kept).filter((k) => k !== here())) for (const w of widgetsIn(folder)) if (state.feeds[w.id]?.data) { seen.add(w.id); if (!own.has(w.id)) out.push({ w, from: state.kept[folder].name }); }
  for (const [id, f] of Object.entries(state.feeds)) if (f.data && !own.has(id) && !seen.has(id)) out.push({ w: { id, title: f.data.title, section: f.data.section }, from: "On no board" });
  return out;
}
const bring = ({ w }) => { save({ widgets: [...widgetsIn(here()), { id: w.id, wish: w.wish || "", title: titleOf(w, state.feeds[w.id]), section: String(w.section || "Mine").slice(0, 40), at: {} }] }); draw(); };

function alone() {
  const folder = Object.keys(state.kept).find((k) => widgetsIn(k).some((w) => w.id === state.part)), w = folder && widgetsIn(folder).find((x) => x.id === state.part);
  root.className = "alone";
  bar.hidden = maker.hidden = shelf.hidden = true;
  board.replaceChildren(w ? card(w, folder, true) : el("p", { className: "quiet" }, "This widget is on no board now. You can close this pane."));
}
function draw() {
  if (held) { waits = true; return; }
  const at = document.activeElement?.dataset?.id, back = () => { if (at) [...root.querySelectorAll("[data-id]")].find((x) => x.dataset.id === at)?.focus(); };
  if (state.kept_problem) { bar.hidden = maker.hidden = shelf.hidden = true; board.replaceChildren(el("p", {}, state.kept_problem)); return; }
  if (!state.feeds || !state.kept) { board.replaceChildren(el("p", { className: "quiet" }, "Reading your widgets.")); return; }
  const folder = here(), list = folder ? widgetsIn(folder) : [], look = JSON.stringify([folder, state.part, list, state.feeds, section, making, bringing, menu, cols(), state.agents.map((a) => [a.key, a.name, a.in, a.state]), [...unsent], [...sending].map(([id, at]) => [id, Date.now() - at > ASKED_AFTER]), Math.floor(Date.now() / 60e3), state.part ? state.kept : 0, list.map((w) => going(w, state.feeds[w.id], folder)?.words)]);
  if (look === drawn) return;
  drawn = look;
  if (state.part) { alone(); return; }
  if (!folder) { bar.hidden = maker.hidden = shelf.hidden = true; board.replaceChildren(el("div", { id: "empty" }, el("h2", {}, "No project is open yet"), el("p", {}, "Start an agent in a project. Each project has a board of its own."))); return; }
  const names = [...new Set(list.map((w) => w.section))], more = others(), form = making || (!list.length && !bringing);
  if (section !== "All" && !names.includes(section)) section = "All";
  bar.hidden = false;
  bar.replaceChildren(el("b", { className: "of quiet" }, state.front.name), el("div", { className: "tabs", role: "group", ariaLabel: "Sections" }, names.length > 1 && ["All", ...names].map((n) => { const b = press("s-" + n, { ariaPressed: String(n === section), onclick: () => { section = n; draw(); } }, n); b.dataset.section = n; return b; })),
    ...(more.length || bringing ? [press("bring", { ariaExpanded: String(bringing), onclick: () => { bringing = !bringing; making = false; draw(); } }, bringing ? "Close" : `Bring one in (${more.length})`)] : []),
    ...(list.length || bringing ? [press("make", { className: making ? "" : "main", ariaExpanded: String(making), onclick: () => { making = !making; bringing = false; if (section !== "All") place.value = section; draw(); if (making) wish.focus(); } }, making ? "Close" : "Add a widget")] : []));
  fill();
  maker.hidden = !form;
  if (!told.textContent || told.dataset.of !== folder) { told.dataset.of = folder; told.textContent = crew().length ? FIRST : "Start an agent in this project first. Then it can build a widget."; }
  shelf.hidden = !bringing;
  if (bringing) shelf.replaceChildren(el("h2", {}, "Bring one in"), ...(more.length ? more.map((o) => el("div", { className: "one" }, el("b", {}, titleOf(o.w, state.feeds[o.w.id])), el("span", { className: "quiet" }, o.from), press("b-" + o.w.id, { ariaLabel: "Bring in " + titleOf(o.w, state.feeds[o.w.id]), onclick: () => bring(o) }, "Bring in"))) : [el("p", { className: "quiet" }, "There are no others.")]));
  board.replaceChildren(...(list.length ? names.filter((n) => section === "All" || n === section).map((n) => {
    const mineOf = inSection(n), places = laid(mineOf), grid = el("div", { className: "cards", style: `grid-template-columns:repeat(${cols()},minmax(0,1fr))` }, mineOf.map((w) => { const c = card(w, folder); c.style.gridArea = area(places.get(w.id)); return c; }));
    const made = el("section", {}, names.length > 1 && el("h2", {}, n), grid);
    made.dataset.section = n;
    return made;
  }) : bringing ? [] : [el("p", { className: "quiet", id: "empty" }, "This board is empty. It is for this project alone, and fills up with the widgets you ask for.")]));
  back();
}
addEventListener("pointerdown", () => { held = true; });
for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => setTimeout(() => { held = false; if (waits) { waits = false; draw(); } }));
new ResizeObserver(() => draw()).observe(root);
setInterval(draw, 5e3);
on((now) => {
  const was = here();
  state = now;
  if (was !== here()) { section = "All"; place.value = ""; making = bringing = false; menu = null; mine = null; tell(""); told.textContent = ""; }
  settle();
  draw();
});
