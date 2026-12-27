// Your agents as gnomes in a workshop seen from above, like an old role-playing game. The lead is the foreman at the top,
// six more have a cubicle each, helpers have a small desk beside whoever they help, and the rest work in the cellar.
// To change it: HATS has a hat for each program, GNOME the drawings, a letter for each dot, and COLOURS what each letter
// is. `rooms` says where everything stands, in dots.
const { on, el, open } = lillignode;

const HATS = { "Claude Code": "#C17B3E", Codex: "#6E8FBF", "Grok Build": "#8C6BA8", OpenCode: "#7F9650", "Copilot CLI": "#A64B45", Pi: "#B8A04C", Antigravity: "#5E9FA8", "Qwen Code": "#B06C8E", "Kimi Code": "#6C70B8" };
const PLAIN_HAT = "#8D8F96"; // any other program
const WORDS = { need: "Needs you", work: "Working", think: "Thinking", done: "Done", idle: "Asleep", start: "Coming in", stop: "Stopped", exit: "Gone home", unknown: "Does not say" };
const STEP = { need: "Needs you", work: "Working", done: "Done", dropped: "Dropped", stop: "Stopped", idle: "To do" };

// ---------- the gnomes ----------
const INK = "#111214", CREAM = "#ECECEE", ORANGE = "#E39A55", TEAL = "#4FB3A5", BEARD = "#F2DFB4", WOOD = "#7A5236", STONE = "#DCCBA2";
const COLOURS = { H: ["hat"], I: ["hat", 66, BEARD], h: ["hat", 58, INK], B: [BEARD], C: [BEARD], c: ["#C9B388"], S: ["#EDB592"], s: ["#C98F70"], T: ["#3E6E62"], t: ["#2C5148"], L: ["#7A4A2A"], l: ["#573419"], Y: ["#E0B65C"] };
const HAT = `
............IHh
...........IHHhh
..........IIHh.hh
..........IHHh..h
.........IIHHh
.........IIHHhh
........IIHHHhh
........IIHHHhh
.......IIIHHHHhh
.......IIHHHHHhh
......IIIHHHHHhhh
....IIIIHHHHHHHhhhh
..IIHHHHHHHHHHHHHhhhh`;
const LITTLE_HAT = `
.......Hh
......IHhh
......IHh.h
.....IIHh
.....IHHhh
....IIHHhh
...IIHHHHhh
.IIHHHHHHHhh`;
const GNOME = {
  front: HAT + `
..hhhhhhSSSSShhhhhhh
.....CCCSSSSSCCc
....sCCCCSSSCCCcs
....CCCCCCCCCCCcc
...TCCCCCCCCCCCccT
..TTTCCCCCCCCCccTTt
..TTTtCCCCCCCcctTTt
..TTt.TCCCCCccT.tTt
..SS..TTCCCccTt..SS
..SS..LLLYYLLLL..SS
......TTTTTTTTt
......TTTt.TTTt
.....LLLL..LLLLl
.....LLLL..LLLLl`,
  back: HAT + `
..hhhhhhhhhhhhhhhhhh
.....ccccccccccc
....TTTTTTTTTTTTt
...TTTTTTTTTTTTTtt
..TTTTTTTTTTTTTTTtt
..TTtTTTTTTTTTTTttt
..TTtTTTTTTTTTTTtTt
.....LLLLLLLLLLl
......TTTTTTTTt
......TTTTTTTTt
.....lLLLLLLLLLl
......l......l
......l......l
......l......l`,
  littleFront: LITTLE_HAT + `
.hhhhSSShhhh
...CCSSSCc
...CCCCCCc
..TCCCCCCcT
..TTCCCCcTt
..STLCCcLtS
...TTTTTTt
...LLL.LLl`,
  littleBack: LITTLE_HAT + `
.hhhhhhhhhhh
...ccccccc
..TTTTTTTTt
..TTTTTTTTt
..TTTTTTTTt
...LLLLLLl
...lLLLLLl
...l....l`,
};
const mix = (a, part, b) => { const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), under = rgb(b); return `rgb(${rgb(a).map((v, i) => Math.round((v * part + under[i] * (100 - part)) / 100))})`; };
const canvasOf = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
const drawings = new Map();
// One drawing of a gnome. The lead's hat has a gold band.
function gnome(pose, hat, lead) {
  const id = pose + hat + lead;
  if (!drawings.has(id)) {
    const made = canvasOf(22, 28), g = made.getContext("2d");
    GNOME[pose].split("\n").slice(1).forEach((row, y) => [...row].forEach((letter, x) => {
      if (letter === ".") return;
      const [first, part = 100, second = INK] = COLOURS[lead && y === 10 ? "Y" : letter];
      g.fillStyle = mix(first === "hat" ? hat : first, part, second);
      g.fillRect(x, y, 1, 1);
    }));
    drawings.set(id, made);
  }
  return drawings.get(id);
}

