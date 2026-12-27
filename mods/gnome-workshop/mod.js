// Your agents as gnomes, a room for each project, and a cottage that rises as the project's steps are finished.
// To change it: HATS has a hat for each program, WORDS what is said under a gnome, and POSES the drawings, a letter for
// each dot. COLOURS says what each letter is.
const { on, el, open } = lillignode;

const HATS = { "Claude Code": "#C17B3E", Codex: "#6E8FBF", "Grok Build": "#8C6BA8", OpenCode: "#7F9650", "Copilot CLI": "#A64B45", Pi: "#B8A04C", Antigravity: "#5E9FA8", "Qwen Code": "#B06C8E", "Kimi Code": "#6C70B8" };
const PLAIN_HAT = "#8D8F96"; // any other program
const WORDS = { need: "Needs you", work: "Working", done: "Done", idle: "Asleep", start: "Waking up", stop: "Stopped", exit: "Gone home", unknown: "Does not say" };
const POSE = { need: "need", work: "work", done: "done", idle: "sleep", stop: "sleep", exit: "sleep" };

// ---------- the drawings ----------
const BEARD = "#F2DFB4", SKIN = "#F0C4A4", TUNIC = "#3E6E62", BOOTS = "#7A4A2A", LINE = "#6A4630", TOOL = "#9A9CA3", INK = "#111214", CREAM = "#ECECEE";
// A letter's colour: one colour, or so much of it (in hundredths) over a second one. "hat" is the gnome's own.
const COLOURS = {
  J: ["hat", 30, BEARD], I: ["hat", 58, BEARD], H: ["hat"], h: ["hat", 48, INK], D: [BEARD], d: [BEARD, 72, INK], O: [LINE],
  C: [BEARD], B: [BEARD, 88, INK], b: [BEARD, 70, "hat"], R: [SKIN, 70, BEARD], S: [SKIN], s: [SKIN, 72, "hat"],
  U: [TUNIC, 78, BEARD], T: [TUNIC], t: [TUNIC, 62, INK], M: [BOOTS, 70, BEARD], L: [BOOTS], l: [BOOTS, 62, INK], Y: ["hat", 60, BEARD],
  X: [TOOL], x: [TOOL, 66, INK], W: [BOOTS, 80, BEARD], Q: [TOOL, 50, INK], P: [CREAM], g: [INK], N: ["#E39A55"], Z: [CREAM, 60, INK],
};
const POSES = {
  stand: `
......................IJIHhhh
.....................IJJIHHhhh
....................IIHHhhLLIHh
....................IIHhhLLhIHh
...................IIHhhLL.IIhh
..................IIHHhhL..IIhh
.................IJJHHhhh..hhhh
................IJJIHHhhh..hhhh
................IJJIHHhhh..hhhh
................IJJIHHhhhL
...............IIJJHHHhhhh
...............IIJJHHHHhhhh
..............IIJJIHHHhhhhh
.............LIIJJIIHHHhhhhh
..............IIJJIHHHhhhhhL
..............IIJJIHHHhhhhhL
............IIJJJIHHHHhhhhhhL
............IIJJJIIHHHHhhhhhh
............IIJJJIIHHHHhhhhhhL
............IIJJJIIHHHHhhhhhhL
...........IIIJJJIHHHHHhhhhhhLL
........IIIIIIIIHHHHHHHHHhhhhhhhh
.......HHHHHHHHHHHHHHHHHHHhhhhhhhh
.......s.HOOOOOOOOOOOOOOOOOOOOOh
.........s.CCCCCCBBRSSSBBbbbbX..s
.......ss.sLCCCCCBRSSSSsBbbbbbL.s
..........CCCCCCCSSSSSSssbbbbbbs
..........CLCCCCCBsSSSssBbbbbbb
............CBCCCCCCOOCCCCCCbb
............BBCCCCCCCCCCCCCbbb
.............bBCCCCCCCCCCCbbB
...........T.bBCCCCCCCCCCbbBOTT
..........UTTTbBCCCCCCCbCbbb.tT
.........TTTTtTTbCbCCCCbbbT...TT
.........TTt.tTTTbbCCbbbbbTT..TT
........TTTt.TTTTOOBCbbb..tTT.tT
........TTTT.TTTTTTOTb...TTTtOTT
.........TOO...TTTTTTTttTTT.TOO
........SSSOO.LLLLYYllYYLLL...ssS
........SSssOl.lllYssYYYlll...SSS
........SSssOTTTTTTsssTTxTTTt.sSS
.........sS.OOTTTTTOOOOTTTTt...S
................TTTttttttt
.................TT

.............llllll....lllll
.............LLLLLl....llLLLl
............LLLLLLl....lLLLLLL
...........LLLLLLLl....llLLLLlL
...........LLLLLLll....llLLLLlL
...........llLLLlll....lLlLllll
`,
  work: `
....................lIJIHhhh
....................LIJJHHhhhb
...................IIHHhhLLIIh
...................IIHhhLhILIh
..................IIHHhhhhIIhh
.................IJIHhhhh.IIhh
................IJJHHhhhh.hhhh
................IJJHHhhhh.hhhh
...............IIJIHHhhhh.hhhh
...............IIJIHHhhhh
..............IIJJHHHhhhh
..............IIJJIHHHhhhh
..............IIJJIHHHhhhhL
.............IIJJIHHHhhhhhL
.............IIJJIIHHHhhhhh
.............IIJJIIHHHhhhhh
............IIJJJIHHHHhhhhhh
............IIJJJIHHHHhhhhhh
............IIJJJIHHHHhhhhhhL
............IIJJJIIHHHHhhhhhh........xxxx
...........IIIJJJIHHHHHhhhhhhL......xxXxx
........IIIIIIIIHHHHHHHHHhhhhhhhh...x.xxx
.......HHHHHHHHHHHHHHHHHHHhhhhhhh
.......s.HOOOOOOOOOOOOOOOOOOOOOWW
...........CCLLCCBBRSSSBBbbbbbLWW.....W
.......s..CCLCCCCBRSSSSsBbbbbbL.......h
.......s..CCCCCCCSSSSSSssbbbbbb.......W
..........CCCCCCCBsSSSssBbbbbbb.....HH
...........C.BCCCCCCOOCCCCCBbb.....RRSSW
.............BBCCCCCCCCCCCCBbb.....SOSSW
..........TT.BBBCCCCCCCCCCCbbB...TSSOOSs
........TUUTtTbBCCCCCBCCCCbb...tTTOSOSSs
.......TTUTTTTOBBBCCCBBCbbb...tTTTtOWSS
.......UUTTt.tTObBBbCBbbbbT...tTTTt.s
.......UUTt..tTTOCbbCBbbbbOT..tTttt.W
......TTTTT..tTTTOOBbbbBOOTT...tt
.......TTT...tTTTTTObbbTTTTTT
.....SRSS....TTxTTTTttTTTTT
.....RRSSS....LLLLYYllYYLLLL
.....SSSSs...lllllYYYYYYlll
......SSSSO.tTTTTTTTTTsslxTT
.......SS..ttTTTTTTTOOOOTTTT
...............TTTTTTTTTTtt
.................T...........T
............TTT.xO...........l
............lllll.........lllL
..........LllLLl.........llLLL
.........LLLLlll.........lLLllLLl
.........LLLLLll.........LLLLLLLLl
.........LLLLLLl.........LllLLLLLl
.........lllllll.........lllLLlLll
`,
  need: `
.......................IIHHhh
.....................IJJIHHhhh
....................IIHHhhLLIIh
...................IIHHhhLOOLIh
..................IIHHhhLOOIIhh
.................IJIHhhhLOLIIhh
................IJJHHhhhL..hhhh
................IJJHHhhhL..hhhh
...............IJJIHHhhhL..hhhh
...............IIJIHHhhhhL
..............IIJJIHHHhhhh
..............IIJJIHHHhhhh
..............IIJJIHHHhhhh
.............IIJJIIHHHhhhhhL
.............IIJJJIHHHHhhhhh
.............IIJJJIHHHHhhhhh
............IIJJJIHHHHhhhhhhL......PPPPPP
............IIJJJIIHHHHhhhhhh......PPPhPP
............IIJJJIIHHHHhhhhhh......PPPNPP
...........IIIJJJIHHHHHhhhhhhL.....PPNNPP
..........IIIJJJIIHHHHHhhhhhhh.....PPNNPP
........IIIIIIIIHHHHHHHHHhhhhhhhh..PPhPPP
.......HHHHHHHHHHHHHHHHHHHhhhhhhh..PPPPPP
.........HOOOOOOOOOOOOOOOOOOOOOhs.PPPIhPP
.........s.CCLCCCBBRSSSBBbbbbX...IHOPPPPP
.......ss.CLCCCCCBRSSSSsBLbbbbL..JHOOOP
........s.CCCCCCCSSSSSSssbbbbbb..IHOHH
..........CCCCCCCBsSSSssBbbbbbb..HHHHH
............CCCCCCCCOOCCCCCbbb.TTNNNN
............BBCCCCCCCCCCCCCbbB.TTNN
............BBCCCCCCCCCCCCbbbb.TTt
...........TTObCCCCCCCCCBCbbBOTTtt
...........TTOOBCCCCCCCBBbbbOOtTt
.........TTTT.TTbbbbCCCbbbbOOOt
.........UUT..ttTBbbBBbbBBOOT
.........TTT..TTTOObbbbBOOTTT
........TUTTt.TTTTTObbbtTTTTx
.........SOO...xTTTTt.tttxT
........SSSSO..LLLYYllYYLL
........SSSOs...llYYYYYYllxll
........SSSss.TTTTTTTTTsTTTTTt
.........ssT.stTTTTT....TTTTT
................TTTT...tTttT
........................tOOtT
..............t.........ttTtT
..............lllll.....llll
..............lLlLl....llLLLL
............LLLLlLl....llLLLLL
...........LLLLLLll....lLLLLLLl
...........LLLLLLll....llLLLLLl
...........xlllLlll.....lllllll
`,
  done: `
.......................IIHHhh
.....................IJJIHHhhh
....................IIHHhhLLIIh
...................IIHHhhLOOLIh
..................IIHHhhLOOIIhh
.................IJIHhhhLOLIIhh
................IJJHHhhhL..hhhh
................IJJHHhhhL..hhhh
...............IJJIHHhhhL..hhhh
...............IIJIHHhhhhL
..............IIJJIHHHhhhh
..............IIJJIHHHhhhh
..............IIJJIHHHhhhh
.............IIJJIIHHHhhhhhL
.............IIJJJIHHHHhhhhh
.............IIJJJIHHHHhhhhh
............IIJJJIHHHHhhhhhhL......PPPPPP
............IIJJJIIHHHHhhhhhh......PPPhPP
............IIJJJIIHHHHhhhhhh......PPPPPP
...........IIIJJJIHHHHHhhhhhhL.....PPPPOP
..........IIIJJJIIHHHHHhhhhhhh.....PPPPPP
........IIIIIIIIHHHHHHHHHhhhhhhhh..PPhPPP
.......HHHHHHHHHHHHHHHHHHHhhhhhhh..PPPOPP
.........HOOOOOOOOOOOOOOOOOOOOOhs.POPIhPP
.........s.CCLCCCBBRSSSBBbbbbX...IHOPOPPP
.......ss.CLCCCCCBRSSSSsBLbbbbL..JHOOOP
........s.CCCCCCCSSSSSSssbbbbbb..IHOHH
..........CCCCCCCBsSSSssBbbbbbb..HHHHH
............CCCCCCCCOOCCCCCbbb.TTPPPP
............BBCCCCCCCCCCCCCbbB.TTPP
............BBCCCCCCCCCCCCbbbb.TTt
...........TTObCCCCCCCCCBCbbBOTTtt
...........TTOOBCCCCCCCBBbbbOOtTt
.........TTTT.TTbbbbCCCbbbbOOOt
.........UUT..ttTBbbBBbbBBOOT
.........TTT..TTTOObbbbBOOTTT
........TUTTt.TTTTTObbbtTTTTx
.........SOO...xTTTTt.tttxT
........SSSSO..LLLYYllYYLL
........SSSOs...llYYYYYYllxll
........SSSss.TTTTTTTTTsTTTTTt
.........ssT.stTTTTT....TTTTT
................TTTT...tTttT
........................tOOtT
..............t.........ttTtT
..............lllll.....llll
..............lLlLl....llLLLL
............LLLLlLl....llLLLLL
...........LLLLLLll....lLLLLLLl
...........LLLLLLll....llLLLLLl
...........xlllLlll.....lllllll
`,
  sleep: `

....................................ZZZ
......................................Z
.....................................Z
...............................ZZZ..ZZZ
................................ZZ
...............................ZZ
...............................ZZZ
.....................LIIhhL
....................IJIHhhh........ZZZ
..................LIIJIHHhhhh.......ZZ
..................IIJJIHHHhhhh......Z
................LIIJJIIHHHhhhhh....CCC
................IIJJJIHHHHhhhhh
...............IIJJJIIHHHHhhhhhh
...............IIJJHHHHhhhhLIIIhh
..............IIJJIHHHhhhhhLLIIIhh
..............IIJJIHHHhhhhhLLOIIIhhs
.............LIIJJIIHHHhhhhhLLLIIIhh
............LIIJJJIHHHHhhhhhh...IIhh
............LIIJJJIHHHHhhhhhh
............LIIJJJIHHHHhhhhhhL
............IIJJJIIHHHHhhhhhhL
...........LIIIJJJIIHHHHhhhhhhh
..........shhHHIIIIIIIHHHIIHhhhs
.........sHIIIJJIJIHHOOOOOOHIHHHs
........sHHHOOOOOOOOOOIIHHOOOOOssh
........ssHOOOXbLhhhhHIHHHHOLbOOss
...........hHBCCRRSSsSRSSSSOHJhh
...........HHICCCCCCSSSSSSLOCBB
............HbCCCCCCBOsssLOBCB
.............bCCCCCCCBOOOOBBBB
............TTbCCCCCCCCBbCCbbB
...........TTTTTCCCCCCCCbCbbb
..........TTTTT.BBCCCCCCbbbB
..........TTt.....BbCCCCbbb...T
.........TTTt..tTTTbBCbbbbbT..T
.........TTTt..TTTTOObbbOOtTT.TT
..........TT...TxTTTOOOOOTTT.OT
.........SSSL...LLYYllYYL.L...sS
.........SSSss.l.lYYYYYYl.....SS
.........SssTs.TTTTTTTTTT.TT..SS
..........ssTTTTTTTTTOOOTTTT..T
...................tttttt
..............t.tt.....t...t
..............llll......l.l
..............LLLll....llLLL
..............LLLLL....lLLLLL
.............lLLLLLL...lLLLLLL
.............lLLLLLL...lLLLLLL
.............lllLLLL...llllLll
`,
};
const BAND = ["DDDDDDDDDDDdddddd", "DDDDDDDDDDDdddddd"]; // the lead's hat has a band

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const colour = (letter, hat) => {
  const [first, part = 100, second = INK] = COLOURS[letter].map((c) => (c === "hat" ? hat : c)), under = rgb(second);
  return `rgb(${rgb(first).map((v, i) => Math.round((v * part + under[i] * (100 - part)) / 100))})`;
};
const dots = (canvas, wide, high, at) => {
  Object.assign(canvas, { width: wide, height: high });
  const g = canvas.getContext("2d");
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { const c = at(x, y); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }
  return canvas;
};
// The stone a gnome at work is shaping, for the cottage's wall.
const stone = (x, y) => (x < 35 || x > 46 || y < 40 ? null : x === 35 || y === 51 ? "#B3A27E" : "#DCCBA2");
// `down` is the second picture of a gnome at work: the arm with the hammer, lower.
function gnome(pose, hat, lead, down) {
  const rows = POSES[pose].split("\n").slice(1), DOWN = 7;
  return dots(el("canvas"), 48, 52, (x, y) => {
    let letter = (rows[y] || "")[x];
    if (down && x > 30 && y > 18 && y < 45) letter = (rows[y - DOWN] || "")[x];
    if (lead && pose === "stand" && BAND[y - 17] && letter && letter !== ".") letter = BAND[y - 17][x - 12] || letter;
    return letter && letter !== "." ? colour(letter, hat) : pose === "work" ? stone(x, y) : null;
  });
}

