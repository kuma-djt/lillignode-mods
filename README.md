# Mods for Lillignode

A mod changes the page of [Lillignode](https://github.com/kuma-djt/lillignode): it can add a pane, change the look, set out the panes, or all three. These need the version after 0.5, with `"page_look": "react"` in its settings.

| Mod | What it does |
|---|---|
| `decision-hub` | Everything that waits for you, from every agent, in one pane you can answer from |
| `agent-count` | How many of your agents are working, done or need you. A small one to learn from |

## Get one

On the page, open **Mods** and press **Look for mods**. Or in a terminal:

```
lillignode mod list
lillignode mod get decision-hub
```

It arrives turned off. Before you turn it on, the page says what it will be able to do. A mod runs in a closed box: it cannot reach the network, your files or your sign-ins.

## Make one

On the page, open **Mods**, say what you want, and press **Make it**. An agent writes it while the page changes beside you. [The guide](https://github.com/kuma-djt/lillignode/blob/main/docs/mods.md) says how a mod is written.

To add yours here, put its files in `mods/<name>/`, add it to `index.json`, and run `node check.mjs`.
