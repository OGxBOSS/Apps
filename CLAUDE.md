# OGxBOSS/Apps

Two single-file web apps on GitHub Pages (ogxboss.github.io/Apps). Whatever is on `main` is live, so merging = shipping.

- `lovecraft/` – Lovecraft, a game launcher: Iron Fall, Door Wars, Crimson (code name) and Knights (working name).
- `street-sheet/` – Street Sheet, a door-to-door sales tracker. It also opens Door Wars from Lovecraft (see below).
- `.github/workflows/` – push-notification watchers (`lovecraft-alerts.yml`, `street-sheet-alerts.yml`) that run on a 5-minute cron.

## How the owner works

- Not very technical. Keep explanations short and plain. Lead with what changed and what to do.
- Doesn't want automatic agreement. If a guess or idea of theirs is wrong, say so and show why.
- Discuss first when a request is a big change or has more than one sensible design. Don't add features nobody asked for.
- No fluff and no dead code. Remove what a change makes unused.

## To-do list

- The owner's to-do list is a Claude artifact: slug `100547be-7fc5-4c88-9350-d049a295189b` (https://claude.ai/artifact/2yjz8fdSeSZsR9hVhVShrz). Keep it current without being asked: move items to "Done recently" when shipped, and add any idea or wish the owner mentions that isn't built right away ("not now", "later", unfinished asks). Use `edit_version` on it.

## Rules for every change

- Bump the version (semver) on every change, and add a patch-note entry.
  - Lovecraft: `VER="x.y.z"` in `lovecraft/index.html`.
  - Street Sheet: `const VER="x.y.z",LOG=[...]` plus `<div id="ver">` in `street-sheet/index.html`.
- Patch notes are written for players and users: plain language, no code talk.
- Game text (menus, help, buttons) says what the player needs, in natural words. Never copy wording from design talk into the game ("working name", "menacing", rule-like phrasing such as "soldiers often go down instead of dying").
- Keep `lovecraft/index.html` lean: efficient code, no bloat. It is about 1.94 MB now (the owner does not mind the size itself).
- Coins come only from games and wagers. No other way to earn coins.
- Prefer free: avoid paid services, APIs or hosting where a free option works (a preference, not a hard rule). No second app.
- Performance matters on phones. Nothing may keep running in the background:
  - stop animation loops when their screen is hidden;
  - no work while a game isn't open;
  - long work goes in small slices.
  A past lag bug came from exactly this.
- "Mac" in the owner's dictation means "mech".
- Test only what could break a game or the app (rules, saves, sync, crashes). Skip tests for small or visual-only changes; the owner reports those. Then ship.

## Lovecraft structure (`lovecraft/index.html`)

- Players online (v0.67.0): while a game is open and visible, `pres` in `LC` writes `/lc/on/{id}` = `{g,t}` every 50 s and deletes it on leaving or hiding. The menu reads `/lc/on` every 30 s while it shows (`plPull`) and puts "N players on now" on each tile (`.lcpl`); entries older than 2.5 min don't count, older than a day are pruned.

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
  - Existing paths: `dw`, `if`, `lc`, `cr`, `kn`, `members`, `deals`, `chat`, `shared`, `accounts`, `lc/sn`, `sv` (Street view team doors, Street Sheet 0.62.0; rule: `"sv": {".read": true, ".write": true, "$cell": {".indexOn": ["m"]}}`).
  - The database is open, so never store anything private there.
  - The Firebase rules only allow folders they list by name. A new game folder needs its own entry (`".read": true, ".write": true`) under `teams/$team`, which the owner pastes into the Firebase console. Without it every read and write there is refused. `cr` and `kn` were added in Lovecraft v0.36.0.
- Web Push uses VAPID. The public key is in the app code. The private key exists only as the repo secret `LC_VAPID_PRIVATE`. This repo is public: never put the private key or any secret in code, commits or logs.

## Street Sheet: Street view (map mode, planned for 1.0)