// ---------- the rooms ----------
const AISLE = 20, CELL = 88, TALL = 78, TOP = 14, ROW = TOP + 82, UNDER = 60, SPOT = 60;
// Where everything stands, for a pane this wide: three cubicles in a row and the blackboard at the side, or two in a row
// and the blackboard beside the foreman. `below` is how many work in the cellar.
function rooms(wide, below) {
  const across = wide ? 3 : 2, width = AISLE + across * CELL + (wide ? 92 : 6), floor = ROW + (6 / across) * TALL, inRow = wide ? 5 : 2;
  const cellarRows = Math.max(1, Math.ceil(below / inRow));
  return {
    wide, width, floor, height: floor + 16 + cellarRows * 66, cellarRows, inRow,
    foreman: { x: AISLE + (wide ? CELL : 0), y: TOP },
    cubicle: (i) => ({ x: AISLE + (i % across) * CELL, y: ROW + Math.floor(i / across) * TALL }),
    cellar: (i) => ({ x: AISLE + 6 + (i % inRow) * SPOT, y: floor + 16 + Math.floor(i / inRow) * 66 }),
    board: { x: AISLE + (wide ? 3 : 1) * CELL + (wide ? 6 : 2), y: 5, w: wide ? 80 : 82, h: wide ? 84 : 72 },
  };
}

// The parts that never change, drawn once.
function background(R) {
  const made = canvasOf(R.width, R.height), g = made.getContext("2d"), box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // The floor: long boards, each a little different, with their ends out of line.
  for (let y = 26; y < R.floor; y += 8) for (let x = -((y * 7) % 40), i = 0; x < R.width; x += 40, i++) {
    box(x, y, 40, 8, ["#4A3426", "#4F3828", "#463124"][(i * 5 + y) % 3]);
    box(x, y + 7, 40, 1, "#3A281D"); box(x + 39, y, 1, 7, "#3A281D"); box(x + 3, y + 3, 1, 1, "#36251B");
  }
  // The wall at the back: stone below a beam.
  for (let y = 0; y < 26; y += 6) for (let x = -((y / 6) % 2) * 7; x < R.width; x += 14) { box(x, y, 14, 6, "#3B3835"); box(x, y, 13, 5, (x + y) % 5 ? "#5A5550" : "#625C56"); }
  box(0, 0, R.width, 3, "#6B4730"); box(0, 3, R.width, 1, "#38251A"); box(0, 25, R.width, 3, "#2B1D15");
  // The door.
  box(1, 4, 17, 23, "#38251A"); box(3, 6, 13, 21, "#3E6E62"); for (const x of [6, 10, 13]) box(x, 6, 1, 21, "#2C5148"); box(13, 17, 2, 2, "#E0B65C");
  const shelf = (x, y, w) => {
    box(x, y, w, 2, "#8A5F3F"); box(x, y + 2, w, 1, "#38251A");
    for (let i = 0; i < w - 6; i += 7) { const kind = (x + i) % 4, c = ["#A64B45", "#6E8FBF", "#7F9650", "#C17B3E"][(i / 7 + (x % 3)) % 4]; if (kind) { box(x + 2 + i, y - 5, 4, 5, c); box(x + 2 + i, y - 5, 4, 1, STONE); } else { box(x + 2 + i, y - 3, 5, 3, STONE); box(x + 3 + i, y - 2, 1, 1, INK); } }
  };
  if (R.wide) {
    shelf(26, 12, 38); shelf(26, 21, 38);
    for (let i = 0; i < 4; i++) { box(72 + i * 7, 7, 2, 10, "#9A9CA3"); box(71 + i * 7, 7, 4, i % 2 ? 2 : 4, "#C17B3E"); } // tools on nails
    // Crates and a kettle where new work comes in.
    for (const [x, y] of [[30, 46], [46, 50], [36, 36]]) { box(x, y, 15, 14, "#38251A"); box(x + 1, y + 1, 13, 12, "#8A5F3F"); box(x + 1, y + 6, 13, 1, "#5E3F2A"); box(x + 6, y + 1, 3, 12, "#5E3F2A"); }
    box(74, 52, 26, 11, "#5E3F2A"); box(74, 48, 26, 7, "#8A5F3F"); box(79, 41, 9, 9, "#C17B3E"); box(88, 43, 3, 2, "#C17B3E"); box(80, 42, 2, 6, "#E3A871"); box(93, 45, 4, 5, STONE);
  }
  // The foreman's place: a rug, and a wall lamp each side.
  const F = R.foreman;
  box(F.x + 2, F.y + 34, 84, 42, "#5B2F2A"); box(F.x + 4, F.y + 36, 80, 38, "#8A4A3F"); box(F.x + 7, F.y + 39, 74, 32, "#73392F");
  for (let x = F.x + 8; x < F.x + 80; x += 6) { box(x, F.y + 37, 2, 1, "#E0B65C"); box(x, F.y + 72, 2, 1, "#E0B65C"); }
  for (let i = 0; i < 6; i++) {
    const { x, y } = R.cubicle(i);
    box(x + 5, y + 12, 78, 62, "#3B3F42"); for (let k = 0; k < 40; k++) box(x + 6 + ((k * 37) % 76), y + 13 + ((k * 23) % 60), 1, 1, "#474C50"); // carpet
    // Low walls: the light top of each, and its face.
    box(x + 2, y, 84, 3, "#A8977A"); box(x + 2, y + 3, 84, 11, "#6E7F78"); for (let k = 8; k < 84; k += 12) box(x + k, y + 3, 1, 11, "#5C6C66"); box(x + 2, y + 14, 84, 1, "#24282A");
    for (const side of [x + 2, x + 83]) { box(side, y, 3, 62, "#A8977A"); box(side, y + 60, 3, 5, "#6E7F78"); }
    box(x + 9, y + 5, 7, 6, STONE); box(x + 10, y + 7, 4, 1, "#9A8A66"); box(x + 18, y + 6, 5, 5, ["#C17B3E", "#7F9650", "#6E8FBF"][i % 3]); // notes pinned up
  }
  if (R.wide) {
    const x = AISLE + 3 * CELL + 8;
    // The parts store: a rack of machines, shelves, and a plant.
    box(x + 2, 100, 30, 48, "#1C1E21"); box(x + 4, 102, 26, 42, "#2B2E33"); for (let k = 0; k < 6; k++) { box(x + 5, 104 + k * 7, 24, 5, "#3B3F46"); box(x + 20, 106 + k * 7, 7, 1, "#1C1E21"); }
    box(x + 40, 96, 36, 56, "#38251A"); for (let k = 0; k < 4; k++) shelf(x + 41, 107 + k * 13, 34);
    box(x + 4, 170, 34, 9, "#8A5F3F"); box(x + 4, 179, 34, 7, "#5E3F2A"); box(x + 8, 160, 14, 12, STONE); box(x + 10, 162, 10, 7, "#26302F"); box(x + 26, 166, 8, 4, "#9A9CA3"); // the mending bench
    box(x + 56, 186, 12, 9, "#A65F3E"); for (const [a, b, h] of [[52, 176, 10], [57, 170, 16], [62, 173, 13], [67, 177, 9]]) { box(x + a, b, 3, h, "#4F7A45"); box(x + a + 1, b, 1, h, "#6E9A5C"); }
  }
  // The cellar: its wall, a floor of flagstones, and the ladder that leads down.
  const y0 = R.floor;
  box(0, y0 - 4, R.width, 4, "#2B1D15"); box(0, y0, R.width, 16, "#24262A"); for (let x = 0; x < R.width; x += 16) { box(x, y0 + 1, 15, 6, "#34373C"); box(x + 8, y0 + 8, 15, 7, "#2E3136"); }
  for (let y = y0 + 16; y < R.height; y += 11) for (let x = -((y % 2) * 9); x < R.width; x += 18) { box(x, y, 18, 11, "#1B1D20"); box(x, y, 17, 10, (x + y * 3) % 4 ? "#292C30" : "#2D3035"); }
  box(3, y0 - 10, 14, 10, "#0C0D0E"); box(4, y0 - 10, 2, 50, "#8A5F3F"); box(14, y0 - 10, 2, 50, "#8A5F3F"); for (let y = y0 - 7; y < y0 + 38; y += 6) box(5, y, 10, 2, "#A87850");
  return made;
}
function barrel(box, x, y) { box(x + 1, y, 14, 18, "#6B4730"); box(x, y + 4, 16, 10, "#7A5236"); box(x, y + 4, 16, 1, "#9A9CA3"); box(x, y + 13, 16, 1, "#9A9CA3"); box(x + 2, y, 12, 3, "#9C6E4A"); }

