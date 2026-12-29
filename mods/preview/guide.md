# Preview

This shows the pages your agent makes, live beside it. Try them, pick one, or press any part of a page to change it.

## See it live

1. Say what you want to see, choose how many to pick from, and press **Send**. The agent starts at once.
2. Each page shows up as soon as the agent saves it, and is read again at each save. Its buttons and forms work.
3. **Computer** and **Phone** show it at that width.

You can also just ask an agent for a page in its own message box. Tell it to save the page in the project's `previews` folder.

## Pick one

- **Side by side** shows up to four. **One at a time** has them all. A phone shows one at a time.
- **Pick** tells the agent which one, and it carries on with that. The others stay in the folder.
- **Change my pick** takes the pick away here. The agent hears of it when you pick again.

## Change a part

1. Press **Change a part**, then any part of the page. The page's own buttons are off meanwhile.
2. Change its words or its color, or say what you want, such as "make this bigger". Words and colors show at once.
3. **Send** gives the agent all your changes, each with the exact part. Until then nothing is saved, and **Take back** undoes one.

This mod never writes a file. The agent makes the change, and may do it differently from what you tried.

## When a page does not work

What went wrong stands under the page, and **Send this to** gives it to the agent. "It wants something from the internet" means that the page asked for a font, a script or a picture from a website. Ask the agent to save it in the folder.

## Be careful

- **A page can say anything.** An agent made it, so type no password or card number into one.
- **Each Send uses your agent's plan.**
- The pages run in a closed box. They have the files of the `previews` folder and reach nothing else: not the internet, your other files or your agents.

## How the folder is laid out

- Each folder in `previews` is one question, such as `previews/pricing`.
- Each page in it is one to pick from: `a-cards.html`, `b-table.html`. A page with many files can have a folder of its own with an `index.html`.
- These are files of your project. Delete the ones you do not need, or keep `previews` out of git.

## Change this mod

The files are in `mods/preview`, in the folder that Mods names. What it asks an agent for pages is `order` in `mod.js`, and the notes it can try at once are `TRIES`.