The owner's design (Dec 2026). 1.0 ships when Street view is done and polished. Names: the current screen is the **Sheet view**; the new map is the **Street view**. The menu tab still says Street. A button in the bottom panel switches views and names the other one ("Sheet" in Street view, "Street" in Sheet view).
- No NEW DOOR. Every house you walk to or past while working counts as a knocked door (with guard rails). Houses on the map are light grey, knocked ones a whiter grey, answered ones take their response colour.
- Stopping 2+ min at a house pops up the response panel for it (closes itself after a minute, like the NEW DOOR panel). About 30 s at an address means you are working.
- Break check: passing many houses at under ~30 s each, moving at car speed, or turning up in a new area asks "On a break?" and suggests when it started (from the last time you were working).
- When unsure which house (tight trailer parks), a pop-up offers about 3 addresses, like the Sheet view does now.
- GPS: a quick fix about every 30 s (60 s if that costs too much), plus one on every house tap and every response. The screen must stay on.
- Tap a house: the camera centres it with a ring of responses around it (sizes shrink to fit more), plus Edit and Add response. The top ~40% shows the goals strip and a house panel (address, owner, earlier responses, teammates' too). Tap off: the map fills the screen under the top stats bar.
- Map: as close as possible to the GTA 6 map style (the style, not its art): tilted 2D-but-3D, polished roads, buildings from their real footprints at their real heights where any source has them (estimated from size otherwise), coloured by state. Buildings with no shape get a generic house model. Three views: tilted 3D (default), flat map, satellite (flat).
- Data: keep Street Sheet's current address and street sources (more accurate than OpenStreetMap, which is only a fallback). Building shapes and heights come from the best free source for the area; addresses and shapes may come from different sources. All automatic, per building: exact shape with its roof if any source has it, else the exact footprint with a roof our code fills in, else a generic house model.
- One side of the street at a time, never both: the side you are closer to. Starting or turning onto a street (new street, cross street) asks which side, with both sides highlighted. Crossing over asks "Switched sides?" (yes/no). Tapping any house, either side, counts it.
- Web app limit: iPhone freezes it when another app is in front, so GPS stops. On reopening, take a fix and fill in the route from the last known spot (houses between count as knocked); if far away, ask about a break with a suggested time, like now. Revisit when it becomes a real app.

### How Street view is built (0.57.0–0.61.0)
- Module `const SV=(()=>{…})()` in `street-sheet/index.html`, just before `// Route map: one drawing routine`. CSS `.sv*` before `#kbar`. `S.sv` = Street view on, `S.svm` = look (0 tilted 3D, 1 flat, 2 satellite). `SV.sync()` (called from `setTab`) runs it only while the Street tab shows, Street view is on and the page is visible; no animation loop when idle.
- Data per cell (`getCell`, cached in IndexedDB as `sv:`+cell for 60 days, at most 40 cells, list in `svk`): building shapes and heights from FEMA USA Structures (ArcGIS, HEIGHT in metres), roads, water, parks and OSM buildings (height, levels, roof shape) from Overpass. Addresses are Street Sheet's own list (`ADL`). `link()` puts each address in the building it sits in, else the nearest within 18 m, else a generic house turned to the nearest road.
- WebGL2 meshes (ground, roads, shadows, houses with gable or flat roofs); house colours come from a state texture (`recolor`, `RC`). A 2D canvas on top draws labels, the you-dot, today's walked track (IndexedDB `svtrk`) and satellite tiles (Esri World Imagery).
- Tap a house (`tapAt`): `select` centres it under the house panel (`panel`, `.svhp`) and puts the response ring around it (`ring`, `.svrb`, positioned with left/top because `button:active` transforms break taps). `opts` gives up to 3 addresses when a building has several or houses are close; the panel shows them as "Which house?" (`alts`, `b.k` = chosen address of a building).
- Doors: `mkDoor` adds a row (fill `'w'` walked past, `'m'` from the map) and turns onto the street with `turnTo` when needed. `doorFor` returns today's door for a house.
- Auto doors (`auto`, each GPS fix; `fix1` also runs on taps and responses, `ping` every 30 s): ignores fixes worse than 40 m and breaks; street changes after 2 fixes (asks the side, `askSide`, odd cyan / even pink); side kept in the sheet as `s.svSide={st,par}`; opposite side within 16 m twice asks "Switched sides?"; 25 s at a house = working (`A.work`), 2 minutes opens it (`prompt`, closes after 60 s); houses on your side within 32 m of the path become doors in walking order; long jumps, car speed, or under 30 s per house twice ask "On a break?" (`brkMaybe`; Yes removes unanswered walked doors since `A.work`). Last spot in localStorage `streetsheet.svlast`; `catchUp` fills in the gap after reopening (same sheet, under 3 h).
- Teammates' doors (0.62.0): `share(r)` (called from `pick`, note and name edits, owner Confirm) queues the row (localStorage `streetsheet.svq`) and `shFlush` PUTs `/teams/{team}/sv/{area}/{member}_{row}` = `{n,s,t,m,u,w,r,ty,nm,no}` (area = lat/lng floored to 0.01°; `m` = when written; `{m,x:1}` when taken back). `tmPull` (from `need`) reads the areas within 450 m of the camera at most every 3 min, only `m` newer than last seen (needs `.indexOn` `m`), and clears entries older than 180 days. `tmRows` lists the others' entries in the panel with `avatarEl` pictures from `cMem`.
- Addresses on the map (0.62.1): `adNeed` (from `here`) downloads the area's addresses with `getMap` when `adCovered` is false (at most every 45 s), then relinks. `tapAt` accepts any building; one with no address offers the nearest addressed buildings within 40 m, else a toast.
- Skip (0.62.0): ring button toggles `S.skip[n|core(st)]` (all sheets). A skipped house is drawn dark, never counted by `auto`, never pops up, and its blank door on today's sheet is removed.
- Needed later (owner, Dec 2026, more notes coming): when a manager sets up a campaign (new team setup), teams opt in separately to sharing their door data with other teams (other campaigns) and to seeing other teams' data. Today everything is shared within one team only.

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

## Iron Fall 3D overhaul (in progress, started v0.38.8)

The owner wants Iron Fall in 3D, keeping its threatening mechs and grim, gory, unforgiving tone. The reference feel is the RTS Defilade (Dec 2026): heavy smoke, explosions with physics, soldiers thrown by blasts, tracers, gunfire you hear at the speed of sound, trenches. Take the qualities, not Defilade's art or look.

### Decisions (owner, v0.38.8)
- Look and trenches together: 3D graphics plus trenches as real gameplay (draw trench lines, soldiers take cover). Trenches change the rules, so they need a new engine version (new wars only; running wars keep their engine).
- Camera: tilted, fixed angle (no rotation). Drag to move, pinch to zoom.

### Decisions (owner, v0.38.11)
- Two speeds replace 1×–30×: **Battle** (today's 10×, 0.4 s steps, plays like a real-time RTS) and **War** (today's 2×, the marathon). Picked when a war starts, fixed for that war. Running wars keep their speed. All timers are in game steps, so they already shrink with speed; no retiming needed.
- Support powers (artillery, recon, smoke barrage, orbital laser) cost supplies instead of a once-a-day cooldown.
- 3D only: remove the Classic and 2.5D views. Raise the camera (the 0.88 rad tilt looked too low). Every object still drawn flat must get a real 3D model. Graphics should look more real, in the spirit of Defilade. Cosmetics (skins) can wait.
- New rules (next engine version): trenches (squads dig a drawn line, about half damage inside, mechs cave them in), buildings you can enter (1–3 floors, soldiers fire from windows and roofs, floors cave in as the building breaks), helicopters (bought at the bunker, about a medium mech's price, max 2, fly anywhere, auto-fire on squads to pin them; mech guns, anti-tank rockets, the bunker and AA guns shoot them down).

### Engine versions (rules)
- `IFE` is the current engine (readable). Older ones are frozen minified copies `IFE14`…`IFE23` in the same `/*IFE*/` block, listed in `engOf` and `ENGS` in `IF`. A rules change bumps `ENG` in `IFE` and freezes the previous one first (copy `IFE`, rename, minify with terser, insert before `const IFE=`, add to `engOf`/`ENGS`). Check the frozen copy matches the old engine on the same seed.
- Running wars move to the newest engine a little after someone opens them (`engUp`, `/rooms/{rid}/sw`), and `G.v` becomes the new `ENG`. So new rules reach running wars too; gate behaviour changes on `G.v>=N`.
- Engine 22 (v0.39.0): support powers cost supply (`PW[w].cost`: recon 2,000, smoke 2,500, artillery 6,000, orbital laser 15,000; `pwOk`). Computer players fire one only with twice its price in hand. Speeds: new wars pick Battle (`sp` 10) or War (`sp` 2) in the lobby; the in-game speed sheet is gone (the top button only says which).

### How it's built
- Module `IF3` inside the `/*IF{*/` block, between `/*IF3{*/ … /*}IF3*/` markers, just before `const IF=`. WebGL2 canvas under the 2D canvas.
- Camera is orthographic and tilted: screen x = ox + x·z, screen y = oy + y·z·cos(tilt) − height·z·sin(tilt). Because x and y stay separable, the existing 2D overlay code (`sx`/`sy`: selection rings, routes, bars, lasso, tags) keeps working on the 2D canvas on top. `toMap`/`toScr` divide y by cos(tilt).
- The game rules (`IFE` engines) don't change for the look. Ragdolls, debris and smoke physics are view-side only (not deterministic, never sent over the network).
- Stages: (1) terrain, hills, roads, water, fog, trees, buildings, camera; (2) soldiers and mechs as 3D models; (3) war feel: smoke, explosions, craters, ragdolls, gore, tracers, muzzle flashes; (4) sound: shot crack and boom delayed by distance at the speed of sound; (5) trenches gameplay; (6) remove 2D.
- Done in v0.38.8 (stage 1): `IF3.warm/frame/hAt/free/ready/can`, tilt `IF3.CT`/`IF3.ST` (0.76 rad since v0.40.0).
  - Built in small steps over several frames (heights, mesh, tile texture, road/track/water/forest mask at 4 px per tile, trees sorted into 16×16 chunks, buildings/cars/bridges/logs). Until ready, `loading()` shows "Building the battlefield…" (or a message if the phone has no WebGL2).
  - In `IF`: `D3()` is true once IF3 is ready. In `draw()`, `sy(y,x)` gives the screen y with the ground height when x is passed, `HY(q)` does the same for a unit, `a3()` hands everything to IF3, `fogCalc()` feeds the GPU fog.
  - Trees: real models when zoomed in; below zoom 9 the forest is painted as canopy in the ground shader. Felled trees vanish because the tree shader checks the tile type.
  - Buildings: damage stage 1 holes in roofs, 2 jagged walls and no roof, 3 rubble. Rebuilt when any stage, car or terrain tile changes.
- Done in v0.38.9 (stage 2): soldiers, mechs (biped, strider, quad, crab, tread; weapons cg/ac/rk/mo/fl/rg), zombie dogs, husks, trucks, paratroopers and the bunker are 3D.
  - Built each frame from simple parts (instanced boxes, cylinders along x, spheres) in `unitsBuild`; `units3()`/`hqs3()` in `IF` hand over what is visible. Mechs scale with `MSZ` (×0.8 tiles), soldiers are about 0.5 tiles tall.
  - Units behind trees or buildings show as a faint see-through outline (drawn after the trees with the depth test reversed).
  - The overlay still draws selection rings, health bars, names, stars and tags. Structures, crates and points of interest are still 2D.
- Done in v0.38.10 (stage 3): war effects on the GPU. The effect lists stay in `IF` (`P2`, `tracers`, `FIRES`, `LIT`, decals); `a3()` hands them over and IF3 draws them. In 3D the 2D drawing of particles, fires and tracers is skipped (`d3_` in `gfxDraw`/`fxDraw`), but spawning, expiry and the boom/impact triggers still run there.
  - Decals (craters, scorch, blood) are painted into pages of 32×32 tiles at 16 px per tile (4×4 atlas of 16 pages, LRU) and mixed into the ground shader. New decals repaint only the box they touch. Off below zoom 7. A body decal paints only its blood pool.
  - Bodies: every body decal near the view is a lasting 3D corpse (`corpses`, its own instance buffers, rebuilt when the view moves 8 tiles or a body appears; cap 700). Gibbed bodies lose head and legs, which lie nearby (`limbs`); burnt ones are charred.
  - Thrown bodies: in 3D, a soldier killed by a blast is thrown 1.2–2.8 tiles away from it, tumbling (`rag3` in IF moves the body decal to the landing spot, `RAG`/`RGM`; `rags` in IF3 draws the flight). Other deaths fall over in place. The dead unit itself is hidden while it has a ragdoll.
  - Particles: smoke, dust and blood mist are sorted soft billboards (heavier and longer-lived than in 2D); flashes, fireballs, fire tongues and shockwaves are additive; tracers, sparks and rail beams are streaks with real start and end heights (shooter found by `hgtNear`); clods, debris, casings, blood drops, gibs, rockets, shells and falling trees are lit 3D parts. Burning wrecks smoke and flame.
  - Up to 8 point lights (blasts, muzzle flashes, fires from `LIT`/`FIRES`) light the ground, models and smoke (`uPL`/`uPC` in `lit()`).
- Done in v0.38.11 (stage 4, all views): each gunshot sound starts with its muzzle flash (`SHT` maps a shot to its tracer time in `spawnFx`), rocket and mortar blasts sound when the shell lands, and every placed sound waits for distance from the screen centre × `SOS` (0.012 s per tile, about 4 m per tile at the speed of sound). Sounds more than 5 tiles away are muffled more the farther they are (lowpass in `sout`).
- Done in v0.40.0: 3D only. The Classic and 2.5D views, the graphics button and all flat map painting are gone (`gfxTick`/`fxTick` only spawn, expire and trigger effects now). Camera raised to 0.76 rad.
  - Every object is now a 3D model built per frame: `props3()` in IF lists capture points (all kinds, owned/ruined/burned out, owner flag), crates, field works (wall, wire, sandbags, foxhole, watchtower, AA gun aiming at its target), own mines, C4, radiation zones (tint, signs, motes), smoke screens, jump-jet trails, team mist (ground discs, z≥6), bombers, recon planes and drones, artillery rockets and the bunker launcher, flares, supply drops with parachute, surrender flag, orbital laser beam. `props()` in IF3 draws them (`cp3`, `cr3`, `st3`, `air3`, …); `PX` adds their point lights.
  - Mech shield is a bubble billboard (type 7) and jumps get a jet flame. Billboard types 5/6 are flat ground discs (alpha/additive). Aircraft cast sun shadows (shadow box goes to height 7 when any fly).
  - Grid lines are drawn in the ground shader (`uGr`). Only UI stays flat on the 2D canvas: rings, bars, tags, routes, lasso, capture/build progress, strike markers, sweep, weather/night overlay. Help pictures still use `soldierDraw`/`mechDraw`/`zDraw`/`hqDraw`/`crateDraw`.
- v0.40.1: the ✕ cancel buttons are gone; Cancel (op `stop`) is on the order wheel when a selected unit is busy.
- v0.41.0: Thermal view button (`IR`, saved as `.ir`, passed as `o.th`; uniform `uTh`). Each part instance carries heat in the fraction of its material value (`HT` in `pushP`: soldiers .56, faces (`SKIN`) .97, guns cold, mechs .55, trucks .5, zombies cold .16, bodies cooling, props .06, aircraft .45). `lit()` turns heat into white-hot grey; effects go grey through `th()`, smoke thins out. `irHud` draws the faint split crosshair and vignette instead of `weather`.
- v0.42.0: real recorded weapon sounds. `lovecraft/ifsnd.mp3` (35 s, mono 32 kHz) holds 26 clips: rifle ×6, sniper `crack` ×2, mech `chain` ×6, `cannon` ×3 (also AA, 4 in a row), `rocket` ×2, `mortar` ×3, `boom` ×4 (small blasts use 1 and 3, big ones 0 and 2). `SMI` lists each clip's start and length; `smpLoad` fetches the file the first time Iron Fall plays a sound and cuts it into buffers (each start is found by the first loud sample); `smp` plays a random clip with a little pitch change, `SMG` sets volumes, and the old synthesized sound is the fallback. All clips are CC0 from Freesound: felix.blume 710084 and 475780, craigsmith 486079, michorvath 427598, LilMati 433858/484036/411567, qubodup 855607/239138/854186/182794/184382/182429/182431 (US military recordings), modusmogulus 752629.
- v0.43.0: the bunker (`hqSheet`) has tabs: Hire (train troops), Medical (retreat setting), Support (command powers, paratroopers, drone), Armory (mech, nuke), More (wagers, black market, cosmetics, give up). Status strip on top (supply, bunker health, troops). Military look: dark grid panel, monospace caps, amber prices (`.ifbnk`, `.ifbns`, `.ifbnt`, `.ifbnp`; `.ifbk` is the old back button, don't reuse it). Last tab kept in `hqTab`. The Medical tab is where paid treatment of wounded squads goes. Since v0.54.0 the tabs sit at the bottom of the sheet (sticky, within thumb reach) as outlined buttons; the open one is amber with a slow shimmer (`ifshim`).

### Squads (owner, v0.43.x; engine 23 from v0.44.0)
- Troops are bought and fight as squads, not single soldiers. Planned in steps, each shipped on its own: (1) squad types, buying, formations, squad retreat (v0.44.0); (2) wounded soldiers who go down and crawl, medics reviving, dragging the wounded only during a retreat, paid treatment in the Medical tab that refills a squad over time (not guaranteed: squads can die on the way back); (3) crates give only supply and specials (blueprints, gold, keycard, core, hazmat, hot cache), gear and deployables become squad kits, the order wheel depends on the squad; (4) about triple time-to-kill from inaccuracy, cover, prone and suppression (long standoffs, not bullet sponges); (5) bigger buildings you can enter and hold, more cover on the maps; (6) trenches; (7) helicopters and AA.
- Running wars don't matter to the owner. `engUp` keeps wars made before engine 23 on engine 22, so squad code needs no `G.v` gates; the UI checks `E.SQD` (and `u.sh0`) so old wars keep the old screens.
- `SQD` in `IFE`: rif Rifle squad (4 rifle, grenadier, medic) 1,800; mg Machine gun team (mg, 2 rifle) 1,100; at Anti-mech team (3 rocket) 1,650; snp Sniper team (2 sniper) 1,000; eng Engineers (4) 1,600; mix Mixed squad (2 rifle, mg, rocket, medic) 2,100 (the Swiss army knife costs a little more than its parts). Trained at the bunker and at held barracks (`AT_SQ`), command `{k:"bs",t,at}` → `buySq`, event `tsq`. CAP still counts soldiers (30); paratroopers count too.
- Members carry `sk` (type), `fm` (formation), `sh0` (squad health pool). Squad health = alive members' HP / `sh0` (`sqF`). New wars start with a rifle squad and a machine gun team.
- Grenadier (`gren`): rifle plus a grenade launcher (`gl`) fired at soldiers 2.2–7 tiles away on its own timer (`cd3`).
- Formations (`FMS`, buttons Spread/Tight/Stack in the selection bar, op `fm`): Spread (default) 1.3 apart, rows of 4, blasts do ×0.8; Tight 0.6 apart, aim ×0.87 spread, blasts ×1.15; Stack single file 0.5 apart, blasts ×1.1, within 3 tiles +30% damage and half the target's cover (storming buildings). Squad members walk to their own spot (`sqWalk`); before, everyone ended on the leader's tile.
- Retreat defaults to 20%. The whole squad falls back in formation when squad health drops below it and heals at the bunker; after that `sh0` shrinks to the survivors. Tap selects the whole squad; the lasso takes whole squads; no merge/split for squads.
- Engine 23 was changed in place while the squad steps landed (no freeze per step: running wars don't matter to the owner, and a frozen copy per step would add about 100 KB each). It was frozen as `IFE23` in v0.51.0; engine 24 is current, and its rule changes are gated on `G.v>=24`.
- Wounded (v0.45.0): a squad soldier whose hit would kill him by less than 30 HP goes down instead (`st:"down"`, hp 1, `dn` tick, `dbu` who downed him). Downed soldiers can't shoot, move, capture, fetch or take orders; aimed fire, stray bullets and the bunker guns skip them, blasts, trampling and dogs still kill. They bleed out after `BLEED` (150 steps) unless dragged; the bleed-out kill goes to whoever downed them. A squad with nobody left standing is dead: its downed men die at once (v0.54.0, in `standing`). Downed soldiers can't be tapped or lassoed into a selection.
- Medics (`wounded()`): a medic with no order, Hold or Attack-move walks to the nearest downed friend within 7 tiles (op `aid`) and gets him up after `RVT` (12) steps with 30% HP.
- Dragging only on a retreat: each downed squad member is given a free retreating squadmate (`ld` on the carrier, `drg` on the carried, carrier at 55% speed). Squad members count as home within 5.5 tiles. A downed soldier who reaches home is carried into the medical wing: `P.med` record (name, class, squad, rank, xp), the unit becomes `gone`.
- Medical tab lists `P.med`. Treat (`{k:"tm",id}`) costs 40% of the class price (`tCost`) and takes 90 steps; he then rejoins his squad at the door if there is room under CAP (`wardTick`). Squad pool on return: max(old `sh0`, roster HP). Computer players treat their wounded when they can afford it.
- 3D: a downed soldier lies on the ground and slowly crawls in place (`dn` in IF3 `soldier`). Selection chip shows "Down".
- Kits (v0.46.0): each squad member spawns with items in `u.inv` from `KIT[sk][i]` (`kitGive` also sets armor for vests and the big magazine); `u.kit` remembers them and a soldier at home gets one missing kit item back every 40 steps, free. Treated soldiers come back with their kit, rank, perks and max HP. The order wheel already follows what the picked soldiers carry, so it differs per squad (smoke, C4, mines, AT mines, suppress for machine guns, salvage for engineers).
- Soldiers pick up a crate within 1.6 tiles (v0.54.0; was a .9 box).
- Map crates in new wars hold supply, keycards, hazmat suits and flare guns (plus the usual blueprints, gold, cores, hot caches); no gear. The black market and the 🎒 screen still work for what is in the shared stock.
- AT mines are plantable now (before, only normal mines were): Plant AT mine on the wheel, mechs and trucks set them off (60% of a mech's HP before armor), soldiers walk over them.
- Long firefights (v0.47.0, about 3× time-to-kill at rifle range from misses, not more HP): squad soldiers' shots spread `SPR` 1.2× wider; a pinned soldier who isn't walking goes prone (`u.pr`, tick; up again `PRT` 12 steps after the last near miss): hit radius `PRH` .29 instead of .38, stray bullets almost never find him, blasts do ×0.6, he aims ×0.85 tighter; suppressed squad soldiers fire `SCD` 1.25× slower. Measured with a duel test (two rifle squads at 6 tiles, ends at a retreat or one man left): 30 → 86 steps; at 4 tiles 14 → 22 (close assaults stay decisive). Re-run that kind of test after any balance change. 3D: prone soldiers lie flat, rifle forward (`o.pr`).
- Buildings (v0.48.0): floors per building `flOf` (block 3 if 6+ tiles else 2; shop, house, church 2; barn, silo, ruin, reactor 1). Floors left `flNow` = share of building health (a 3-floor block at 60% has 2). Each floor holds `bCap` = tiles (min 2) soldiers.
  - A soldier with a Take cover/Enter order standing still on a live building's tile is garrisoned; `garr()` each step sets `u.fl` (top floor first). A shelter order on a building spreads the squad over its tiles (`sqWalk` also covers `shelter`).
  - Floor bonuses: cover .7+.05×floor (max .9), sight +1.5 and range +.6 per floor above the ground, upper floors see over trees, blasts ×.7 inside. Enemies already see a soldier in a building only within 4 tiles.
  - When floors are lost, soldiers above the new top floor take `CAVE` (35) damage (event `bf`); a collapse still does 70.
  - Computer squads with enemies within 26 tiles garrison a building within 3 tiles of a point they hold (`garSpot`) and stay while all are inside.
  - Test (`garr.js`): a rifle squad in a house against a rifle squad holding at 4–6 tiles wins every time, losing 0–3 men; walking up across open ground is suicide; an AT team caves the top floor in within ~16 steps.
  - Map cover: a house or ruin next to most outposts, ruins (`ruin`, 900 hp, broken walls, no roof), hedgerows (tree lines 4–8 long) and rubble patches in open fields.
  - 3D: floors are .5 high (window rows match). Garrisoned soldiers are drawn at their floor (`flZ` in IF; on the roof of a flat-roofed block or shop when on the top floor); `ipos` returns the height as a third value, which `HY` and `o.fz` use. The chip says "Inside" or "Floor N".
- Trenches (v0.49.0): field work `trench` in `BLDS` (⛁60 a square, 14 steps, drawn as a line like walls). `any:1` lets any squad soldier dig (`canB`). Inside (`trAt`/`inTr`, done and within .6 of the square): cover .55, seen only within 3.2 tiles, blasts ×.5. Blasts and shots never destroy one; an enemy mech stepping on a square caves it in (`trample`: hp 0, 40 damage to soldiers there, event `tcv`).
  - Take cover on a trench spreads the squad along that trench line (nearest squares first). Computer squads near enemies also hop into their own trenches (`garSpot`), and computer engineers dig a 5-square trench in front of held outposts and the town, facing the nearest enemy bunker.
  - Test (`duelT.js`): a rifle squad in a trench at 6 tiles loses about a third as many men as in the open.
  - 3D (v0.57.0): trenches are drawn as one winding line. `trNb` (engine, exported) finds a square's neighbours: same owner, side by side, plus diagonal ones no square joins. `trLine` gives its smoothed centre (halfway to the neighbours' average) and the line direction. `props3` passes `c` (centre) and `lk` (neighbours' centres); `st3` draws a pit and two continuous dirt walls from the centre to each midpoint (normals mitred at the centre, so pieces meet), with a rounded cap at an end. Soldiers in one are drawn .2 lower (`trIn` in IF).
  - Take cover on a trench uses spots along `trLine` (2 per square, ±.3 along the line, slight sideways jitter).
  - A downed squad soldier counts as home within 7.5 tiles (was 5.5): a carrier's retreat spot can be just outside 5.5, and the man used to bleed out there.
- Helicopters (v0.50.0): `HELI` (1,000 hp, armor 40, speed .36, sight 10, ⛁8,000, max 2, flies at height 2.2). Bought in the Armory tab (`{k:"bh"}` → `heliBuy`, event `hb`); units `k:"h"`, `cl:"heli"`, named Hawk N, weapon `hg` (door gun: range 8, 4 damage, bursts, suppresses soldiers within 1.8 of the target). `heliStep` flies straight to the order spot, firing on the way, repairs within 3.5 of its own bunker when idle, crashes at 0 hp (blast, event `hdn`). Orders: move, attack-move, hold, fall back.
  - Only `AAW` weapons (mech chaingun, autocannon, rockets, railgun, RPG, door gun) can target one; the door gun never targets mechs. Blasts and stray bullets skip helicopters; a splash shot that lands within .8 hurts it directly. AA guns shoot hostile helicopters within 11 tiles. Cover against air fire (`airCov`): building .9, forest .6, trench .4, rubble .2.
  - Fixed in the same version: a bullet stopped by cover could still hit its target through the stray-bullet check (`blk` in `fire`), so cover now really protects.
  - Computer players buy one late (step 3000+, with ⛁6,000 to spare), send it at the nearest soldiers and pull it back below 35%.
  - Test (`heli2.js`): a rifle squad in the open lasts about 210 steps against one, in forest 600+; an anti-mech team downs it in about 80.
  - 3D: `heli` in IF3 (spinning rotor with blur disc, tail rotor, team stripe, wreck when dead). `ipos` gives the height, taps pick it at its height.
- Soldier behavior (engine 24, v0.51.0): `seekCov` each step. A squad soldier with no order, Hold, or Attack-move stopped on a target, who has a target (`u.tgt`) and isn't prone yet, checks once per `CKT` (40) steps: if his cover is under .5 he dashes to the best spot within 2 tiles (1 with an order) that is .25 better (`cvAt`: building .75, trench/foxhole .55, sandbags .5, forest .35, rubble .3) and still keeps the nearest enemy in rifle range. Idle soldiers going into a building get a shelter order (garrison); others get op `cov`, which turns back into Hold, or resumes the Attack-move once the fight there is over.
  - Pinned (prone) soldiers stay down: in tests, getting up to run under fire cost more men than it saved. In a CPU war, garrison time went up about 2.5× and losses went down a little.
- Soldier models (v0.52.0): `soldier()` in IF3 is a rig. Legs and arms are two-bone IK (`ik`, thigh/shin .115, upper arm/forearm .11), and the hands grip the gun (`GRIP` per class, `gun()` builds each weapon). It has a vest, pouches, pack (medic bag, engineer tools), neck, helmet with brim and a team-colour band, team-colour armbands, and boots.
  - Rounder parts (v0.58.0): limbs are cylinders (`seg(1,…)`) with sphere joints (`sph`: shoulders, elbows, knees), rounded body and vest, rounded boots. `gear()` builds body, vest and class kit; `hat()` the headgear. Classes read from above: rifleman pack and bedroll; grenadier grenades on the chest; medic white helmet with a red cross on top, white left armband, white bag, no vest; machine gunner bigger vest, ammo box, brass belt; rocket trooper two tubes over the shoulders; sniper boonie hat and leafy tufts, no vest; engineer goggles, tool pack, shovel; paratrooper big round pack; Red Patrol soft cap, no vest.
  - Poses: stand and aim; walk cycle with port arms; crouched run when pinned or dragging (hips lower, leaning forward); kneel behind cover (`o.cv` = in a building or standing with `covOf` ≥ .3) that rises to aim while the soldier fires (`o.fi`: `FIRT` holds the time of his last tracer); prone; down (crawling); being dragged (on his back, head toward the carrier, arms up, `o.drg`); the carrier reaches back to him (`o.ld`, `o.dx/dy`). Kneeling eases in and out through `SPM` (per id, cleared above 900).
- Orders react fast (v0.55.0): `LAG` is 250 ms (was 1200). `post()` also puts a local copy of each order (`lc:1`, key `~N`) into `cmds` at once, so it runs and its route line shows right away (`PQ` in `routes`). When the server copy comes back, `add()` drops the local copy (matched by `cj`, canonical JSON without p/ts/key) and rewinds (`rewind`) if the timing moved. Snapshots every 5 ticks (8 recent + 12 every 100 ticks + the first). Saves are skipped while any local order is unconfirmed. A fresh replay of the server orders matches the live state (only field order differs).
- Fog of war on effects (v0.55.1): additive billboards (flashes, shockwaves, flames, shield) and streaks (tracers) are multiplied by 1 − fog; point lights are dimmed by (1 − fog)² at their spot before the 8 brightest are picked. Before, fires under the fog glowed bright orange.
- Looser squads (v0.56.0): `formation` shifts each squad member's spot by a hash of his id and the target (`hsh`): up to ±35% of the spacing in Spread, ±25% in Tight, ±12% in Stack. Take cover on a trench makes 2 spots per square (hashed, within .3 of the centre), sorts them by distance plus noise, and hands them out at least .6 apart, so men don't line up one per square.
- Dead soldiers (v0.56.0): `soldier()` picks one of 4 poses from the body's seed (`dp`): on the back with an arm out, face down with an arm forward, curled on the side, on the back with a knee up and an arm over the head. The head turn and the dropped rifle vary too. Downed soldiers keep the old pose.
- Owner tweaks (v0.59.0): Daytime fog is off by default in new wars (lobby `df`, stored 1 only when turned on). The mech scan radar on the map is drawn at about a third of its green (`radarPaint(…, k)`, `k` .35 in `scanDraw`; help pictures keep 1). Soldier XP gains are ×.45 (`gainXp`; player XP unchanged). Field work prices: sandbags ⛁50, barbed wire ⛁35, concrete wall ⛁90 a square (were 150/100/250); trench, foxhole, watchtower and AA gun unchanged. An ambush that has been set for `AMBQ` (25) steps ends when an order is queued behind it (`done`); a plain new order always replaced it.
- Cancel while drawing (v0.60.0): while a wall, wire, sandbag or trench line is being drawn (`wdrag`), a round ✕ (`.ifxz`, `xZone`) shows under the top banner. Over it (`overX`, radius + 14 px) it turns red and the line stops following the finger; letting go there builds nothing. (`.ifx` is taken by another element.)
- Rally points (v0.61.0): command `{k:"rl",at,x,y}` (no x clears) sets `P.rl[at]` (`""` for the bunker, the capture point id for a barracks). `buySq` gives a new squad an attack-move there. `rallyRow` (above `sqBtns`, so both the Hire tab and the barracks screen have it) has Set rally point / Move / Clear, using `pickSpot`. `rallyDraw` puts a flag in your colour and a dotted line from where they are trained.
- Crossings (v0.62.0, look only): where a wall, wire, sandbag or trench square sits on a track, road, dirt or bridge tile, `props3` sets `xg` and `st3` draws a tunnel through the wall (while it is above 60% health), a gap in the wire and sandbags, and a plank bridge over the trench. The rules are unchanged: soldiers still can't pass wire or walls there; trucks ignore field works as before.
- Mech footsteps (v0.63.0): `gfxTick` counts footfalls from the same leg phase IF3 draws (`t*sp+id`, sp 6.5 light / 4.2 / 3 super, a foot lands every π), so each thud matches a foot touching down. Each footfall puts down dust, plays `stomp` (synth: deep sine, mid triangle and low noise thud for phone speakers, clank; volume by class: light .55, medium .8, heavy 1, super 1.3) and, zoomed in (`view.z`≥28), shakes the screen slightly, less with distance from the screen centre (`stomp` in IF). Tread mechs only raise dust.
- Watch a battle (v0.64.0): menu button → pick 2–6 computer players (`watchSheet`/`watchStart`). Runs only on the phone: map from `genOff`/`gen`, local `meta` (Battle speed, day fog on), join commands `{k:"j",cpu:1,p:"w0".."w5"}` as the only `cmds`, `rid=null` so every save and network call skips itself, `explored` all 1. `WT` holds speed index (`WSP` ½×–8× of Battle), play/pause, `pov`. `loop` runs `watchStep` (steps by its own clock, 14 ms budget) and draws with `wNow()` so movement interpolates and animation follows game time. The replay bar `.ifrpb` becomes the watch bar (pause, speed, view, Done). View: "Whole map" (fog off) or a player's eyes (`computeVis` uses `WT.pov`). Body class `ifwt` hides Bunker, Squads, supply, coins, gear and the speed chip. End: `watchOver` (no rewards), "Watch another", Done; `menuShow`, `pickGame` and `shut` end a watch first (`watchEnd`). Replays are off while watching. `DN` is the clock `draw` was given; the mech footstep phase uses it so it matches IF3.
- Order wheel on the spot (v0.65.0): `openBubble` places the wheel in `.ifstage` coordinates (it used to use the whole screen, so it sat about 57 px, the top bar, below the finger). If the wheel would not fit around the tapped spot, the camera moves the spot inward (pan, then zoom in by ×1.12 steps up to 90 when the map edge stops the pan) so the wheel stays centred on it. `BUBXY` holds where the wheel really opened; the build wheel and the Queue toggle reopen there.
- Crossings and income (v0.66.0): own soldiers walk through their own wall or wire where it sits on a track, road, dirt or bridge tile (`xgT`); enemies still can't. `grid`/`path` take the owner (`o`), and the grid is cached per owner only when that owner has such a crossing (`XO`); the step check skips `BK` for them (`xgOk`). Sandbags never blocked anyone. The bunker pays 2 supply a step (was 1); points still pay through trucks (`RATE`: outpost .3, depot .8, town .6, radio .3 a step).
- Army screen pictures (v0.53.0): `IF3.pic({cl,sk,tc},w,h)` draws one soldier off screen (its own framebuffer at 2× size, one warm point light, no fog or shadow), reads it back and returns a cached data URL (key: class, skin, team colour, size; cleared above 60). `solFig` in IF uses it (46×54) and falls back to the old SVG figure until the 3D view is ready.

## Knights (working name, will be renamed)

A survivors-style game for phones, dark fantasy, full 3D on the GPU (WebGL2). Record design decisions here as they are made.

### Where it lives
- All inside the `/*IF{*/` block, after Crimson, in this order: `KD` (every balance number, one table) + `KS` (simulation), `KB` (model builder), `KM` (models and poses), `KG` (WebGL renderer), `KV` (view: effects, gore, sound), `KN` (screens, controls, multiplayer). CSS (`.kn*`) at the end of the `/*IFC{*/` block.
- Launcher tile key `kn`; `KN.open()` / `LC.back('kn')`; body class `knon` while open. Version `GV.kn`.
- Save: localStorage `lovecraft.kn` (profile: gold, discovered and unlocked weapons, chosen look, settings) and `/teams/twonadt/kn/p/{id}`. Solo run in progress: `lovecraft.kn.run`. Multiplayer rejoin record: `lovecraft.kn.mp`.
- Multiplayer: `/kn/ix/{lid}` (lobby list), `/kn/l/{lid}` (lobby, signalling `sig`, relay `up`/`dn`, snapshots `sn`/`snap`). Clean old lobbies up; the database is shared.

### How it works (keep these)
- The simulation is deterministic lockstep at 30 ticks a second: its own random numbers and its own sin/cos (no `Math.sin`/`Math.random` in `KS`), plain JSON state, `KS.hash` to check sync. Any change to `KS` must keep this.
- Multiplayer is a star: clients send input to the host; the host sends one frame per tick with everyone's input. WebRTC data channel when it connects, Firebase relay otherwise.
- The host never waits for late input (v0.4.1). Before that, a slow link slowed the whole game for everyone (20% speed in a test with 0.6s round trips). Each guest's newest input goes into the host's next frame: extra joystick inputs are dropped, taps and dashes never are. A missing input repeats the last joystick. The host only stops when a guest is away or hasn't been heard from in 2.5s. Guests keep a small buffer of frames that grows after a stall and shrinks when things are calm. A guest on the relay feels its own steering late (about the round trip), but the game no longer slows down.
- Guest catch-up (v0.4.7): after a sync mismatch the guest downloads a snapshot. It used to wipe the frames that arrived during the download, leaving a gap it waited on forever: the guest's picture froze at that moment while the host still got its steering. Now frames past the snapshot are kept, the host answers any `hi` it still has the frames for, and a guest missing the next frame while later ones wait asks again after 1s. `hudK` resets with each HUD build.
- Lobbies carry the host's Lovecraft version (`v`). A guest on another version can't join: an older guest is offered a reload, a newer one is told the host must reopen Lovecraft. Mismatched versions run different rules and drift apart.
- Models are 3D point clouds built from shapes in code, built in small time slices on open. Capes are cloth moved on the GPU. Detail drops by using fewer, bigger points when the frame gets slow; the screen resolution is never lowered.
- Leaving the screen always pauses (solo and multiplayer). In multiplayer, if a player leaves, everyone waits with "Waiting for (name) to reconnect". The host can save and stop; the lobby can be resumed later.
- The renderer releases its GPU context when a run ends, so every run gets a fresh canvas.

### Design decisions (v0.1.0)
- One-thumb joystick that appears where you touch (WASD/arrows too). Weapons attack on their own. Portrait and landscape both play. The camera slowly zooms out over the run, and further each time a knight joins your company (v0.1.1), so the company keeps about the same share of the screen.
- 4 starting knights on horses with capes (Pole Arm, Greatsword, Flail, Crossbow); 12 player colors. Other weapons become starters once found in a run and bought with Knights gold (its own currency; Lovecraft coins are not used).
- Each extra weapon is a companion knight riding in your color, no cape, its own helmet. Max 6 weapons with the starter. Level-up cards only upgrade weapons you own, never offer new ones.
- New weapons come from bosses and roaming mini-bosses: each player gets a private pickup that stays until taken, which shows 3 knight cards (model, name, one sentence).
- Hearts: a normal hit costs half a heart, a boss hit a whole heart. A hit on any companion counts. The company dies together. Your hits knock enemies back and reset their wind-up.
- XP is per player. Solo level-ups pause the game; in multiplayer the cards show small and see-through at the top while play goes on.
- Soul shards with magnet pull; rerolls only drop from enemies; elites drop chests; heal flasks; a rare map-wide magnet.
- Bosses at 5, 10 and 15 minutes (beating the 15-minute boss wins). Elites every 40s, mini-bosses every 100s. Duplicate bosses are fine.
- Full gore with a Full/Reduced/Off setting, plus screen shake and sound switches. Sound is synthesized (WebAudio).
- No "what's new" list in this game.

### Added in v0.3.0 (fast pass; a polish pass is planned)
- Double tap on your knight pauses. Double tap anywhere else: the whole company dashes that way, untouchable, 12s wait (6s if you started as the Pole Arm). Sent as input action 10 with the direction. HUD shows "Dash ready" / "Dash Ns".
- Companions ride close (`slots` in KD), as an extension of you, not a shield. Any hit on any of them costs your half heart.
- Crossbow does less damage than the others (ranged advantage). Flail gets 1 ball, plus 1 at level 2 and level 4.
- Hazards: cultists leave a bomb that flashes faster and bursts after 1.6s (half a heart). Burning pits on the map (their own random stream from the seed, so trees didn't move) cost half a heart.
- New weapon: Spell Book, a mage in a pointed hat who calls fireballs down onto marked spots.
- New items: Twin Strike (melee double hit), Volley (+shots), Piercing, Ricochet, Chain Lightning. Mending now heals half a heart on a kill (1% per level). Up to 8 items.
- Later (owner's list): many more enemies, more items and weapons, and no level cap, so builds can get absurdly strong. The owner wants these added slowly, a few at a time.

### Added in v0.4.0 (polish pass)
- Auto-run: a toggle at the top of the run screen, on by default (`pro.set.run`, saved in the profile). When the thumb lifts, the company keeps riding in the last direction; steering still works.
- Double tap now needs two quick taps (each under 220 ms and under 20 px of movement), so normal steering never triggers a dash or pause.
- Spell Book fireball marks are very faint on purpose (the owner asked, so the screen doesn't crowd). Spell Book damage was cut hard; it was far above every other weapon.
- New mob: Skeleton (`skel`), comes in packs of 5 from 2:30, fast and fragile.
- New boss design: The Bone King (`king`), a crowned skeleton with a dark rune blade. Fires rings of bone shards with gaps every 6s when you're within 450, and summons skeletons. Boss order: Gravelord at 5:00, Bone King at 10:00, both together at 15:00 (beat both to win). Boss code checks `boss:1` in `KD.enemies`, not names.
- Enemy models can set `hand` for where their weapon sits.
- Pole Arm lunge (v0.4.2, stacking from v0.4.3, the owner's design): every third thrust stores a lunge (`w.lg`, no cap). Stored lunges fire one per thrust, only toward a target within 60° of where you're riding (`lungeCos`). Before, most lunges pulled you sideways or back into enemies. They show as gold dots in rings under the knight, 16 to a ring (up to 80 dots drawn). From v0.4.6 (the owner's design): a lunge never pulls toward a target. It darts straight along the riding direction (velocity, or facing when still), 70 units in 0.24s, untouchable, and crashes through: each foe touched is hit once and thrown aside (`crashKb`). Stored lunges fire back to back (0.08s gap, `lungeGap`), separate from the thrust timer, whenever a foe is within the cone (cos .8, about 37° each side). Ordinary thrusts aim at the nearest foe anywhere, and every third one stores a lunge. Bot survival with the Pole Arm went from about 102s to 140–170s. In the same test Flail was lowest (61s) and Crossbow highest (324s); no change yet.
- (v0.4.5) Other players off screen: an arrow in their colour at the screen edge (kept below the top HUD). `KV.toScreen` had been reading a camera that never moved, so name tags and weapon arrows were wrong until v0.4.5.

### Main menu (v0.2.0)
- Your knight sits at the top: a 3D picture (a few kept) with ‹ › arrows through the knights. A found but locked one shows dimmed with an "Unlock" button. A colour swatch beside the picture opens a dropdown of the 12 colours.
- Below: Continue / Rejoin when there is something to go back to, Ride out alone, then "Battles waiting": open lobbies kept live (a stream on `/kn/ix` that runs only while the title shows and the screen is on), tap one to join. Your own saved battles show there too with Resume and ✕. Then Host a battle, Settings, Back to Lovecraft.
- Sideways: picture on the left, buttons on the right.
- (v0.4.4) The arrows go through every knight. Not found yet: black shape plus how to find it (beat a boss or mini-boss and pick it from the drop), no Unlock button. Found knights are saved the moment you take one in a run, not only when the run ends.
- (v0.4.4) Menu pictures share one hidden drawing surface that stays up while the menus show (`picOff` frees it when a run starts or Knights closes). Making a new one per picture froze every arrow tap for about 1s. The renderer ignores context-lost events from any canvas but the current one: in v0.4.4 the released menu surface's late loss event switched off the battle renderer, so the picture froze while the game ran (fixed in v0.4.5).
- The end screen's way out is called "Main menu".
- The title just says KNIGHTS (the "working name" line above it was removed in v0.54.0: notes meant for Claude must never become game text).