// ---------- what moves ----------
// A small picture in a bubble over a head.
function bubble(box, x, y, state, t) {
  box(x, y, 13, 11, INK); box(x + 1, y + 1, 11, 9, CREAM); box(x + 2, y + 10, 3, 2, INK); box(x + 2, y + 9, 2, 2, CREAM);
  if (state === "need") { box(x + 5, y + 2, 3, 4, "#C2691C"); box(x + 5, y + 7, 3, 2, "#C2691C"); }
  if (state === "think") for (let i = 0; i <= t % 24 >> 3; i++) box(x + 2 + i * 3, y + 5, 2, 2, "#4C4946");
  if (state === "done") for (const [a, b] of [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3]]) box(x + a, y + b, 2, 2, "#4C4946");
  if (state === "unknown") for (const [a, b, w] of [[4, 2, 4], [7, 3, 2], [6, 5, 2], [6, 7, 2]]) box(x + a, y + b, w, b === 3 ? 2 : 1, "#4C4946");
  if (state === "stop") for (let i = 0; i < 6; i++) { box(x + 3 + i, y + 2 + i, 2, 1, "#A64B45"); box(x + 8 - i, y + 2 + i, 2, 1, "#A64B45"); }
}
// What a screen shows: lines of work going by, a card, a tick, or nothing.
function glass(box, x, y, w, h, state, t, seed) {
  box(x, y, w, h, state === "exit" || state === "idle" || state === "start" ? "#1A201F" : "#1F3330");
  if (state === "work") for (let i = 0; i < h - 1; i += 2) { const n = ((i >> 1) + (t >> 1) + seed) * 7; box(x + 1 + (n % 3), y + i + 1, 2 + (n % (w - 5)), 1, i + 2 >= h ? CREAM : TEAL); }
  if (state === "think") box(x + 1 + ((t >> 1) % (w - 3)), y + (h >> 1), 2, 1, TEAL);
  if (state === "need" && t % 12 < 8) { box(x + (w >> 1) - 1, y + 1, 2, h - 4, ORANGE); box(x + (w >> 1) - 1, y + h - 2, 2, 1, ORANGE); }
  if (state === "done") for (let i = 0; i < 5; i++) box(x + (w >> 1) - 3 + i, y + (i < 2 ? (h >> 1) + i : (h >> 1) + 2 - i), 1, 2, CREAM);
  if (state === "idle") box(x + 1 + ((t >> 3) % (w - 2)), y + 1 + ((t >> 4) % (h - 2)), 1, 1, "#6E8F86");
}
// Somebody at a place: `x` is the middle and `y` the floor under the feet. `t` counts pictures, eight a second.
function person(g, box, a, x, y, t, small) {
  const { state, hat, lead, seed } = a, n = t + seed * 5, back = state === "work", wide = small ? 13 : 21, high = small ? 16 : 27, pose = small ? (back ? "littleBack" : "littleFront") : back ? "back" : "front";
  const hop = state === "done" && n % 40 < 4 ? (n % 4 < 2 ? 2 : 1) : 0, nod = (back && n % 4 < 2) || (state === "idle" && n % 24 < 12) ? 1 : 0;
  const left = x - (wide >> 1), top = y - high - hop, half = small ? 9 : 14, picture = gnome(pose, hat, lead);
  g.globalAlpha = 0.3; box(left + 2, y - 2, wide - 4, 3, "#000"); g.globalAlpha = state === "stop" ? 0.5 : 1;
  // The head goes down a dot at a time: at the keys, or asleep.
  g.drawImage(picture, 0, half, 22, 28 - half, left, top + half, 22, 28 - half);
  g.drawImage(picture, 0, 0, 22, half, left, top + nod + (state === "idle" ? (small ? 1 : 2) : 0), 22, half);
  if (back && !small) {
    const hand = n % 4 < 2 ? 0 : 1, mends = n % 120 > 72;
    box(left, top + 16 + hand, 3, 3, "#EDB592");
    if (!mends) box(left + 18, top + 17 - hand, 3, 3, "#EDB592");
    else { // now and then the hammer comes out
      const y0 = top + (hand ? 9 : 3); box(left + 18, y0 + 4, 3, 3, "#EDB592"); box(left + 19, y0 - 1, 2, 5, "#8A5F3F"); box(left + 17, y0 - 4, 6, 3, "#C3C5CB");
      if (hand) for (const [a, b] of [[14, 1], [22, 0], [24, 4], [16, -3]]) box(left + a + (n % 3), top + b, 1, 1, "#FFE9A8");
    }
  }
  if (state === "need") { const up = n % 16 < 8 ? 1 : 0, s = small ? 5 : 8; box(left + wide - 2, top + half - 3 - up, s, s + 2, CREAM); box(left + wide + (s >> 1) - 3, top + half - 1 - up, 2, s - 2, ORANGE); }
  if (state === "done" && !small) { box(left + 18, top + 17, 5, 5, STONE); box(left + 23, top + 18, 1, 3, STONE); if (n % 12 < 6) box(left + 19 + (n % 3), top + 13, 1, 2, "#9A9CA3"); } // a hot drink
  if (state === "think" && !small) box(left + 11, top + 17, 4, 3, "#EDB592"); // a hand at the beard
  g.globalAlpha = 1;
  if (state === "idle") for (let i = 0; i < 2; i++) { const at = (n + i * 10) % 20, zx = left + wide - 3 + (at >> 2), zy = top + half - 4 - (at >> 1); box(zx, zy, 4, 1, CREAM); box(zx + 2, zy + 1, 1, 1, CREAM); box(zx + 1, zy + 2, 1, 1, CREAM); box(zx, zy + 3, 4, 1, CREAM); }
  else if (WORDS[state] && !["work", "exit", "start"].includes(state)) bubble(box, left + (small ? 6 : 14), top - (small ? 7 : 4), state, n);
}
// A desk with its screen, and the lamp that is lit while somebody works at it.
function desk(box, x, y, w, state, t, seed) {
  box(x, y + 12, w, 15, "#9C6E4A"); box(x, y + 12, w, 1, "#B98860"); box(x, y + 27, w, 6, "#5E3F2A"); box(x + 2, y + 33, 3, 4, "#38251A"); box(x + w - 5, y + 33, 3, 4, "#38251A");
  const m = x + (w >> 1) - 12;
  box(m, y - 3, 24, 19, "#9A8A66"); box(m, y - 3, 23, 18, STONE); box(m + 3, y, 17, 12, INK); glass(box, m + 4, y + 1, 15, 10, state, t, seed); box(m + 4, y + 13, 3, 1, "#9A8A66"); box(m + 18, y + 13, 2, 1, state === "exit" ? "#4C4946" : TEAL);
  box(m + 2, y + 18, 20, 4, STONE); for (let i = 0; i < 9; i++) box(m + 3 + i * 2, y + 19 + (i % 2), 1, 1, state === "work" && (t + i * 3) % 7 === 0 ? CREAM : "#6A604A");
  box(x + 4, y + 13, 6, 2, "#6A4022"); box(x + 6, y + 5, 2, 8, "#8A5428"); box(x + 3, y + 2, 9, 4, "#C17B3E"); box(x + 4, y + 2, 5, 1, "#E3A871"); if (state === "work" || state === "think") box(x + 5, y + 6, 5, 1, "#FFE9A8");
  box(x + w - 12, y + 14, 8, 5, ["#A64B45", "#6E8FBF", "#7F9650"][seed % 3]); box(x + w - 11, y + 21, 5, 3, "#9A9CA3");
}
function glow(g, x, y, r) { const light = g.createRadialGradient(x, y, 1, x, y, r); light.addColorStop(0, "rgba(255,214,140,.34)"); light.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = light; g.fillRect(x - r, y - r, 2 * r, 2 * r); }

