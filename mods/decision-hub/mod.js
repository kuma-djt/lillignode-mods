// Everything that waits for the person, oldest first as Lillignode gives it, and under it how far each project is.
const { on, el, open, answer } = lillignode;

// The answers Lillignode names, in words. Any other answer is one of the card's own options, already in words.
const LABEL = { approve: "Send it", accept: "Accept it", "send-back": "Send it back", "keep-going": "Keep going", stop: "Stop" };
const label = (word, all) => (word === "dismiss" ? (all.includes("approve") ? "Do not send" : "Got it") : LABEL[word] || word);

const item = (who, title, words, buttons) => el("li", { className: "item" }, el("p", { className: "quiet" }, who), el("p", { className: "title" }, title), words && el("p", { className: "words" }, words), el("div", { className: "acts" }, buttons));
const show = (agent) => el("button", { onclick: () => open(agent.key) }, "Show " + agent.name);

on(({ agents, cards, plan }) => {
  const by = (key) => agents.find((a) => a.key === key);
  const asking = agents.filter((a) => a.state === "need");
  const waiting = [
    ...asking.map((a) => item(a.name + " in " + a.project, a.question || a.words || "Needs you", "", [show(a)])),
    ...cards.map((c) => {
      const from = by(c.agent), rest = c.words.split("\n").slice(1).join("\n").trim();
      const buttons = c.answers.map((word, i) => el("button", { className: i === 0 ? "main" : "", onclick: () => answer(c.id, word) }, label(word, c.answers)));
      // One it cannot answer, such as an ask to start agents, is answered in its agent's own pane.
      return item(from.name + " in " + from.project, c.title, rest, [...buttons, show(from)]);
    }),
  ];
  document.getElementById("mod").replaceChildren(
    el("h2", { className: waiting.length ? "need" : "quiet" }, waiting.length ? waiting.length + (waiting.length === 1 ? " waits for you" : " wait for you") : "Nothing waits for you"),
    el("ul", {}, waiting),
    plan.length ? el("h2", { className: "quiet" }, "Projects") : "",
    el("ul", {}, plan.map((p) => el("li", { className: "project" }, el("span", {}, p.goal || p.project), el("span", { className: "quiet" }, p.done + " of " + p.of)))),
  );
});
