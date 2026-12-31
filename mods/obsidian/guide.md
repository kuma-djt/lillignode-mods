# Obsidian

This opens your project in your own Obsidian, and shows its notes beside your agents. A note is any Markdown file in the project's folder, yours or an agent's.

## Set it up, once for each project

1. Press the button that says **Add** and your project's name. The page shows the three steps: copy the folder, show Obsidian's vaults, and open the folder there.
2. When Obsidian has the folder, the steps close by themselves.

Obsidian has no way for another program to add a folder, so this one part is yours.

## Use it

- **Open in Obsidian** opens the project. Press a note to open that one.
- **Ask for notes** writes a request in your lead agent's message box. You read it and send it. The agent then keeps notes in the project's `notes` folder, one subject in each, with an `index.md` that links to them.
- When a card that waits for you names a note, it stands at the top with a button for the note. The card itself is answered where it always is.

Your agents work in the same folder, so they can read every note you write there.

## Be careful

- **Obsidian plugins are programs.** They can do anything you can, and an agent can write one into the folder. When Obsidian asks whether you trust the plugins in a project, say no unless you put them there. This pane says when a folder has some.
- **Each note an agent writes uses its plan.**
- Obsidian keeps its settings in a folder named `.obsidian` in your project. If you use git, add `.obsidian/` to `.gitignore` to keep it out.
- On a phone you can read the list. Obsidian opens on the computer, so press there.

## What it does not do

- It never changes a note, and never sees what is in one: only the names and when each was changed.
- The short notes on a project's own page in Lillignode are kept outside the folder, so Obsidian does not have them. **Ask for notes** has the agent start from them.

## Change this mod

The files are in `mods/obsidian`, in the folder that Mods names. What it asks an agent for is `ORDER` in `mod.js`.
