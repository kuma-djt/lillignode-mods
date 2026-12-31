// The notes of the project in front, each a press away from the person's own Obsidian. This reads their names only,
// and changes none of them.

// What "Ask for notes" puts in the lead's message box. Change it to what you want your notes to be.
const ORDER = `Write down what this project has learned, as notes I can read in Obsidian.
Put them in the folder notes: one Markdown file for each subject, and index.md with a link to each one, as [[its name]].
Start from this project's notes in Lillignode and from the work itself. Say where something is not certain.
Change a note that is there rather than write a second one on the same thing, and leave my own words as they are.
Put no password or key in a note.
When you ask me something that a note explains, name its file, such as notes/index.md.`;

const { on, el, open, draft, obsidian } = lillignode;
const nameOf = (path) => path.split("/").pop().replace(/\.md$/i, "");
const folderOf = (path) => path.split("/").slice(0, -1).join("/");
const today = () => new Date().toDateString();
const when = (at) => { const d = new Date(at); return d.toDateString() === today() ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString([], { month: "short", day: "numeric" }); };

// The notes that a card names, by their path or as Obsidian writes a link: [[name]], [[name#part]] or [[name|words]].
function namedIn(words, files) {
  const text = words.replaceAll("\\", "/").toLowerCase();
  const links = [...text.matchAll(/\[\[([^\][|#]+)/g)].map((m) => m[1].trim().replace(/\.md$/, ""));
  return files.filter(({ path }) => {
    const small = path.toLowerCase(), bare = small.replace(/\.md$/, "");
    if (links.some((l) => l === bare || l === bare.split("/").pop())) return true;
    // The whole path, and not the end of a longer one.
    for (let i = text.indexOf(small); i >= 0; i = text.indexOf(small, i + 1)) {
      if (!/[\w/.-]/.test(text[i - 1] || " ") && !/[\w/-]/.test(text[i + small.length] || " ")) return true;
    }
    return false;
  });
}

const head = el("div", { className: "top" }), cards = el("section", {}), list = el("ul", { className: "notes" }), said = el("p", { className: "quiet", role: "status" });
const search = el("input", { type: "search", placeholder: "Find a note", ariaLabel: "Find a note", oninput: () => showNotes() });
const notes = el("section", {}, el("h2", {}, "Notes"), search, said, list);
document.getElementById("mod").append(head, cards, notes);
let now = null;

// Makes a part again only when something in it is other than it was, so that a press is not lost while agents work.
const made = new Map();
function make(part, from, draw) {
  const key = JSON.stringify(from);
  if (made.get(part) === key) return;
  made.set(part, key);
  part.replaceChildren(...draw().flat().filter(Boolean));
}

function showHead() {
  const { front, obsidian: is } = now, lead = front && leadOf();
  make(head, [front, is, lead && [lead.key, lead.name]], () => {
    if (!front) return [el("p", { className: "quiet" }, "Start an agent in a project to see its notes here.")];
    if (!is) return [el("p", { className: "quiet" }, "Looking for its notes")];
    const does = is.knows === "not-yet" ? `Add ${front.name} to Obsidian` : is.knows === "no-obsidian" ? "Get Obsidian" : `Open ${front.name} in Obsidian`;
    return [
      el("div", { className: "acts" }, el("button", { className: "main", onclick: () => obsidian() }, does), lead && el("button", { onclick: () => draft(lead.key, ORDER) }, "Ask for notes")),
      is.knows === "no-obsidian" && el("p", { className: "quiet" }, "Obsidian was not found on this computer. It is free, from its own maker."),
      is.plugins && el("p", { className: "warn" }, "This folder holds Obsidian plugins, and an agent can write one. If you did not add them, keep Obsidian's Restricted mode on."),
    ];
  });
}

// Whom to ask in the project in front: its lead, or else the first agent there.
function leadOf() {
  const here = now.agents.filter((a) => a.in === now.front.id && a.state !== "exit");
  return here.find((a) => a.lead) || here[0];
}

const noteButton = (path, more) => el("button", { className: "note", title: path, onclick: () => obsidian({ note: path }) }, el("b", {}, nameOf(path)), more);

function showCards() {
  const here = new Map((now.front ? now.agents : []).filter((a) => a.in === now.front.id).map((a) => [a.key, a]));
  const files = now.documents ? now.documents.files : [];
  const pointing = now.cards.filter((c) => here.has(c.agent)).map((c) => ({ id: c.id, title: c.title, agent: c.agent, from: here.get(c.agent).name, paths: namedIn(c.words, files).slice(0, 5).map((f) => f.path) })).filter((c) => c.paths.length);
  cards.hidden = !pointing.length;
  make(cards, pointing, () => [
    el("h2", {}, "Waiting for you, with a note"),
    el("ul", {}, pointing.map((c) => el("li", { className: "card" },
      el("p", {}, c.title),
      el("div", { className: "acts" }, c.paths.map((path) => el("button", { title: path, onclick: () => obsidian({ note: path }) }, `Open ${nameOf(path)}`)), el("button", { onclick: () => open(c.agent) }, `Answer ${c.from}`)),
    ))),
  ]);
}

function showNotes() {
  const { front, documents } = now;
  notes.hidden = !front || !documents;
  if (notes.hidden) return;
  const want = search.value.trim().toLowerCase(), files = documents.files.filter((f) => f.path.toLowerCase().includes(want));
  search.hidden = documents.files.length < 8 && !want;
  said.textContent = [!documents.files.length ? "No notes yet. Any Markdown file in the project shows here, yours or an agent's." : !files.length ? "No note has that in its name." : "", documents.problem].filter(Boolean).join(" ");
  said.hidden = !said.textContent;
  make(list, [front.id, files, today()], () => files.map(({ path, changed }) => el("li", {}, noteButton(path, el("span", { className: "quiet" }, [folderOf(path), changed ? when(changed) : ""].filter(Boolean).join(", "))))));
}

on((state) => {
  if (now && now.front && state.front && now.front.id !== state.front.id) search.value = "";
  now = state;
  showHead(); showCards(); showNotes();
});
