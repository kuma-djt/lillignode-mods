// Checks that index.json says what the mods' own files say: `node check.mjs`.
import { readdirSync, readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const wrong = [];
const { mods: now, later = [] } = read("index.json"), mods = [...now, ...later];
const folders = readdirSync(new URL("mods", import.meta.url)).sort().join();
if (mods.map((m) => m.id).sort().join() !== folders) wrong.push("index.json and the mods folder do not name the same mods: " + folders);
for (const m of mods) {
  const own = read(`mods/${m.id}/mod.json`), files = readdirSync(new URL(`mods/${m.id}`, import.meta.url)).sort().join();
  for (const field of ["name", "about", "version"]) if (own[field] !== m[field]) wrong.push(`${m.id}: "${field}" is not the same in index.json and mod.json`);
  if ([...m.files].sort().join() !== files) wrong.push(`${m.id}: index.json lists ${m.files}, the folder has ${files}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.id) || m.id.length > 40) wrong.push(`${m.id}: a name is small letters, digits and single hyphens, 40 at most`);
  for (const file of m.files) if (!["mod.json", "mod.js", "mod.css", "guide.md"].includes(file)) wrong.push(`${m.id}: ${file} is not a file a mod can have`);
}
// A mod's code runs as a page's script, where these names are the browser's own: declared again, the mod draws nothing.
for (const m of mods.filter((m) => m.files.includes("mod.js"))) {
  const names = [...readFileSync(new URL(`mods/${m.id}/mod.js`, import.meta.url), "utf8").matchAll(/^(?:const|let|class)\b.*?\b(top|window|document|location)\b\s*[=,{}]/gm)].map((x) => x[1]);
  if (names.length) wrong.push(`${m.id}: mod.js declares ${names}, which the browser already has`);
}
// The two studios have one hunter and one way of asking agents, and a mod cannot share a file with another. So it is
// written in both, and has to be the same.
const ENDS = { "mod.js": "// ========== the end of what is the same ==========", "mod.css": "/* The end of what is the same. */" };
for (const file of Object.keys(ENDS)) {
  const [game, music] = ["game-studio", "music-studio"].map((id) => readFileSync(new URL(`mods/${id}/${file}`, import.meta.url), "utf8").split(ENDS[file]));
  if (game.length !== 2 || music.length !== 2 || game[0] !== music[0]) wrong.push(`${file}: the part that game-studio and music-studio share is not the same in both`);
}
// What Agent count says of one agent and of two.
for (const [states, want] of [[["need"], "1 agent|1 needs you"], [["need", "need", "done"], "3 agents|2 need you|1 done"]]) {
  let tell, said = [];
  const el = (tag, more, inside) => (typeof inside === "string" && said.push(inside), tag);
  const page = { getElementById: () => ({ replaceChildren() {} }) };
  new Function("lillignode", "document", readFileSync(new URL("mods/agent-count/mod.js", import.meta.url), "utf8"))({ on: (f) => (tell = f), el }, page);
  tell({ agents: states.map((state) => ({ state })) });
  if (said.join("|") !== want) wrong.push(`agent-count: it says "${said.join("|")}", not "${want}"`);
}
// What a merge left undone.
for (const file of ["README.md", "check.mjs", ...mods.flatMap((m) => m.files.map((f) => `mods/${m.id}/${f}`))]) {
  if (/^(<{7}|>{7}) /m.test(readFileSync(new URL(file, import.meta.url), "utf8"))) wrong.push(`${file}: it holds both sides of a merge`);
}
console.log(wrong.length ? wrong.join("\n") : mods.length + " mods, all as index.json says");
process.exit(wrong.length ? 1 : 0);
