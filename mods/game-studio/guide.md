# Game studio

This plays the game your agents build, in the middle of the page. You play a build, send notes, and the next build shows up beside the last one.

## Start

1. Say what you want to play and press **Send**. The agent starts at once and saves the first build in the project's `game` folder.
2. The build shows up by itself. Press **Play** and use the game's own keys.
3. Press **Mark this moment** when something is good or wrong. Your note then says which build it was and how far into it. The picture is for you: agents get the words.
4. Pick a note or write one, and press **Send**. The agent makes a new build from the one you were playing.

A new build never takes away a game you are playing: it waits with **New** on it. Every build stays, so you can always go back.

## When a build does not work

What went wrong stands over the notes, with the file and the line where the browser knows them. **Send this to** gives it to your agent. If a game hangs, press **Start over**.

## Helpers

- **Draw** adds an artist, and **Playtest** adds a playtester. Each is a helper with its own instructions, and the agent hands every new build to them. Press one again to leave it out.
- A playtester says how it tested. It cannot say whether the game is fun.
- **Find on GitHub** adds a hunter. See below.

## Find on GitHub

1. Add the hunter once. It is a helper with its own instructions, and it only looks and reports.
2. Say what you need, such as a small physics engine. What it finds is listed with its licence and what to think about first.
3. **Bring it in** copies one fixed version into the project's `found` folder. Lillignode asks you each time, and nothing in the copy is run.
4. **Let your agent use it** is a yes of its own. The agent is told to ask you before it installs or runs any of it.

To take one out, delete its folder in `found`.

## What can play here

- Games for a browser: JavaScript, canvas, WebGL and WebAssembly, with all their files in the build's folder and none over 32 MB.
- Unity and Godot can save a game for the web. That was not tried here, and they need their threads turned off. Unreal has no such export.
- The game runs in a closed box: no internet, no other files, no other players over a network. Its saved scores last until it is started over.

## Be careful

- **A game can show anything.** An agent made it, so type no password into one.
- **What the hunter writes can be wrong.** Stars and a licence do not make code safe.
- **Each Send uses your agent's plan.** With an artist and a playtester it uses more.

## Change this mod

The files are in `mods/game-studio`, in the folder that Mods names. What a build has to be is `RULES` in `mod.js`, and what an agent is asked is `order`.
