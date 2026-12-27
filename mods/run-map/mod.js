// A map of each project's run: the lead first, whoever works for it beside it, and their helpers beside them.
// The line to an agent moves while it works and is orange when it needs you. A dot is one step of the plan.
const { on, el, open } = lillignode;
const WORDS = { need: "Needs you", work: "Working", done: "Done", idle: "Idle", start: "Starting", stop: "Stopped", exit: "Ended", unknown: "Does not say what it is doing" };
const page = document.getElementById("mod");

// What the map shows of one agent.
const stop = (a, cards, steps) => {
  const card = cards.find((c) => c.agent === a.key), state = card ? "need" : a.state, mine = steps.filter((s) => s.agent === a.key && s.state !== "dropped");
  const now = mine.find((s) => s.state === state) || mine.find((s) => s.state !== "done") || mine.at(-1);
  const says = (state === "need" && (a.question || (card && card.title))) || (now && now.words) || WORDS[state] || a.words;
  return { key: a.key, name: a.name, kind: a.kind, state, says, beads: mine.map(({ state: is, words }) => ({ is, words })) };
};

// Each project as a tree. An agent stands under the one it helps, and every other one under the project's lead.
function trees({ agents, cards, plan }) {
  return [...new Set(agents.map((a) => a.project))].map((name) => {
    const here = agents.filter((a) => a.project === name), p = plan.find((one) => one.project === name) || { goal: "", steps: [] };
    const lead = here.find((a) => a.lead), over = (a) => here.find((b) => b.key === a.helps && b !== a) || (a !== lead && lead) || null, placed = new Set();
    const branch = (a) => { placed.add(a); return { ...stop(a, cards, p.steps), under: here.filter((b) => over(b) === a && !placed.has(b)).map(branch) }; };
    const tops = here.filter((a) => !over(a)).map(branch);
    // Two that say they help each other have no top: they are shown side by side.
    for (const a of here) if (!placed.has(a)) tops.push(branch(a));
    const later = p.steps.filter((s) => !s.agent && !["done", "dropped"].includes(s.state)).map((s) => s.words);
    if (later.length) tops[0].under.push({ key: "later", name: "Still to come", state: "later", kind: String(later.length), says: later.join(", "), beads: [], under: [] });
    return { name, goal: p.goal, tops };
  });
}

const draw = ({ under, ...a }, from) => {
  const words = [el("b", {}, el("span", {}, a.name), el("span", { className: "quiet" }, a.kind)), el("p", { className: a.state === "need" || a.state === "work" ? a.state : "quiet" }, a.says),
    a.beads.length > 0 && el("div", { className: "beads" }, a.beads.map((s) => el("i", { className: s.is, title: s.words })))];
  const props = { className: "stop " + a.state, title: a.says };
  const box = a.key === "later" ? el("div", props, words) : el("button", { ...props, onclick: () => open(a.key) }, words);
  Object.assign(box.dataset, { key: a.key, from: from === undefined ? "" : from, state: a.state });
  return el("div", { className: "branch" }, box, under.length > 0 && el("div", { className: "under" }, under.map((b) => draw(b, a.key))));
};

// The lines, by where the boxes stand now: across to a box beside, or down and in to a box below.
function lines() {
  for (const map of page.querySelectorAll(".map")) {
    const at = map.getBoundingClientRect(), svg = map.querySelector("svg"), boxes = [...map.querySelectorAll(".stop")];
    svg.replaceChildren(...boxes.filter((b) => b.dataset.from).map((b) => {
      const f = boxes.find((o) => o.dataset.key === b.dataset.from).getBoundingClientRect(), t = b.getBoundingClientRect(), y = t.top + t.height / 2 - at.top, x = t.left - at.left;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path"), beside = t.left >= f.right, fx = (beside ? f.right : f.left + 12) - at.left, fy = beside ? f.top + f.height / 2 - at.top : f.bottom - at.top;
      path.setAttribute("d", beside ? `M${fx} ${fy}C${(fx + x) / 2} ${fy} ${(fx + x) / 2} ${y} ${x} ${y}` : `M${fx} ${fy}V${y - 8}Q${fx} ${y} ${fx + 8} ${y}H${x}`);
      path.setAttribute("class", b.dataset.state);
      return path;
    }));
  }
}
new ResizeObserver(lines).observe(page);

let shown = "";
on((state) => {
  const now = trees(state), text = JSON.stringify(now);
  if (text === shown) return;
  shown = text;
  const focused = document.activeElement.dataset.key;
  page.replaceChildren(...(now.length ? now.map((p) => el("section", {}, el("h2", {}, p.name), p.goal && el("p", { className: "quiet" }, p.goal),
    el("div", { className: "map" }, document.createElementNS("http://www.w3.org/2000/svg", "svg"), el("div", { className: "tops" }, p.tops.map((a) => draw(a)))))) : [el("p", { className: "quiet" }, "Start an agent, and it is put on the map.")]));
  const again = focused && page.querySelector(`button[data-key="${focused}"]`);
  if (again) again.focus();
  lines();
});