// ---------- who sits where ----------
// Everybody keeps their place for as long as they are here, so nobody moves when somebody else leaves.
const seats = new Map(); // a project's: agent key to "lead", 0 to 5, "h" + whom it helps + 0 or 1, or "c" + a number
function seat(project, crew) {
  const had = seats.get(project) || new Map(), now = new Map(), taken = new Set();
  const first = (list) => list.find((s) => !taken.has(s)), cellar = () => { let i = 0; while (taken.has("c" + i)) i++; return "c" + i; };
  const mine = (a) => (a.lead ? ["lead"] : crew.some((b) => b.key === a.helps) ? [`h${a.helps} 0`, `h${a.helps} 1`] : [0, 1, 2, 3, 4, 5]);
  const take = (a, s) => { now.set(a.key, s); taken.add(s); };
  // Down in the cellar there is no desk for a helper, so one whose agent is there sits near it.
  const upstairs = (s) => !String(s).startsWith("c"), order = [...crew].sort((a, b) => (a.helps !== null) - (b.helps !== null));
  for (const a of order) { const s = had.get(a.key); if (s !== undefined && !taken.has(s) && (!upstairs(s) || mine(a).includes(s))) take(a, s); }
  for (const a of order) if (!now.has(a.key)) take(a, (a.helps === null || upstairs(now.get(a.helps) ?? "c") ? first(mine(a)) : undefined) ?? cellar());
  for (const a of order) if (a.helps !== null && upstairs(now.get(a.key)) && !upstairs(now.get(a.helps) ?? 0)) { taken.delete(now.get(a.key)); take(a, cellar()); }
  seats.set(project, now);
  return now;
}
// The place of a seat: the middle of whoever is there and the floor under them, and the box that can be pressed.
function placeOf(R, s, seated) {
  if (typeof s === "string" && s[0] === "c") { const p = R.cellar(+s.slice(1)); return { x: p.x + 28, y: p.y + 48, press: [p.x, p.y, SPOT - 4, 64], at: p, cellar: true }; }
  if (typeof s === "string" && s[0] === "h") { const [boss, n] = s.slice(1).split(" ").map(Number), of = seated.get(boss), p = of === "lead" ? R.foreman : R.cubicle(of), y = p.y + 8 + n * 29; return { x: p.x + 73, y: y + 20, press: [p.x + 62, y - 5, 22, 32], at: { x: p.x + 64, y }, small: true }; }
  const p = s === "lead" ? R.foreman : R.cubicle(s);
  return { x: p.x + 33, y: p.y + 58, press: [p.x + 5, p.y, 57, 76], at: p };
}
// The way from the door to a place: down the aisle at the left, along in front of the desks, and up.
const wayTo = (R, place) => { const row = place.cellar ? place.at.y + 60 : place.small ? place.at.y + 62 : place.at.y + 74; return [[9, 38], [9, row], [place.x, row], [place.x, place.y]]; };
function along(way, far) {
  for (let i = 1; i < way.length; i++) { const [ax, ay] = way[i - 1], [bx, by] = way[i], long = Math.abs(bx - ax) + Math.abs(by - ay); if (far <= long) { const p = long ? far / long : 1; return [Math.round(ax + (bx - ax) * p), Math.round(ay + (by - ay) * p)]; } far -= long; }
  return null;
}

