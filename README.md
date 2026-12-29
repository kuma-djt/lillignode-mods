# Mods for Lillignode

A mod changes the page of [Lillignode](https://github.com/kuma-djt/lillignode): it can add a pane, change the look, set out the panes, or all three. These need the version after 0.5, with `"page_look": "react"` in its settings.

| Mod | What it does |
|---|---|
| `gnome-workshop` | Your agents as gnomes in one workshop seen from above: the lead at the top, a cubicle for each agent, helpers beside them, and the plan on a blackboard |
| `run-map` | Who works for whom, what each one is on, and what is still to come |
| `decision-hub` | Everything that waits for you, from every agent, in one pane you can answer from |
| `quick-asks` | What you ask agents again and again, one press each. Change the list to your own |
| `trading-desk` | Your brokerage accounts, prices and orders in one pane, on practice money until you change it. It cannot place an order: it writes one for your agent, and you send it. Read its guide first |
| `game-studio` | Play the game your agents build, send notes, and get the next build |
| `music-studio` | Beats, samples and a mixing desk, with takes written by your agents |
| `preview` | The pages your agent makes, live beside it. Try them, pick one, or press any part to change it |
| `widget-board` | A board of your own widgets in each project. You say what to see, and an agent builds it |
| `blueprint` | A look and a layout with no code: only values to change |
| `agent-count` | How many of your agents are working, done or need you. A small one to learn from |

## Get one

On the page, open **Mods** and press **Look for mods**. Or in a terminal:

```
lillignode mod list
lillignode mod get gnome-workshop
```

It arrives turned off. Before you turn it on, the page says what it will be able to do. Some have settings and a guide, under **Your mods** in Settings. A mod runs in a closed box: it cannot reach the network, your files or your sign-ins.

## Make one

On the page, open **Mods**, say what you want, and press **Make it**. An agent writes it while the page changes beside you. [The guide](https://github.com/kuma-djt/lillignode/blob/main/docs/mods.md) says how a mod is written.

To add yours here, put its files in `mods/<name>/`, add it to `index.json`, and run `node check.mjs`.
