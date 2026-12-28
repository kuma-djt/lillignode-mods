// A trading desk. Everything on it comes from feeds named trading-*, one for each account.
// It cannot place an order: the ticket writes words into your agent's message box, and you send them.
// It shows practice accounts alone until Settings says real money. guide.md has the form of a feed.
const { on, el, open, draft } = lillignode;
const OLD = 15 * 60e3; // A price older than this is called old.
const money = (n, digits = 2) => (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const known = (n) => typeof n === "number" && Number.isFinite(n);
const cash = (n, digits) => known(n) ? money(n, digits) : "Not known";
const age = (at) => {
  if (!known(at)) return "at a time it did not say";
  const m = Math.floor((Date.now() - at) / 60e3);
  return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.floor(m / 60) + " h ago" : Math.floor(m / 1440) + " d ago";
};
const old = (feed) => !known(feed.at) || Date.now() - feed.at > OLD;
const change = (now, before) => {
  if (!known(now) || !known(before) || !before) return el("span", { className: "quiet" }, "Change not known");
  const by = now - before, way = by > 0 ? "up" : by < 0 ? "down" : "";
  return el("span", { className: "move " + way }, el("i", { ariaHidden: "true" }, way === "up" ? "▲" : way === "down" ? "▼" : "•"), ` ${by > 0 ? "+" : ""}${(by / before * 100).toFixed(2)}%`);
};
const svg = (tag, props, ...inside) => {
  const made = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(props)) made.setAttribute(k, v);
  made.append(...inside);
  return made;
};
const line = (values, w, h, low, high) => values.map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1) * w).toFixed(1)} ${(h - (v - low) / (high - low || 1) * h).toFixed(1)}`).join("");

let feeds = null, folder = "", agents = [], real = false, others = 0, broken = [], account = null, span = null, held = false, late = false;
const part = (name) => el("section", { id: name });
const head = part("top"), value = part("value"), hold = part("hold"), crew = part("crew"), ticket = part("ticket"), orders = part("orders"), watch = part("watch"), notes = part("notes"), trouble = part("trouble"), empty = part("empty");
const desk = el("div", { id: "desk" }, el("div", { id: "left" }, value, hold, notes), el("div", { id: "right" }, ticket, orders, watch));
document.getElementById("mod").append(head, trouble, empty, crew, desk);

// Drawn anew without losing the button the keyboard is on.
const put = (into, ...inside) => {
  const at = document.activeElement && into.contains(document.activeElement) ? document.activeElement.dataset.id : null;
  into.replaceChildren(...inside.flat().filter(Boolean));
  if (at) [...into.querySelectorAll("[data-id]")].find((b) => b.dataset.id === at)?.focus();
};
const press = (id, props, ...inside) => { const b = el("button", props, ...inside); b.dataset.id = id; return b; };

const feed = () => feeds[account];
const book = () => feed().data;
const priceOf = (sign) => [...(book().positions || []), ...(book().watch || [])].find((p) => p.sign === sign);

// The ticket keeps its own elements, so what you type stays while prices move.
const order = { side: "buy" };
const sign = el("select", { id: "t-sign", onchange: () => { limit.value = ""; begin(); } });
const count = el("input", { id: "t-count", type: "number", min: 1, step: 1, inputMode: "numeric", value: 1, oninput: sum });
const kind = el("select", { id: "t-kind", onchange: () => { begin(); } }, el("option", { value: "limit" }, "At my price or better"), el("option", { value: "market" }, "At whatever the price is"));
const limit = el("input", { id: "t-limit", type: "number", min: 0, step: .01, inputMode: "decimal", oninput: sum });
const limitRow = el("label", {}, "My price", limit);
const who = el("select", { id: "t-who" });
const total = el("p", { id: "total", role: "status" });
const write = el("button", { className: "main", onclick: send });
const sides = ["buy", "sell"].map((s) => el("button", { onclick: () => { order.side = s; sum(); } }, s === "buy" ? "Buy" : "Sell"));
const form = el("div", { id: "form" },
  el("div", { className: "tabs" }, sides), el("label", {}, "What", sign),
  el("div", { className: "two" }, el("label", {}, "Shares", count), limitRow), el("label", {}, "Price", kind), el("label", {}, "Agent", who), total, write);
const formWhy = el("p", { className: "quiet" });
ticket.append(el("h2", {}, "Order ticket"), form, formWhy);

// An order typed for one account is never left standing in another.
function clear() { count.value = 1; limit.value = ""; order.side = "buy"; }
function begin() {
  const p = priceOf(sign.value);
  if (!limit.value && p && known(p.price)) limit.value = p.price.toFixed(2);
  sum();
}
function wrong() {
  const n = Number(count.value), p = priceOf(sign.value), each = kind.value === "limit" ? Number(limit.value) : p && p.price;
  if (!p) return "Choose what to trade.";
  if (!Number.isInteger(n) || n < 1) return "Shares has to be a whole number, 1 or more.";
  if (kind.value === "limit" && !(each > 0)) return "Give a price above zero.";
  const have = (book().positions || []).find((x) => x.sign === p.sign)?.shares || 0;
  if (order.side === "sell" && n > have) return `You have ${have} of ${p.sign}, so you cannot sell ${n}.`;
  if (order.side === "buy" && known(book().cash) && known(each) && n * each > book().cash) return `That is ${money(n * each)}, and you have ${money(book().cash)} in cash.`;
  if (!agents.length) return "Start an agent to hand this to.";
  return "";
}
function sum() {
  sides.forEach((b, i) => b.setAttribute("aria-pressed", (i ? "sell" : "buy") === order.side));
  limitRow.hidden = kind.value !== "limit";
  if (!feeds || !feeds[account] || !book().orders) return;
  const no = wrong(), p = priceOf(sign.value), each = kind.value === "limit" ? Number(limit.value) : p && p.price;
  write.disabled = !!no;
  write.textContent = real ? "Write the order, for real money" : "Write the order";
  total.textContent = no || (known(each) ? `About ${money(each * count.value)}${old(feed()) ? `, by a price from ${age(feed().at)}` : ""}. ` : "The price is not known. ") + "Nothing is sent or bought by this button.";
}
function send() {
  if (wrong()) return;
  const n = Number(count.value), b = book();
  draft(Number(who.value), `In my ${feed().from} account "${b.name}" (${b.practice ? "practice" : "real"} money), get an order ready: ${order.side} ${n} ${n === 1 ? "share" : "shares"} of ${sign.value}, ${kind.value === "limit" ? `limit ${money(Number(limit.value))}` : "at the market price"}, good for today only. Check the price and my cash again, and show me the order and any warning from ${feed().from}. Do not place it until I answer yes to that.`);
  total.textContent = "Written in the agent's message box. Read it there and send it.";
}

function drawTop() {
  const names = Object.keys(feeds), f = feed();
  put(head, el("div", { className: "tabs", role: "group", ariaLabel: "Account" }, names.map((n) => press(n, { ariaPressed: String(n === account), onclick: () => { account = n; clear(); span = null; draw(); begin(); } }, feeds[n].data.name || n))),
    el("p", { id: "from" }, el("b", { className: "badge" + (real ? " real" : "") }, real ? "Real money" : "Practice money"), f.made_up && el("b", { className: "badge" }, "Made-up numbers"),
      el("span", { className: "quiet" }, `From ${f.from}, ${age(f.at)}`), old(f) && el("b", { className: "badge real" }, "Old prices"), f.problem && el("span", {}, f.problem)));
}
function drawCrew() {
  put(crew, agents.map((a) => press("a" + a.key, { className: "who", title: "Open " + a.name, onclick: () => open(a.key, { beside: true }) },
    el("i", { className: "dot " + a.state }), el("b", {}, a.name), el("span", { className: a.state === "need" ? "need" : a.state === "work" ? "work" : "quiet" }, a.state === "need" ? "Needs you" : a.words || { work: "Working", done: "Done", idle: "Ready" }[a.state] || "Status not known"))));
}
function drawValue() {
  const b = book(), spans = Object.keys(b.history || {}).filter((s) => b.history[s].length > 1);
  if (!spans.includes(span)) span = spans[0];
  const points = b.history?.[span] || [], first = points[0], last = points.at(-1);
  const plot = el("div", { id: "plot", className: points.length < 2 ? "none" : "" });
  put(value, el("div", { id: "worth" }, el("div", {}, el("h2", {}, "Account value"), el("strong", {}, cash(b.value)), el("p", {}, change(b.value, first && first[1]), el("span", { className: "quiet" }, span ? " " + said(span) : ""))),
    el("dl", {}, el("div", {}, el("dt", {}, "Cash"), el("dd", {}, cash(b.cash))), el("div", {}, el("dt", {}, "Invested"), el("dd", {}, known(b.value) && known(b.cash) ? money(b.value - b.cash) : "Not known")))),
    plot, spans.length > 1 && el("div", { className: "tabs", role: "group", ariaLabel: "How far back" }, spans.map((s) => press("s" + s, { ariaPressed: String(s === span), onclick: () => { span = s; drawValue(); } }, s === "day" ? "Today" : "This " + s))));
  if (points.length < 2) return plot.append(el("p", { className: "quiet" }, "No history came with this account."));
  const w = Math.max(160, plot.clientWidth), h = plot.clientHeight, side = 58, wide = w - side, all = points.map((p) => p[1]), low = Math.min(...all), high = Math.max(...all), room = (high - low) * .12 || 1, a = low - room, z = high + room;
  const y = (v) => h - (v - a) / (z - a) * h, d = line(all, wide, h, a, z);
  const pic = svg("svg", { width: w, height: h, role: "img", "aria-label": `Account value ${said(span)}: from ${money(first[1])} to ${money(last[1])}, lowest ${money(low)}, highest ${money(high)}` });
  for (const v of [low, high]) { const t = svg("text", { x: wide + 8, y: y(v) + 4 }); t.textContent = money(v, 0); pic.append(svg("line", { x1: 0, x2: wide, y1: y(v), y2: y(v), class: "grid" }), t); }
  const cross = svg("line", { y1: 0, y2: h, class: "cross", visibility: "hidden" }), dot = svg("circle", { r: 4, cx: wide, cy: y(last[1]), class: "end" }), tip = el("p", { id: "tip", hidden: true });
  pic.append(svg("path", { d: `${d}L${wide} ${h}L0 ${h}Z`, class: "wash" }), svg("path", { d, class: "line" }), cross, dot);
  plot.append(pic, tip);
  plot.onpointermove = (e) => {
    const i = Math.max(0, Math.min(points.length - 1, Math.round((e.clientX - plot.getBoundingClientRect().left) / wide * (points.length - 1)))), x = i / (points.length - 1) * wide;
    cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("visibility", "visible"); dot.setAttribute("cx", x); dot.setAttribute("cy", y(points[i][1]));
    tip.textContent = `${points[i][0]}  ${money(points[i][1])}`; tip.hidden = false; tip.style.left = Math.max(0, Math.min(w - 170, x - 60)) + "px";
  };
  plot.onpointerleave = () => { cross.setAttribute("visibility", "hidden"); dot.setAttribute("cx", wide); dot.setAttribute("cy", y(last[1])); tip.hidden = true; };
}
const said = (s) => s === "day" ? "today" : "this " + s;
const spark = (values) => {
  if (!values || values.length < 2) return "";
  return svg("svg", { width: 72, height: 22, "aria-hidden": "true" }, svg("path", { d: line(values, 68, 18, Math.min(...values), Math.max(...values)), transform: "translate(2 2)", class: "line" }));
};
const pick = (p) => press("p" + p.sign, { className: "name", title: `Put ${p.sign} in the ticket`, onclick: () => { sign.value = p.sign; limit.value = ""; begin(); if (book().orders) ticket.scrollIntoView({ block: "nearest" }); } }, el("b", {}, p.sign), el("span", { className: "quiet" }, p.name));
function drawLists() {
  const b = book(), cell = (cls, ...inside) => el("td", { className: cls }, ...inside);
  put(hold, el("h2", {}, "What you hold"), b.positions?.length ? el("table", {}, el("thead", {}, el("tr", {}, ["Name", "Shares", "Price", "Today", "", "Worth"].map((t, i) => el("th", { className: ["", "n far", "n", "n", "far", "n"][i] }, t)))),
    el("tbody", {}, b.positions.map((p) => el("tr", {}, cell("", pick(p)), cell("n far", known(p.shares) ? String(p.shares) : "Not known"), cell("n", cash(p.price)), cell("n", change(p.price, p.before)), cell("far", spark(p.day)), cell("n", known(p.price) && known(p.shares) ? money(p.price * p.shares) : "Not known"))))) : el("p", { className: "quiet" }, b.positions ? "Nothing yet." : "This account did not say."));
  put(orders, el("h2", {}, "Orders waiting"), !b.orders ? el("p", { className: "quiet" }, "This account cannot say.") : b.orders.length ? el("ul", {}, b.orders.map((o) => el("li", {}, el("b", {}, o.words), el("span", { className: "quiet" }, o.state)))) : el("p", { className: "quiet" }, "None."));
  put(watch, el("h2", {}, "Watching"), b.watch?.length ? el("ul", {}, b.watch.map((p) => el("li", {}, pick(p), el("span", { className: "n" }, cash(p.price)), change(p.price, p.before)))) : el("p", { className: "quiet" }, b.watch ? "Nothing yet." : "This account cannot say."));
  put(notes, b.notes?.length && [el("h2", {}, "Notes from your agents"), el("ul", {}, b.notes.map((n) => el("li", {}, el("b", {}, n.by), el("span", {}, n.words))))]);
}
function drawTicket() {
  const b = book(), can = !!b.orders, was = sign.value, chosen = who.value, all = [...(b.positions || []), ...(b.watch || [])];
  form.hidden = !can;
  formWhy.textContent = can ? "" : `${feed().from} can show this account, and cannot place orders in it.`;
  const fill = (list, options, keep) => { const key = JSON.stringify(options); if (list.dataset.key === key) return; list.dataset.key = key; list.replaceChildren(...options.map(([v, words]) => el("option", { value: v }, words))); if (options.some(([v]) => String(v) === keep)) list.value = keep; };
  fill(sign, all.map((p) => [p.sign, `${p.sign}, ${p.name}`]), was);
  fill(who, [...agents].sort((x, y) => y.lead - x.lead).map((a) => [a.key, a.name]), chosen);
  if (sign.value !== was) limit.value = "";
  if (!limit.value && document.activeElement !== limit) begin(); else sum();
}
function drawEmpty() {
  if (!feeds) return put(empty, el("p", { className: "quiet" }, "Reading your accounts."));
  const first = agents.find((a) => a.lead) || agents[0], kind = real ? "real" : "practice";
  put(empty, el("h2", {}, `No ${kind} account is connected yet`),
    others > 0 && el("p", {}, real ? "This desk is set to real money, so your practice accounts are not shown. " : "This desk is set to practice money, so your real accounts are not shown. ", "You can change that in Settings."),
    el("p", {}, "Your agent signs in to the broker. This desk only shows what the agent saves for it, and never sees a password or a key."),
    el("ol", {}, el("li", {}, "Read the guide in Settings. It says what to be careful of."), el("li", {}, `Ask an agent to connect a ${kind} account and keep this desk up to date.`), el("li", {}, "The desk fills in as soon as the first numbers arrive.")),
    first ? press("setup", { className: "main", onclick: () => draft(first.key, `Help me connect a ${kind} trading account to my Trading desk, a mod for Lillignode. First read ${folder.replace(/feeds$/, "mods/trading-desk/guide.md")}, which says how. Tell me each step before you do it, and never ask me to paste a password or a key into this chat. Connect it so that it can only read. Then keep a feed whose name starts with trading- up to date in ${folder}.`) }, "Ask " + first.name + " to set it up") : el("p", { className: "quiet" }, "Start an agent first."));
}
function draw() {
  if (held) { late = true; return; }
  const names = feeds ? Object.keys(feeds) : [];
  empty.hidden = names.length > 0; head.hidden = desk.hidden = crew.hidden = !names.length;
  put(trouble, broken.map((words) => el("p", {}, words)));
  drawCrew();
  if (!names.length) return drawEmpty();
  if (!names.includes(account)) { account = names[0]; clear(); }
  // What is not in the form this desk knows is said, and the other accounts can still be opened.
  try { drawTop(); drawTicket(); drawLists(); drawValue(); } catch {
    desk.hidden = true;
    put(trouble, el("p", {}, `The numbers in ${account} are not in the form this desk knows, so they are not shown. The guide in Settings has the form.`));
  }
}
// Nothing is made again under a finger that is down, or the press would be lost.
addEventListener("pointerdown", () => { held = true; });
for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => setTimeout(() => { held = false; if (late) { late = false; draw(); } }));
new ResizeObserver(() => { if (account && feeds?.[account] && !desk.hidden) drawValue(); }).observe(desk);
setInterval(() => { if (account && feeds?.[account] && !held && !desk.hidden) { drawTop(); sum(); } }, 30e3);
on((state) => {
  agents = state.agents;
  const was = real, all = Object.entries(state.feeds || {});
  real = state.settings.money === "real";
  folder = state.feeds_folder;
  // An account that does not say it is for practice is taken for a real one.
  const mine = all.filter(([, f]) => f.data && (f.data.practice !== true) === real);
  others = all.filter(([, f]) => f.data).length - mine.length;
  broken = all.filter(([, f]) => !f.data).map(([name, f]) => f.problem || `${name} has no numbers in it.`);
  feeds = state.feeds && Object.fromEntries(mine);
  if (real !== was) clear();
  draw();
});
