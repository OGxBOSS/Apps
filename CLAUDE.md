# OGxBOSS/Apps

Two single-file web apps on GitHub Pages (ogxboss.github.io/Apps). Whatever is on `main` is live, so merging = shipping.

- `lovecraft/` – Lovecraft, a game launcher: Iron Fall, Door Wars, and Crimson (code name, in progress).
- `street-sheet/` – Street Sheet, a door-to-door sales tracker. It also opens Door Wars from Lovecraft (see below).
- `.github/workflows/` – push-notification watchers (`lovecraft-alerts.yml`, `street-sheet-alerts.yml`) that run on a 5-minute cron.

## How the owner works

- Not very technical. Keep explanations short and plain. Lead with what changed and what to do.
- Doesn't want automatic agreement. If a guess or idea of theirs is wrong, say so and show why.
- Discuss first when a request is a big change or has more than one sensible design. Don't add features nobody asked for.
- No fluff and no dead code. Remove what a change makes unused.

## Rules for every change

- Bump the version (semver) on every change, and add a patch-note entry.
  - Lovecraft: `VER="x.y.z"` in `lovecraft/index.html`.
  - Street Sheet: `const VER="x.y.z",LOG=[...]` plus `<div id="ver">` in `street-sheet/index.html`.
- Patch notes are written for players and users: plain language, no code talk.
- Try to Keep `lovecraft/index.html` small. It is about 1.66 MB now.
- Coins come only from games and wagers. No other way to earn coins.
- Nothing paid: no paid services, APIs or hosting. No second app.
- Performance matters on phones. Nothing may keep running in the background:
  - stop animation loops when their screen is hidden;
  - no work while a game isn't open;
  - long work goes in small slices.
  A past lag bug came from exactly this.
- "Mac" in the owner's dictation means "mech".

## Lovecraft structure (`lovecraft/index.html`)

- The built `index.html` is the source of truth. The old source tree and build script are gone, so edit this file directly.
- It is too big to read whole. Search for what you need.
- Parts of the file:
  - Iron Fall: deterministic lockstep engines inside `/*IFE*/ … /*/IFE*/` markers. The alerts workflow extracts these, so keep the markers intact.
  - Door Wars: engine `DWE` plus UI.
  - `LC`: the launcher, profile and coins.
- **Street Sheet loads Door Wars from this same file.**
  - It fetches `../lovecraft/index.html` and cuts out the first `/*IF{*/ … /*}IF*/` and `/*IFC{*/ … /*}IFC*/` blocks (`cutDW` in `street-sheet/index.html`).
  - It sets `window.LC_DWO=1` (the Door Wars-only build).
  - Any new game code (Crimson) must not end up in that build. Put it inside the existing `/*IF{*/` block, or add a new marker and update `cutDW` in Street Sheet to cut it too.
  - Launcher code must check `DWO` and skip non-Door Wars features.
- Both apps share one origin (ogxboss.github.io). That means localStorage (about 5 MB on iOS) and Cache Storage are shared, so prune old per-game keys.

## Data and secrets

- Firebase Realtime Database over REST: `https://street-sheet-default-rtdb.firebaseio.com/teams/{team}/...`. The team is `twonadt`.
  - Existing paths: `dw`, `if`, `lc`, `members`, `deals`, `chat`, `lc/sn`.
  - The database is open, so never store anything private there.
- Web Push uses VAPID. The public key is in the app code. The private key exists only as the repo secret `LC_VAPID_PRIVATE`. This repo is public: never put the private key or any secret in code, commits or logs.

## Crimson (code name, will be renamed)

A new game inside Lovecraft. Record design decisions here as they are made, so later sessions know them.