// ---------- the page ----------
const still = matchMedia("(prefers-reduced-motion: reduce)"), noHover = matchMedia("(hover: none)");
const screen = el("canvas", { className: "scene" }), g = screen.getContext("2d");
const doors = el("nav", { "aria-label": "Projects" }), people = el("div", { className: "people" });
const board = el("button", { className: "board", onclick: () => read(true) }), card = el("div", { className: "readout", hidden: true }), plan = el("section", { className: "plan", hidden: true, tabIndex: -1, "aria-label": "The plan" });
const stage = el("div", { className: "stage" }, screen, people, board, card), empty = el("p", { className: "quiet" }, "Nobody is here yet. Start an agent, and its gnome walks in.");
const mod = document.getElementById("mod");
mod.append(doors, stage, plan, empty);

let told = { agents: [], cards: [], plan: [] }, chosen = null, R = null, back = null, world = null, w = null, scale = 1, crew = [], places = new Map(), picked = null, tick = 0;
const buttons = new Map(), walks = new Map(), seen = new Map();
const cardOf = (key) => told.cards.find((c) => c.agent === key);
const stepOf = (key) => told.plan.flatMap((p) => p.steps).find((s) => s.agent === key && (s.state === "work" || s.state === "need"));
// An agent that works but has printed nothing for a while is thinking, as far as anyone can see.
const stateOf = (a) => (cardOf(a.key) ? "need" : a.state === "work" && /quiet/.test(a.words) ? "think" : a.state);
const lines = (a) => { const s = stepOf(a.key), asks = (a.state === "need" && a.question) || (cardOf(a.key) || {}).title; return [asks, s && s.words !== asks && s.words, a.words && a.words !== WORDS[a.state] && a.words].filter(Boolean); };

