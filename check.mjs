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
console.log(wrong.length ? wrong.join("\n") : mods.length + " mods, all as index.json says");
process.exit(wrong.length ? 1 : 0);