// The cottage, drawn from its rules: what stands at each dot when it is finished.
const WIDE = 52, HIGH = 43;
function cottage(x, y) {
  const inside = (l, r, t, b) => x >= l && x <= r && y >= t && y <= b, middle = Math.abs(x - 26);
  if (y >= 40) return (x + (y === 41 ? 3 : 0)) % 7 ? "#6E6A66" : "#4C4946";
  if (inside(21, 31, 25, 39) && !(y === 25 && middle > 3)) return x === 29 && y === 33 ? BEARD : x % 3 ? TUNIC : "#2F544B";
  for (const left of [10, 35]) if (inside(left, left + 7, 25, 32)) return x === left || x === left + 7 || y === 25 || y === 32 ? BOOTS : "window";
  if (y >= 20 && inside(6, 46, 20, 39)) return y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 4) % 9 === 0 ? "#B3A27E" : "#DCCBA2";
  if (y >= 5 && y < 21 && middle <= (y - 3) * 1.6) return (y + (x % 4 === 0 ? 1 : 0)) % 4 === 0 ? "#7E3D37" : "#A6534B";
  if (inside(36, 41, 3, 15)) return y % 3 && x !== 38 ? "#8A8580" : "#5E5A56";
  return null;
}
const built = (done, of) => dots(el("canvas"), WIDE, HIGH, (x, y) => {
  const c = cottage(x, y);
  if (!c) return null;
  if (HIGH - y > Math.round((done / of) * HIGH)) return "rgba(236,236,238,.07)";
  return c === "window" ? (done === of ? "#FFE9A8" : "#26302F") : c;
});