function show(key) {
  picked = key;
  const a = crew.find((one) => one.key === key), p = a && places.get(key);
  card.hidden = !a;
  if (!a) return;
  const state = stateOf(a), boss = told.agents.find((b) => b.key === a.helps);
  card.replaceChildren(el("b", {}, a.name), el("span", { className: "quiet" }, a.kind + (a.lead ? ", foreman" : boss ? ", helps " + boss.name : "")), el("span", { className: state === "need" ? "need" : state === "work" ? "work" : "quiet" }, WORDS[state] || state), ...lines(a).map((words) => el("p", {}, words)),
    ...(noHover.matches || !R.wide ? [el("button", { className: "main", onclick: () => open(key, { beside: true }) }, "Open " + a.name)] : []));
  // Beside the gnome, on the side with the room.
  const [x, y, wide] = p.press, right = x + wide / 2 < R.width / 2;
  Object.assign(card.style, R.wide ? { left: right ? (x + wide) * scale + 4 + "px" : "auto", right: right ? "auto" : (R.width - x) * scale + 4 + "px", top: Math.max(0, Math.min(y * scale, R.height * scale - card.offsetHeight - 4)) + "px", bottom: "auto" } : { left: "", right: "", top: "", bottom: "" });
  card.classList.toggle("low", !R.wide);
}
function press(key) {
  // With no pointer to rest on a gnome, or no room beside the workshop, the first press reads it out.
  if ((noHover.matches || !R.wide) && picked !== key) return show(key);
  open(key, { beside: true });
}

function read(wanted) {
  const was = !plan.hidden;
  plan.hidden = !wanted;
  stage.inert = wanted;
  if (wanted) { chalk(); if (!was) plan.focus(); } else if (was) board.focus();
}
function chalk() {
  const p = told.plan.find((one) => one.project === chosen);
  const rows = p ? p.steps.map((s) => { const a = told.agents.find((one) => one.key === s.agent); return el("li", { className: s.state }, el("i", { ariaHidden: "true" }), el("span", {}, s.words), a ? el("button", { onclick: () => open(a.key, { beside: true }), title: "Open " + a.name }, a.name) : el("span", {}), el("small", { className: s.state === "need" || s.state === "work" ? s.state : "" }, STEP[s.state] || "To do")); }) : [];
  // Read again from the top only when it is another plan.
  const list = plan.querySelector("ol"), at = list ? list.scrollTop : 0;
  plan.replaceChildren(el("header", {}, el("h2", {}, chosen), p && p.of ? el("span", {}, `${p.done} of ${p.of} steps`) : null, el("button", { onclick: () => read(false) }, "Back to the workshop")), ...(p && p.goal ? [el("p", {}, p.goal)] : []), rows.length ? el("ol", {}, ...rows) : el("p", {}, "No plan yet. The lead writes the steps here once it has some."));
  const now = plan.querySelector("ol"); if (now) now.scrollTop = at;
}
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!plan.hidden) read(false); else show(null); } });

