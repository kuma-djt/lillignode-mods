// Asks you use again and again. Choose an agent, press one, and it is put in that agent's message box to send.
// Make it yours: change this list. Each line is what the button says, and what the agent is asked.
const ASKS = [
  ["Where are we?", "In three short lines: what is finished, what you are doing now, and what is left."],
  ["Explain it", "Explain what you just changed as if I had never seen this code. Start with why it was needed."],
  ["Try to break it", "Look at your last change the way a stranger would, and try to break it. Tell me what you find before you fix anything."],
  ["Show me it works", "Run what you just made and show me that it works. If you cannot run it, say so and say why."],
  ["Make it smaller", "Do the same with less code. Take out what nothing uses, and change nothing else."],
  ["Ask me first", "Before you go on, ask me the one question whose answer would change what you build."],
];

const { on, el, draft } = lillignode;
let chosen = null, agents = [];

function show() {
  if (!agents.some((a) => a.key === chosen)) chosen = agents.length ? (agents.find((a) => a.lead) || agents[0]).key : null;
  const list = el("select", { ariaLabel: "Which agent to ask", onchange: (e) => { chosen = Number(e.target.value); } }, agents.map((a) => el("option", { value: a.key, selected: a.key === chosen }, `${a.name} in ${a.project}`)));
  document.getElementById("mod").replaceChildren(...(agents.length ? [list, el("ul", {}, ASKS.map(([name, words]) => el("li", {}, el("button", { onclick: () => draft(chosen, words) }, el("b", {}, name), el("span", { className: "quiet" }, words)))))] : [el("p", { className: "quiet" }, "Start an agent to ask it something.")]));
}

// Drawn again only when the agents themselves are others, so a list held open is not shut by an agent at work.
on((state) => {
  const who = (list) => JSON.stringify(list.map((a) => [a.key, a.name, a.project]));
  if (agents.length && who(agents) === who(state.agents)) return;
  agents = state.agents;
  show();
});
