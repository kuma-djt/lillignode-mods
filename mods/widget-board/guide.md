# Widget board

This is a board of your own widgets, in sections. Each one shows something from a service that one of your agents is connected to, such as a calendar, a shop or a list of tasks.

## Be careful

- **An agent reads the service, with the access you gave it.** The message this board writes asks it to only read. That is a request, so give it a connection that can only read where you can.
- **A widget can be old or wrong.** Each one says where it came from and when. One that should renew by itself and is late is marked Old. Check at the service before you act on a number that matters.
- **What a widget shows is saved in a file on this computer.** Leave out what nobody else who uses the computer should read. Never put a password or a key in a widget.
- **Building and refreshing a widget uses your agent's plan.** Each press of Send or Refresh is one message to it.

## Add a widget

1. Press **Add a widget** and say what you want to see.
2. Choose a section and who builds it, then press **Send**. The agent starts at once.
3. The widget's place on the board shows how it goes. When the agent saves its numbers, the widget appears there.
4. If the agent has no connector for it, or asks you something, the place says so and has a button to its pane. You sign in to a connector in the agent's own program.

To keep one helper for this, choose **Add a helper for widgets** under "Who builds it". The board sends to it from then on.

## Set out the board

- Each project has a board of its own, and it starts empty.
- Drag a widget by its top to move it, onto a section's tab to move it there, and by its corner to size it. On its handle, the arrow keys move it, and with Shift they size it.
- **⋯** on a widget changes its section, opens it as a small pane that you can put anywhere on the page, or takes it off the board.
- **Bring one in** has the widgets of your other projects, and any that are on no board. A widget on two boards shows the same numbers on both.

## Change or take away a widget

- **Refresh** sends its agent for new numbers now. Nothing else renews a widget, unless you asked for that.
- Tell your agent what to change, such as the title or the shape.
- Taking one off the board leaves its file. To delete that too, ask the agent. If you had it make a script that renews the widget, ask it to stop that first.

## How it works

Your agent reads the service and saves a small file on this computer, called a feed. Lillignode reads that file every two seconds and passes it to the board. The board cannot reach the network, and a widget has no code in it.

Where the widgets stand is kept in `mods-kept/widget-board.json`, beside `mods`.

There is one feed for each widget, in the `feeds` folder beside `mods`. Its name starts with `widget-`, such as `widget-shipping.json`:

```
{
  "from": "Shopify",
  "at": "2026-01-31T15:04:05Z",
  "data": {
    "title": "Not shipped yet",
    "shape": "list",
    "items": [["Order 1042", "waiting 3 days"], ["Order 1047", "waiting 1 day"]]
  }
}
```

- `at` is when the numbers were read at the service.
- `every` is for one that renews by itself: how often, in minutes. After twice as long it is marked Old.
- `"wide_card": true` gives a new one the room of two.
- When reading fails, save the last numbers again with their old `at`, and say what went wrong in `problem`, beside `from`.
- Leave out a number that is not known. Never write zero for it.
- Save under another name, then rename the file into place.

## The shapes

- `number`: `value`, and if you like `unit` (`"$"` goes in front) and `note`.
- `part`: `value` of `of`, as a bar, with a `note`.
- `columns`: `points`, a list of names and numbers such as `[["Mon", 12], ["Tue", 15]]`, with a `unit`.
- `list`: `items`, each a pair of words, and `none` for what an empty list says.
- `table`: `names` for the columns, and `rows`.
- `drawing`: `wide` and `high` for its size, `says` for its meaning in words, and `parts`. A part is an outline with a `path`, or `words` at `x` and `y`. Its `tone` is `strong`, `half`, `line`, `dark` or `quiet`.

## Change the board

The files are in `mods/widget-board`, in the folder that Mods names. Ask an agent to change them, or do it yourself. Lillignode then turns the mod off until you have looked at it again under Mods.

- The suggestions under "What do you want to see?": `IDEAS` in `mod.js`.
- A new shape: add it to `SHAPES` in `mod.js`.
