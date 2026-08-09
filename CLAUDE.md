@AGENTS.md

# Finance App — Product Vision

## What this app is

A personal finance tracker built for one person first. Not a banking dashboard. Not a spreadsheet. A calm, warm daily companion that makes it feel safe to look at your money.

The core problem it solves: most finance apps feel intimidating, so people avoid entering transactions. This one should feel like opening a journal.

## Screens

### 1. Main Dashboard (landing screen)
Everything the user needs at a glance, focused on **this week**:
- Weekly budget: how much they decided to spend this week
- Spent so far this week
- Remaining this week
- Whether they are under or over budget (clearly, not harshly)
- Recent transactions
- A prominent quick-add transaction button
- Somewhere visible: total balance overall

### 2. Category sub-screens
Drill down into a spending category to see all transactions within it.

## Budget logic

- The user sets their own weekly budget manually — no auto-calculation from salary
- They expect to iterate: start with a low number, see if it's realistic, adjust over time
- The app should guide this process — if a budget looks unrealistically low, say so

## The AI companion — Totoro rules

The app has a smart, real-time assistant. Its personality is modeled on **Totoro from Studio Ghibli**: silent, wise, speaks rarely, but when it does speak, it matters.

**Rules for the AI voice:**
- Do not narrate every action. Silence is the default.
- Speak only when something is worth saying — a budget is dangerously low, a transaction will push them over, they've been doing well for a week
- When it does speak, be short, warm, and honest — not preachy
- Real-time: react as the user types or changes something, showing how it affects their week/balance before they even save
- The rarer the advice, the more the user will trust it

## Visual style

- Inspired by Studio Ghibli: soft, earthy, warm. Think greens, creams, muted forest tones — not the blues and grays of banking apps
- Calming, not clinical. No sharp edges, no alarm-red everywhere
- Should feel hand-warm, like something you'd want to open at the end of the day
- Avoid the "serious finance app" aesthetic entirely — that's what makes people scared to log transactions

## Who it's for

Right now: just the owner. No login, no accounts, no multi-user anything. Treat it like a personal journal — local, private, simple.

Later: may be shared with friends. Build for one person first and do it well.

## Guiding principle

> A finance app you actually open every day beats a powerful one you avoid.
> Make it calm. Make Totoro proud.
