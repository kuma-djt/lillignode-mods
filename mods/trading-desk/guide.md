# Trading desk

This desk shows your brokerage accounts, prices and waiting orders in one pane. It also has an order ticket. The ticket writes an order as a message to your agent, and you send it.

## Be careful

- **You can lose money.** Nothing on this desk is advice. Neither are the notes your agents leave on it.
- **The Money setting changes the desk, not your agent.** On practice money, the desk shows practice accounts alone and writes orders for them. An agent that is connected to a real account can still trade in it. What it may do is set at the broker and in the agent's own permissions.
- **Check who has to say yes.** The ticket asks your agent to show you the order and wait for your answer. That is a request, and agents make mistakes. Let your broker or your agent's own program ask you before every order too.
- **Prices can be old or wrong.** The desk says how old they are, and marks them after 15 minutes. Check the price at your broker before you say yes to an order.
- **Give the least access that works.** Connect an account so that it can only be read. Allow orders later, if you want them.
- **Never paste a password or a key into a chat or into a feed.** Sign in on the broker's own page, or type a key where the broker's own tool asks for it.
- **An agent reads things other people wrote.** A web page or an email can try to talk it into a trade. Use one agent for trading, and do not have it browse as well.

## Start with practice money

The desk starts on practice money. Press **Connect**. The button is at the top of the desk, beside Trading desk in Settings, and beside it under Mods.

1. Choose **Alpaca, practice money**. A practice account, which they call paper trading, is free.
2. Follow the steps. One opens Alpaca's page, where you sign in and make a key. One has a line to run in a terminal, which asks for that key.
3. The line gives the key to your agent's own program, which keeps it in its settings on this computer. Lillignode never sees it. Anyone who can read those settings can read the key.
4. The last step writes a message to your agent. Read it, then send it. The desk fills in when the agent saves the first numbers.

## Change to real money

1. Read "Be careful" above.
2. Open Settings, find Trading desk under Your mods, and choose **Real money**. It changes at once, and so does the desk. Choose **Practice money** to go back.
3. The desk now shows your real accounts alone. If none is connected, press **Connect**. You enter a key for Alpaca, and sign in on Robinhood's own page.

## What each broker allows

This was read on the brokers' own pages in December 2026. Check there before you rely on it.

- **Alpaca** has a tool server for agents and a command line tool, for practice and for real accounts. The tool server uses the practice account unless you change `ALPACA_PAPER_TRADE`. `ALPACA_TOOLSETS` can leave out the tools that trade. An order from an agent is placed at once. [Alpaca's own guide](https://docs.alpaca.markets/us/docs/trading-api-mcp)
- **Robinhood** has a tool server for agents. The agent can read all your accounts there, and can trade only in a separate account that you put money in for it. Robinhood can ask you before each trade, but that is **off** for an outside agent until you turn it on. We found no practice account. [Connecting an agent](https://robinhood.com/us/en/support/articles/onboarding-an-external-agent/) and [trading with one](https://robinhood.com/us/en/support/articles/trading-with-your-agent/)
- **Plaid** can show what you hold at many other brokers, about once each market day. It cannot place an order, so the ticket is not shown for such an account. [Plaid's own guide](https://plaid.com/docs/investments/)

## Keep it up to date

An agent only saves numbers while it works. Ask it to write a small script that reads the account every minute or so and saves the feed, and to tell you how to stop it. A script spends none of your agent's plan. When it stops, the desk says how old the numbers are.

## Change the desk

The files are in `mods/trading-desk`, in the folder that Mods names. Ask an agent to change them, or do it yourself. Lillignode then turns the mod off until you have looked at it again under Mods.

- When a price counts as old: `OLD` at the top of `mod.js`.
- What the message to your agent says: `send` in `mod.js`.
- The colours of up and down: `--up` and `--down` at the top of `mod.css`.

Getting the mod again puts your changed copy in `mods/removed`.

## How it works

Your agent, or a script it wrote, signs in to the broker and reads your account. It saves the numbers in a small file on this computer, called a feed. Lillignode reads that file every two seconds and passes it to the desk. The desk cannot reach the network, and cannot place an order.

There is one feed for each account, in the `feeds` folder beside `mods`. Its name starts with `trading-`, such as `trading-practice.json`. This one is an example, with made-up numbers:

```
{
  "from": "Alpaca",
  "at": "2026-01-31T15:04:05Z",
  "made_up": true,
  "data": {
    "name": "Alpaca practice",
    "practice": true,
    "value": 10250.40,
    "cash": 4000.00,
    "positions": [
      { "sign": "GNOM", "name": "Gnome Works", "shares": 100,
        "price": 62.50, "before": 61.90, "day": [61.9, 62.2, 62.5] }
    ],
    "watch": [{ "sign": "PICK", "name": "Pickaxe Labs", "price": 88.30, "before": 86.90 }],
    "orders": [{ "words": "Buy 10 PICK at $84.00 or less", "state": "Waiting, good for today" }],
    "history": { "day": [["9:30 am", 10190.00], ["10:00 am", 10250.40]] },
    "notes": [{ "by": "analyst", "words": "Gnome Works reports on Tuesday." }]
  }
}
```

- `at` is when the numbers were read at the broker.
- `practice` is `true` for pretend money alone. An account that does not say so is taken for a real one.
- `value` is everything in the account, with the cash. `before` is the price at the last close, and `day` is today's prices in order.
- `history` can have `day`, `month` and `year`.
- Leave out `orders` where orders cannot be placed. Then the desk has no ticket for that account. Use an empty list where none is waiting.
- Leave out any number that is not known. Never write zero for it.
- When reading fails, save the last numbers again with their old `at`, and say what went wrong in `problem`, beside `from`.
- Save under another name, then rename the file into place.
