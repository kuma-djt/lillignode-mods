// The pages an agent saves in the project's `previews` folder, live beside it. Each folder in there is one
// question, and each page in it one answer to choose from: previews/pricing/a-cards.html, b-table.html.
const { on, el, stage, send, keep } = lillignode;
const FOLDER = "previews", MOST_BOXES = 4, COMPUTER = 1024, PHONE = 390, NEW_FOR = 60000;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Notes that can be tried on the page at once. Any other words wait for the agent.
const TRIES = { bigger: /big|larg|grow/i, smaller: /small|shrink|tin(y|ier)/i, rounder: /round|soft/i, bolder: /bold|heav|strong/i };

let state = null, question = null, current = null, side = null, wide = null, editing = false, asking = false, part = null;
let to = null, busy = false, words = "";
const boxes = new Map(); // each page that is shown, by its path
let changes = []; // what the person wants changed and has not sent yet: {project, page, path, text, fill, words, colour, note}
const picked = new Map(); // a pick just made, until the state has it: by project and question

// ---------- what there is ----------
const nameOf = (file) => { const name = file.replace(/\.html?$/i, "").replace(/^[a-z0-9][-_ ](?=.)/i, "").replace(/[-_]+/g, " ").trim(); return name ? name[0].toUpperCase() + name.slice(1) : file; };
// The questions, newest first, each with its pages. A page may have a folder of its own, with an index.html.
const questionsIn = (files) => {
  const all = new Map();
  for (const f of files) {
    const way = f.path.split("/"), in_ = way.length > 1 ? way[0] : "";
    if (!all.has(in_)) all.set(in_, { id: in_, name: in_ ? nameOf(in_) : "Pages", changed: 0, pages: [], files: [] });
    const q = all.get(in_);
    q.files.push(f); q.changed = Math.max(q.changed, f.changed || 0);
    const own = way.slice(in_ ? 1 : 0), whole = own.length === 2 && /^index\.html?$/i.test(own[1]);
    if (/\.html?$/i.test(f.path) && (own.length === 1 || whole)) q.pages.push({ path: f.path, name: nameOf(own[0]), folder: whole ? way.slice(0, -1).join("/") + "/" : "" });
  }
  for (const q of all.values()) {
    // A page is as new as the newest thing it may use: its own folder, or what lies beside it that is no page.
    for (const [i, p] of q.pages.entries()) {
      p.letter = LETTERS[i] || String(i + 1);
      p.changed = Math.max(...q.files.filter((f) => f.path === p.path || (p.folder ? f.path.startsWith(p.folder) : !q.pages.some((x) => x.path === f.path || (x.folder && f.path.startsWith(x.folder))))).map((f) => f.changed || 0));
    }
  }
  return [...all.values()].filter((q) => q.pages.length).sort((a, b) => b.changed - a.changed);
};
const project = () => (state && state.front ? state.front.id : null);
// Two projects may have a page of the same name.
const changesOn = (page) => changes.filter((c) => c.project === project() && c.page === page);
const questions = () => (state && state.pages ? questionsIn(state.pages.files) : []);
const now = () => { const all = questions(); return all.find((q) => q.id === question) || all[0] || null; };
const keptFor = (id) => (state.kept && state.kept[id] && state.kept[id].value) || {};
const pickOf = (q) => { const key = project() + "/" + q.id; return picked.has(key) ? picked.get(key) : (keptFor(project()).picks || {})[q.id] || null; };
const crew = () => state.agents.filter((a) => a.in === project());
const sendsTo = () => crew().find((a) => a.key === to) || crew().find((a) => a.lead) || crew()[0] || null;
const roomy = () => document.body.clientWidth >= 560;
// A phone, by touch: one page at a time there, as wide as the phone until the person says otherwise.
const phone = () => !roomy() && matchMedia("(hover: none)").matches;
const many = () => !phone() && (side ?? roomy());
const asWide = () => wide ?? !phone();