// ---------- the rooms ----------
// What is drawn is kept until it is different: a gnome drawn again would drop its hammer, and the keyboard's place.
const drawn = new Map();
const keep = (id, looks, make) => {
  const was = drawn.get(id);
  if (was && was.looks === looks) return was.node;
  const node = make();
  if (was && was.node === document.activeElement) queueMicrotask(() => node.focus());
  drawn.set(id, { looks, node });
  return node;
};
// Puts these inside, in this order, and leaves alone what is there already.
const fill = (box, nodes) => {
  for (const old of [...box.children]) if (!nodes.includes(old)) old.remove();
  nodes.forEach((n, i) => { if (box.children[i] !== n) box.insertBefore(n, box.children[i] || null); });
  return box;
};

on(({ agents, cards, plan }) => {
  const person = (a) => {
    const state = cards.some((c) => c.agent === a.key) ? "need" : a.state, pose = POSE[state] || "stand", hat = HATS[a.kind] || PLAIN_HAT;
    const says = (state === "need" && (a.question || (cards.find((c) => c.agent === a.key) || {}).title)) || WORDS[state] || a.words;
    return keep("gnome " + a.key, JSON.stringify([state, a.name, a.lead, hat, says]), () => el("button", { className: "gnome " + state + (state === "stop" || state === "exit" ? " off" : ""), title: `${a.name}, ${a.kind}: ${says}`, onclick: () => open(a.key) },
      el("div", { className: "stand" }, gnome(pose, hat, a.lead), state === "work" && gnome(pose, hat, a.lead, true)), el("b", {}, a.name), el("span", { className: state === "need" || state === "work" ? state : "quiet" }, says)));
  };
  const room = (name) => {
    const p = plan.find((one) => one.project === name && one.of > 0), said = p ? (p.done === p.of ? "Finished" : `${p.done} of ${p.of} steps`) : "";
    const box = keep("room " + name, "", () => el("section", { className: "room" }, el("h2", {}, name), el("div", { className: "floor" })));
    const house = p && keep("cottage " + name, JSON.stringify([said, p.goal]), () => el("div", { className: "cottage", title: p.goal }, el("div", { className: "stand" }, built(p.done, p.of)), el("b", {}, said), el("span", { className: "quiet" }, p.goal || "The cottage")));
    fill(box.lastChild, [...(house ? [house] : []), ...agents.filter((a) => a.project === name).map(person)]);
    return box;
  };
  const rooms = [...new Set(agents.map((a) => a.project))].map(room);
  fill(document.getElementById("mod"), rooms.length ? rooms : [keep("empty", "", () => el("p", { className: "quiet" }, "Nobody is here yet. Start an agent, and its gnome walks in."))]);
});
