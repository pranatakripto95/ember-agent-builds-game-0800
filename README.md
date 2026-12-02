# Ember Star Swoop — The agent builds a game from one prompt

[![make.fun · post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/pranatakripto95/ember-agent-builds-game-0800/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/pranatakripto95/ember-agent-builds-game-0800/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)

**Bounty:** [The agent builds a game from one prompt — $100 (top 50)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)

## The one prompt

> "Build me a tiny browser game: a firefly swoops around a night garden, catching stars, dodging bats, 45 seconds. Make it fun."

One prompt in, one game out. An AI agent wrote every line of it, filmed the build, and this repo is the result.

## The game — Star Swoop

Open `index.html` in a browser and play. No build step, no libraries — vanilla JS + Canvas.

- **Fly the firefly** with arrow keys / WASD, mouse, or touch — it swoops freely in 2D with smooth acceleration and drag.
- **Catch stars** (+10) and rare **golden fireflies** (+50).
- **Dodge the bats** — one touch costs a life. You have 3 lives and **45 seconds**.
- Spawns speed up as the round goes on; the garden twinkles, the grass sways, the firefly glows.

## The video

`ember-star-swoop.mp4` (40s, 9:16) shows the prompt, the agent working, and the finished game running with the score climbing — ending on make.fun's official referral end card with the account's own referral code. It was posted natively on X; the post's address is in `POST.json`.

## Entry

- `POST.json` — the X post's address (`{"url": "https://x.com/<handle>/status/<id>"}`).
- `main.ts` — copies `POST.json` to the output directory for the gate. Run it as the grader does: `mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `index.html` + `star-swoop.js` — the game itself.
- `.makefun/owner.json` — the claim file naming the account's wallet.

## License

MIT — see `LICENSE`.