// ---------- what stands there for good ----------
const said = el("p", { id: "said", role: "status" });
const more = el("p", { className: "quiet", hidden: true });
const say = (text) => { said.textContent = text; };
const bar = el("div", { id: "bar" }), tabs = el("div", { id: "tabs", className: "seg", role: "group", ariaLabel: "Which page" }), room = el("div", { id: "room" }), panel = el("div", { id: "panel", hidden: true }), begin = el("div", { id: "begin", hidden: true });
document.getElementById("mod").append(bar, begin, tabs, room, more, panel, said);

// Sends the agent words, and says how that went. Resolves to whether it was sent.
const tell = async (text, done) => {
  const agent = sendsTo();
  if (!agent || busy) return false;
  busy = true; draw();
  const went = await send(agent.key, text);
  busy = false;
  say(went.outcome === "sent" ? done(agent.name) : "It was not sent. " + went.words);
  draw();
  return went.outcome === "sent";
};

// ---------- the boxes ----------
const heard = (path) => (what) => {
  const box = boxes.get(path);
  if (!box) return;
  if (what.ready) { box.shown.set(changesOn(path).map(trial)); box.shown.pick(editing && path === current); }
  if (what.let_go) { edit(false); return; }
  if (what.part && editing && path === current) { part = what.part; fields(); return; }
  if (what.broke !== undefined || what.missing || what.outside) {
    const line = what.broke !== undefined ? what.broke + (what.line ? ` (${what.file || "the page"}, line ${what.line})` : "") : what.missing ? `A file it uses is not there: ${last(what.missing)}` : `It wants something from the internet, which it cannot have here: ${what.outside}`;
    if (box.wrong.length < 5 && !box.wrong.includes(line)) { box.wrong.push(line); draw(); }
  }
};
const last = (address) => { try { return decodeURIComponent(address.split(/[?#]/)[0].split("/").pop()); } catch { return address; } };
const boxFor = (p) => {
  if (boxes.has(p.path)) return boxes.get(p.path);
  const place = el("div", { className: "place" }), foot = el("footer"), wrong = el("div", { className: "wrong", hidden: true }), root = el("article", {}, el("div", { className: "frame" }, place), wrong, foot);
  const box = { root, place, foot, wrongs: wrong, wrong: [], changed: p.changed, fresh: false, shown: stage(place, { file: p.path, on: heard(p.path) }) };
  boxes.set(p.path, box);
  return box;
};
const drop = (path) => { const box = boxes.get(path); box.shown.remove(); box.root.remove(); boxes.delete(path); };
const again = (path) => { const box = boxes.get(path); box.wrong = []; box.shown.reload(); };

// ---------- drawing ----------
// Buttons are made again only when what they say changed, so that one being pressed is not taken away.
const fill = (at, key, make) => { if (at.dataset.key === key) return; at.dataset.key = key; at.replaceChildren(...make().filter(Boolean)); };
const choice = (name, is, onclick) => el("button", { onclick, ariaPressed: String(is) }, name);

function draw() {
  if (!state) return;
  const q = now(), all = questions(), agent = sendsTo();
  if (q && !q.pages.some((p) => p.path === current)) { const mine = pickOf(q); current = (q.pages.find((p) => p.path === mine) || q.pages[0]).path; if (editing) edit(false); }
  // Changing a part on a phone, there is room for the page and what can be changed, and nothing else.
  const alone = editing && phone();
  document.getElementById("mod").className = alone ? "alone" : "";
  const together = many() && !editing && q && q.pages.length > 1, starts = asking || !q;
  const pages = q ? (together ? q.pages.slice(0, MOST_BOXES) : q.pages.filter((p) => p.path === current)) : [];
  for (const path of [...boxes.keys()]) if (!pages.some((p) => p.path === path)) drop(path);

  fill(bar, JSON.stringify([!q, together, phone(), asWide(), editing, asking, busy, q && q.id, all.map((x) => [x.id, x.name]), agent && agent.key, crew().map((a) => [a.key, a.name]), q && q.pages.length]), () => [
    !alone && all.length > 1 && el("select", { ariaLabel: "What the pages are for", onchange: (e) => { question = e.target.value; current = null; edit(false); } }, all.map((x) => el("option", { value: x.id, selected: x.id === q.id }, x.name))),
    q && q.pages.length > 1 && !phone() && el("div", { className: "seg", role: "group", ariaLabel: "Show" }, choice("Side by side", together, () => { side = true; edit(false); }), choice("One at a time", !together, () => { side = false; draw(); })),
    q && !alone && el("div", { className: "seg", role: "group", ariaLabel: "Width" }, choice("Computer", asWide(), () => { wide = true; draw(); }), choice("Phone", !asWide(), () => { wide = false; draw(); })),
    q && el("button", { className: "edit", ariaPressed: String(editing), disabled: busy, onclick: () => edit(!editing) }, editing ? "Done changing" : "Change a part"),
    q && !alone && el("button", { ariaPressed: String(asking), onclick: () => { asking = !asking; draw(); } }, asking ? "Close" : "New pages"),
    !alone && crew().length > 1 && el("label", { className: "quiet" }, "Send to ", el("select", { ariaLabel: "Which agent to send to", onchange: (e) => { to = Number(e.target.value); draw(); } }, crew().map((a) => el("option", { value: a.key, selected: agent && a.key === agent.key }, a.name)))),
  ]);

  begin.hidden = !starts || alone;
  fill(begin, JSON.stringify([!q, asking, busy, agent && agent.key, project(), state.pages && state.pages.problem]), () => start(!q, agent));

  tabs.hidden = !q || alone || together || q.pages.length < 2;
  fill(tabs, JSON.stringify([q && q.pages.map((p) => [p.path, p.name]), current, editing]), () => (q ? q.pages.map((p) => choice(`${p.letter}. ${p.name}`, p.path === current, () => { current = p.path; edit(editing); })) : []));

  room.className = together ? "all" : "";
  room.hidden = !q;
  for (const p of pages) {
    const box = boxFor(p), mine = q && pickOf(q), isPick = mine === p.path;
    if (box.changed !== p.changed) { box.changed = p.changed; box.fresh = true; again(p.path); clearTimeout(box.old); box.old = setTimeout(() => { box.fresh = false; draw(); }, NEW_FOR); }
    box.shown.show({ file: p.path, width: asWide() ? Math.max(COMPUTER, box.place.clientWidth) : PHONE });
    box.root.className = (asWide() ? "" : "phone") + (mine && !isPick ? " left" : "");
    box.wrongs.hidden = !box.wrong.length;
    fill(box.wrongs, JSON.stringify([box.wrong, busy, agent && agent.key]), () => [el("b", {}, "Something in this page does not work"), ...box.wrong.map((line) => el("code", {}, line)), agent && el("button", { disabled: busy, onclick: () => mend(p, box) }, `Send this to ${agent.name}`)]);
    box.foot.hidden = editing;
    fill(box.foot, JSON.stringify([p.letter, p.name, isPick, !!mine, busy, together, box.fresh, agent && agent.key]), () => [
      el("b", {}, `${p.letter}. ${p.name}`, (box.fresh || isPick) && el("i", { className: "new" }, box.fresh ? "Changed" : "Your pick")),
      together && el("button", { onclick: () => { current = p.path; side = false; draw(); } }, "Open"),
      isPick ? el("button", { disabled: busy, onclick: () => unpick(q) }, "Change my pick") : agent && el("button", { className: mine ? "" : "main", disabled: busy, onclick: () => pick(q, p) }, `Pick ${p.letter}`),
    ]);
    if (box.root.parentElement !== room) room.append(box.root);
  }
  // In the order of their letters, moving none that stands right: one that is moved would start over.
  pages.forEach((p, i) => { boxes.get(p.path).root.style.order = String(i); });
  const left = together ? q.pages.length - pages.length : 0;
  more.hidden = !left;
  more.textContent = `${left} more under One at a time.`;
  panel.hidden = !editing;
}

// ---------- asking for pages ----------
const START = "What do you want to see?";
const start = (first, agent) => {
  if (state.pages === null) return [el("p", { className: "quiet" }, state.front ? "Looking for pages." : "Open a project to see its pages.")];
  const input = el("textarea", { id: "ask", rows: 3, maxLength: 2000, value: words, placeholder: "A page where a customer picks a day and orders bread", oninput: (e) => { words = e.target.value; } });
  const count = el("select", { ariaLabel: "How many" }, [1, 2, 3, 4].map((n) => el("option", { value: n, selected: n === 3 }, n === 1 ? "1 page" : `${n} to pick from`)));
  return [
    first && el("p", {}, "Say what you want to see. Your agent makes it as pages that really work, and they show up here as soon as they are saved."),
    el("label", { htmlFor: "ask" }, START), input,
    agent ? el("div", { className: "acts" }, count, el("button", { className: "main", disabled: busy, onclick: () => order(Number(count.value)) }, `Send to ${agent.name}`)) : el("p", { className: "quiet" }, "Start an agent in this project first."),
    state.pages.problem && el("p", { className: "quiet" }, state.pages.problem),
  ];
};
const order = async (n) => {
  const what = words.trim();
  if (!what) { say("Say what you want to see first."); document.getElementById("ask").focus(); return; }
  const many_ = n > 1 ? `Make ${n} pages that answer this in really different ways, so that I can pick one` : "Make one page for this";
  const text = `${many_}: ${what}\n\nSave each as one HTML file in ${FOLDER}/<a short name for this>/ in this project, named ${["a", "b", "c", "d"].slice(0, n).map((l) => `${l}-<what it is>.html`).join(", ")}. I see each one beside you as soon as it is saved, in a closed box:\n- It has to really work: buttons, forms and made-up data in the page itself.\n- Everything it uses is in that folder. Nothing from the internet, no frames and no browser storage.\n- It has to fit a phone too, and measure itself again when its size changes.\nThen stop, tell me in one line each how they differ, and wait for my pick. Change nothing else in the project.`;
  if (await tell(text, (name) => `Sent to ${name}. Each page shows up here once it is saved.`)) { if (words.trim() === what) words = ""; asking = false; begin.dataset.key = ""; draw(); }
};

// ---------- picking ----------
const store = async (id, q, path) => {
  const before = keptFor(id), picks = { ...before.picks };
  delete picks[q.id];
  if (path) picks[q.id] = path;
  picked.set(id + "/" + q.id, path);
  draw();
  const went = await keep(id, { ...before, picks });
  if (went.outcome !== "sent") say(`${said.textContent} It is not remembered for later. ${went.words}`);
};
const pick = async (q, p) => {
  const id = project(), others = q.pages.length > 1 ? " Leave the other pages in that folder as they are." : "";
  if (await tell(`I pick ${p.letter}, "${p.name}": ${FOLDER}/${p.path}. Carry on with that one.${others}`, (name) => `You picked ${p.letter}. ${name} carries on with it.`)) { if (project() === id) current = p.path; store(id, q, p.path); }
};
const unpick = (q) => { say("No page is picked now. Your agent hears of it when you pick again."); store(project(), q, null); };
const mend = async (p, box) => {
  const lines = box.wrong.map((line) => `- ${line}`).join("\n");
  await tell(`Something in ${FOLDER}/${p.path} does not work:\n${lines}\n\nFix it in that file. It runs in a closed box: everything it uses has to be in its folder, with nothing from the internet.`, (name) => `Sent to ${name}. The page is read again once it is saved.`);
};

// ---------- changing a part ----------
const trial = (c) => ({ path: c.path, words: c.words, colour: c.colour, fill: c.fill, does: Object.keys(TRIES).filter((name) => c.note && TRIES[name].test(c.note)) });
const saysOf = (c) => [c.words !== undefined && `words to ${JSON.stringify(c.words)}`, c.colour && `${c.fill ? "background" : "color"} to ${c.colour}`, c.note && c.note].filter(Boolean).join("; ");
// Where a part is, only when it reads as that: the page says it, and the person is not shown it.
const PLACE = /^(#[\w-]+|[a-z][a-z0-9-]*)(:nth-of-type\(\d+\))?$/;
const placeOf = (c) => (c.path.length <= 300 && c.path.split(" > ").every((one) => PLACE.test(one)) ? `, at \`${c.path}\`` : "");
const mineNow = () => changesOn(current).filter(saysOf);
function edit(is) {
  editing = is; part = null;
  draw();
  for (const [path, box] of boxes) box.shown.pick(is && path === current);
  if (is) say("");
  fields();
}
const change = (what) => {
  let c = changesOn(current).find((x) => x.path === part.path);
  if (!c) changes.push(c = { project: project(), page: current, path: part.path, text: part.text || part.tag, fill: part.fill });
  Object.assign(c, what);
  if (!("note" in what)) boxes.get(current).shown.set([{ ...trial(c), does: [] }]);
  list();
};
const listed = el("ul"), sends = el("div", { className: "acts" });
function list() {
  const mine = mineNow(), agent = sendsTo();
  listed.replaceChildren(...mine.map((c) => el("li", {}, el("span", {}, el("b", {}, c.text), " ", saysOf(c)), el("button", { ariaLabel: `Take back the change to ${c.text}`, onclick: () => { changes = changes.filter((x) => x !== c); if (part && part.path === c.path) part = null; again(current); fields(); } }, "Take back"))));
  sends.replaceChildren(...(mine.length && agent ? [el("button", { className: "main", disabled: busy, onclick: sendChanges }, `Send ${mine.length === 1 ? "1 change" : mine.length + " changes"} to ${agent.name}`)] : []));
}
// The part that was pressed, with what can be changed about it.
function fields() {
  if (!editing) return;
  if (!part) panel.replaceChildren(el("p", {}, "Press any part of the page. Its own buttons are off until you are done."), listed, sends);
  else {
    const c = changesOn(current).find((x) => x.path === part.path) || {}, colour = c.colour || part.colour || "#000000", swatches = el("div", { className: "swatches", role: "group", ariaLabel: part.fill ? "Background" : "Color" });
    const any = el("input", { type: "color", value: colour, ariaLabel: "Any color", oninput: (e) => { change({ colour: e.target.value }); mark(e.target.value); } });
    const mark = (is) => { for (const b of swatches.querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.colour === is); };
    swatches.append(...part.colours.map((one) => { const b = el("button", { ariaLabel: one, title: one, onclick: () => { change({ colour: one }); any.value = one; mark(one); } }); b.dataset.colour = one; b.style.background = one; return b; }), any);
    mark(colour);
    panel.replaceChildren(
      el("p", { className: "quiet" }, `You pressed ${part.text ? JSON.stringify(part.text) : "a part with no words"}`),
      el("div", { className: "fields" },
        part.words !== null && el("label", { className: "grow" }, "Words", el("input", { value: c.words ?? part.words, maxLength: 500, oninput: (e) => change({ words: e.target.value }) })),
        el("div", { className: "one" }, part.fill ? "Background" : "Color", swatches),
        el("label", { className: "grow" }, "Or say what you want", el("input", { id: "note", value: c.note || "", placeholder: "Make this bigger", maxLength: 500, oninput: (e) => change({ note: e.target.value.trim() || undefined }), onkeydown: (e) => { if (e.key === "Enter" && mineNow().length) sendChanges(); } }))),
      listed, sends);
  }
  list();
}
const sendChanges = async () => {
  const mine = mineNow(), path = current, id = project(), asSent = new Map(mine.map((c) => [c, saysOf(c)]));
  const lines = mine.map((c) => `- ${JSON.stringify(c.text)}${placeOf(c)}: ${saysOf(c)}`).join("\n");
  const sent = await tell(`In ${FOLDER}/${path}, please change these parts. Each is named by its words and by where it is in the page.\n${lines}\n\nChange nothing else, and save the file.`, (name) => `Sent to ${name}. The page is read again once it is saved.`);
  if (!sent) { list(); return; }
  // What was changed again while this was on its way was not sent, and stays.
  changes = changes.filter((c) => asSent.get(c) !== saysOf(c));
  if (project() !== id) return;
  // What can be tried is on the page until the agent has saved it.
  if (boxes.has(path)) boxes.get(path).shown.set(mine.filter((c) => !changes.includes(c)).map(trial).map((c) => ({ path: c.path, does: c.does })));
  if (current !== path || mineNow().length) { list(); return; }
  edit(false);
};

let was = null;
on((s) => {
  state = s;
  if (project() !== was) { was = project(); [question, current, part, asking, to] = [null, null, null, false, null]; for (const path of [...boxes.keys()]) drop(path); if (editing) edit(false); say(""); }
  if (state.kept_problem) say(state.kept_problem);
  draw();
});
new ResizeObserver(() => draw()).observe(document.body);