function lay() {
  const wide = innerWidth >= 560, below = Math.max(0, ...[...(seats.get(chosen) || new Map()).values()].filter((s) => String(s)[0] === "c").map((s) => +s.slice(1) + 1));
  const next = rooms(wide, below);
  if (!R || R.width !== next.width || R.height !== next.height) { R = next; back = background(R); world = canvasOf(R.width, R.height); w = world.getContext("2d"); }
  const room = mod.clientWidth - 16, high = innerHeight - (doors.hidden ? 16 : 56);
  scale = Math.min(room / R.width, Math.max(high / R.height, 1.5));
  // Drawn at a whole number of dots and then made to fit, so that every dot is as large as the next.
  const dots = Math.max(1, Math.ceil(scale * devicePixelRatio));
  if (screen.width !== R.width * dots) Object.assign(screen, { width: R.width * dots, height: R.height * dots });
  Object.assign(stage.style, { width: R.width * scale + "px", height: R.height * scale + "px" });
  const put = (node, [x, y, wide, tall]) => Object.assign(node.style, { left: x * scale + "px", top: y * scale + "px", width: wide * scale + "px", height: tall * scale + "px" });
  put(board, [R.board.x, R.board.y, R.board.w, R.board.h]);
  places = new Map(crew.map((a) => [a.key, placeOf(R, seats.get(chosen).get(a.key), seats.get(chosen))]));
  for (const [key, node] of buttons) if (places.has(key)) { put(node, places.get(key).press); node.classList.toggle("small", !!places.get(key).small); }
}

