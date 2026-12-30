# Music studio

This is a small studio in the middle of the page, with your agents beside it. You play and change a song, say what you want to hear, and your agents write takes of it.

## Start

1. Press **Play**. A first beat is there already. Every sound in it is made by this mod, so it is yours to use.
2. Press the steps to change a pattern, the blocks to say which part plays what, and the faders to mix. **Undo** takes back up to 60 changes.
3. Say what you want to hear, or press one of the ideas, and press **Send**. The agent starts at once and gets the song as it is on your desk.
4. Its take shows up above the desk. **Hear yours** and **Hear theirs** change over while the music plays. Keep one.

Space plays and stops. The keys 1 to 8 play the samples.

## Samples and recordings

- Eight samples are built in. **Cut up my own sound** puts a file from this computer across the eight pads. It stays in this pane: no agent hears it, and it is gone when you close the pane.
- To keep a sound with the song, put it in the project's `music` folder. Then choose it under Samples, or press **Recordings** to start singing, guitar or a whole stem at a part.
- **Drop hits on the grid** writes what you play on the pads into the pattern while it runs.
- Agents can put sounds in the folder too, and are told to write in `music/about/sounds.md` where each is from.

## Save the song

**Save as a WAV** makes the whole song as one file and puts it among your downloads. It can be up to 15 minutes long.

## Helpers

- **Check the mix** adds a mixer: an agent that looks over each take before you hear it. Press it again to leave it out.
- **Find on GitHub** adds a hunter. See below.

## Find on GitHub

1. Add the hunter once. It is a helper with its own instructions, and it only looks and reports.
2. Say what you need, such as free drum breaks. What it finds is listed with its licence and what to think about first.
3. **Bring it in** copies one fixed version into the project's `found` folder. Lillignode asks you each time, and nothing in the copy is run.
4. **Let your agent use it** is a yes of its own. The agent is told to ask you before it installs or runs any of it.

To take one out, delete its folder in `found`.

## Be careful

- **An agent cannot hear.** It writes notes and numbers. How it sounds is for you to judge. The loudest moment is measured, and nothing else is.
- **Check that you may use a sound** before you share a song with it. A licence on GitHub can be wrong.
- **What the hunter writes can be wrong too.** Stars and a licence do not make code safe.
- **Each Send uses your agent's plan.**
- Your song is kept by Lillignode on this computer, one for each project. Takes are files in `music`. This mod changes none of them.

## Change this mod

The files are in `mods/music-studio`, in the folder that Mods names. The song's format is `songFrom` in `mod.js`, the built-in sounds are in `Band`, and what an agent is asked is `order`.
