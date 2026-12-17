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

### Where it lives
- Code: `const CR=(()=>{…})()` at the end of the `/*IF{*/` block; CSS (`.cr*`) at the end of the `/*IFC{*/` block. So the Door Wars-only build never carries it.
- Launcher tile key `cnc` (name still "Code Name Crimson"). `CR.open()` / `LC.back('cnc')`; body class `cron` while open.
- Save: localStorage `lovecraft.cr` and `/teams/twonadt/cr/p/{id}` (newest `u` timestamp wins). Ghost team: `/cr/g/{id}` = `{n, t:[{c,s,x,r,m,t}], ts}`.
- In-game patch notes: `NOTES` in the CR code (version `CRV`), shown from the hub. Also bump `GV.cnc` in the launcher.

### Design decisions (v0.1.0, updated through v0.3.0)
- Auto battler + gacha. 5×5 grid per side, max 5 characters on the field. The grids touch with no gap (field is 5 wide × 10 deep). The field is mossy stone slabs, lit in a light tone. You can't see the enemy formation before the fight.
- Phone upright: your team at the bottom. Sideways: your team on the left. Same fight, only the camera turns. Ability buttons float in a column on the right, at the bottom, over the field, so the field can use the whole screen.
- Gold is Crimson's own currency, separate from Lovecraft coins. A fight pays 1 for a loss, 2 for a draw, 3 for a win. HP pools were raised about 80% in v0.3.0 so fights average about 40s, which leaves time for timing decisions. Fights last at most 90s; after that, more HP left wins (within 5% is a draw).
- Summons: the first 5 are free and always give 5 different characters. After that the price starts at 10 and goes up by 2 per summon, capped at 30. Characters at max stars leave the pool.
- Stars: duplicates are star XP. Total duplicates needed for ★2–★6: 1, 3, 5, 8, 12. ★1 = active ability, ★2 = Ability (a Pokémon-style trait), ★3–★6 = small upgrades. Every star also adds 8% HP and attack.
- Each active ability works once per fight. It winds up first. Upright: a ring fills under the character. Sideways: a bar fills over their head. A Stun or Freeze during the wind-up cancels the ability for good. This is the main skill ceiling. Wind-ups are 0.6–3s so players can react, and the ability's name shows over a winding character. Pressing everything at the start should not be the best play (check this with a timing test after balance changes).
- Opponents are ghosts: other players' saved teams, run by the computer. A house team fills in when there are none. There is no live play.
- Behavior screen: one row per fielded character: card, maneuver button (tap to cycle), timer button.
  - Maneuvers: Defender, Retreat, Flank, Dive, Hold, Avenge, Finisher, Disrupt, Evade, Kite, or none. Each one is a single move made once per fight when its trigger happens, not a whole-fight behavior.
  - Timers (1–60s, or AUTO) only apply when your ghost is fighting. In your own fights you press the buttons.
- Synergy comes from effects and combos (Burn, Chill→Freeze, Soak, Bleed, Stun, Mark, Haste, Weak, Shield; Shatter, Steam, Conduct, Doused). Tags are role + element only. No family/set bonuses (the owner was against forcing same-family teams).
- Effects also include Blind (attacks miss) and Asleep.
- Dead Air (v0.3.0) is the dedicated counter. Her active, Interrupt, cancels the enemy wind-up closest to finishing. If none is winding, she goes On Air and cancels the next one the moment it starts. She is fragile on purpose. Every lost ability goes through one helper (`lose`), which her ★2 Ability listens to.
- Characters idle in battle (two-frame idle plus breathing on the real clock), including during the intro.
- Roster (21): Mother Brine, Bellwether, The Tin Groom, Vespera, Juniper Volt, Hush, Tallow, Player Two, Velvet Saint, Gutterbloom, Obol, Pallbearer, Dust, Hymn, Kiln, Nectar, Zed Sepulchre, Murk, Matchstick, The Understudy, Dead Air. Pixel sprites are drawn in code (32×38, 12 frames).
- Hub: title reads "code name" over "CRIMSON". Buttons sit at the bottom for reach, with cycling "how it works" tips above them.
- Summons play a charge-up (tap to skip) and then a reveal. Formation tiles glow in the character's element color.
- Sound is synthesized in code (WebAudio), with an on/off switch on the hub. The audio is suspended when the game closes.