function draw() {
  if (!R || !world) return;
  const t = still.matches ? 9 : tick, box = (x, y, wide, high, c) => { w.fillStyle = c; w.fillRect(x, y, wide, high); };
  w.drawImage(back, 0, 0);
  const seated = seats.get(chosen) || new Map(), whose = new Map([...seated].map(([key, s]) => [s, crew.find((a) => a.key === key)]));
  const look = (a) => ({ state: stateOf(a), hat: HATS[a.kind] || PLAIN_HAT, lead: a.lead, seed: a.key });
  const here = (a) => a && !walks.has(a.key) && a.state !== "exit", busy = crew.some((a) => stateOf(a) === "work");
  if (R.wide) for (let k = 0; k < 6; k++) for (let i = 0; i < 3; i++) box(AISLE + 3 * CELL + 15 + i * 3, 106 + k * 7, 2, 1, busy && (t * (k + 2) + i * 5) % 11 < 5 ? "#E0B65C" : "#4C4946");
  const station = (s, i) => {
    const a = whose.get(s), p = placeOf(R, s, seated), state = here(a) ? stateOf(a) : "exit";
    desk(box, p.at.x + (s === "lead" ? 6 : 8), p.at.y + 3, s === "lead" ? 54 : 50, state, t, i);
    if (s !== "lead" && ["exit", "idle", "stop"].includes(state)) { w.globalAlpha = 0.34; box(p.at.x + 5, p.at.y + 3, 78, 71, "#08090C"); w.globalAlpha = 1; } // the lamp is out
    if (here(a)) person(w, box, look(a), p.x, p.y, t); else { box(p.x - 6, p.y - 12, 12, 4, "#8A5F3F"); box(p.x - 5, p.y - 8, 2, 7, "#5E3F2A"); box(p.x + 3, p.y - 8, 2, 7, "#5E3F2A"); }
    if (state === "work" || state === "think") glow(w, p.at.x + 16, p.at.y + 12, 34); 
  };
  station("lead", 1);
  for (let i = 0; i < 6; i++) station(i, i);
  for (const [s, a] of whose) if (String(s)[0] === "h") {
    const p = placeOf(R, s, seated), state = here(a) ? stateOf(a) : "exit";
    box(p.at.x, p.at.y + 1, 18, 6, "#B98860"); box(p.at.x, p.at.y + 7, 18, 3, "#5E3F2A"); box(p.at.x + 4, p.at.y - 5, 10, 8, INK); glass(box, p.at.x + 5, p.at.y - 4, 8, 6, state, t, a.key);
    if (here(a)) person(w, box, look(a), p.x, p.y, t, true);
  }
  // The cellar, with barrels where nobody works.
  for (let i = 0; i < R.cellarRows * R.inRow; i++) {
    const a = whose.get("c" + i), p = R.cellar(i);
    if (!a) { barrel(box, p.x + 8, p.y + 14); barrel(box, p.x + 26, p.y + 18); if (i % 2) barrel(box, p.x + 17, p.y + 26); continue; }
    const state = here(a) ? stateOf(a) : "exit";
    desk(box, p.x + 6, p.y, 44, state, t, i);
    if (here(a)) person(w, box, look(a), p.x + 28, p.y + 48, t);
    if (state === "work" || state === "think") glow(w, p.x + 14, p.y + 8, 32);
  }
  // The blackboard: a line of chalk for each step.
  const B = R.board, steps = (told.plan.find((p) => p.project === chosen) || { steps: [] }).steps.filter((s) => s.state !== "dropped"), first = Math.max(0, Math.min(steps.length - 8, steps.findIndex((s) => s.state !== "done") - 3));
  box(B.x, B.y, B.w, B.h, WOOD); box(B.x + 1, B.y + 1, B.w - 2, 1, "#A87850"); box(B.x + 3, B.y + 3, B.w - 6, B.h - 7, "#1E2B28"); box(B.x + 6, B.y + B.h - 3, 10, 2, CREAM); box(B.x + 19, B.y + B.h - 3, 5, 2, ORANGE);
  steps.slice(first, first + 8).forEach((s, i) => {
    const y = B.y + 17 + i * (R.wide ? 7 : 6), long = 26 + ((s.words.length * 7) % 32), c = s.state === "need" ? ORANGE : s.state === "work" ? TEAL : s.state === "done" ? "#7F8F8A" : "#C9CFCB";
    box(B.x + 7, y, 4, 4, c); if (s.state !== "done") box(B.x + 8, y + 1, 2, 2, "#1E2B28");
    const written = s.state === "work" ? Math.min(long, 7 + (t % 40) * 2) : long; // the one being worked on writes itself
    for (let x = 0; x < written; x += 7) box(B.x + 14 + x, y + 1 + (x % 2), Math.min(5, written - x), 1, c);
  });
  // Whoever is on the way in or out.
  for (const [key, walk] of walks) {
    const at = along(walk.out ? [...walk.way].reverse() : walk.way, walk.far);
    if (!at) { walks.delete(key); continue; }
    person(w, box, { ...walk.look, state: "start" }, at[0], at[1] - (t % 4 < 2 ? 1 : 0), t, walk.small);
    walk.far += 8;
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(world, 0, 0, screen.width, screen.height);
}

on((state) => {
  told = state;
  const projects = [...new Set(state.agents.map((a) => a.project))], needs = (p) => state.agents.some((a) => a.project === p && stateOf(a) === "need");
  empty.hidden = projects.length > 0; stage.hidden = !projects.length;
  if (!projects.includes(chosen)) { chosen = projects.find(needs) || projects[0] || null; picked = null; walks.clear(); seen.clear(); }
  if (!projects.length) { doors.hidden = true; read(false); return; }
  doors.hidden = projects.length < 2;
  if (!doors.hidden) {
    const names = projects.join("\n");
    if (doors.dataset.names !== names) { doors.dataset.names = names; doors.replaceChildren(...projects.map((p) => el("button", { onclick: () => { chosen = p; picked = null; seen.clear(); walks.clear(); refresh(); if (!plan.hidden) chalk(); } }, el("span", {}, p), el("i", {})))); }
    projects.forEach((p, i) => { const b = doors.children[i]; b.setAttribute("aria-pressed", p === chosen); b.lastChild.className = needs(p) ? "need" : ""; b.lastChild.textContent = needs(p) ? "Needs you" : ""; });
  }
  refresh();
  if (!plan.hidden) chalk();
});

function refresh() {
  for (const [i, b] of [...doors.children].entries()) b.setAttribute("aria-pressed", doors.dataset.names.split("\n")[i] === chosen);
  crew = told.agents.filter((a) => a.project === chosen);
  const before = new Map(seen), old = places;
  seat(chosen, crew);
  for (const a of crew) {
    let node = buttons.get(a.key);
    if (!node) { node = el("button", { className: "one", onclick: () => press(a.key), onpointerenter: (e) => { if (e.pointerType === "mouse") show(a.key); }, onpointerleave: (e) => { if (e.pointerType === "mouse") show(null); }, onfocus: () => { if (node.matches(":focus-visible")) show(a.key); }, onblur: (e) => { if (!card.contains(e.relatedTarget)) show(null); } }, el("b", {}), el("span", {})); buttons.set(a.key, node); }
    const s = stateOf(a);
    node.children[0].textContent = a.name; node.children[1].textContent = WORDS[s] || s; node.children[1].className = s === "need" || s === "work" ? s : "quiet";
    node.setAttribute("aria-label", [`${a.name}, ${WORDS[s] || s}`, ...lines(a)].join(". "));
    if (node.parentNode !== people) people.append(node);
  }
  for (const [key, node] of buttons) if (!crew.some((a) => a.key === key)) { node.remove(); buttons.delete(key); }
  lay();
  // Somebody new walks in, and somebody who is done here walks out.
  const inside = (a) => a.state !== "exit", look = (a) => ({ hat: HATS[a.kind] || PLAIN_HAT, lead: a.lead, seed: a.key });
  if (before.size && !still.matches) {
    for (const a of crew) { const was = before.get(a.key), p = places.get(a.key); if (inside(a) !== !!(was && inside(was))) walks.set(a.key, { way: wayTo(R, p), far: 0, out: !inside(a), look: look(a), small: p.small }); }
    for (const [key, a] of before) if (!crew.some((b) => b.key === key) && inside(a) && old.has(key)) walks.set(key, { way: wayTo(R, old.get(key)), far: 0, out: true, look: look(a), small: old.get(key).small });
  }
  seen.clear(); for (const a of crew) seen.set(a.key, a);
  const p = told.plan.find((one) => one.project === chosen);
  board.replaceChildren(el("b", {}, p && p.of ? `${p.done} of ${p.of} steps` : "No plan yet"));
  board.setAttribute("aria-label", "Read the plan");
  if (picked !== null) show(crew.some((a) => a.key === picked) ? picked : null);
  draw();
}

addEventListener("resize", () => { if (chosen) { lay(); draw(); if (picked !== null) show(picked); } });
setInterval(() => { if (!still.matches && !document.hidden && chosen) { tick++; draw(); } }, 125);
