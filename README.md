# GOBBLE BREAK III: Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/NaufalDzz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/NaufalDzz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original, zero-dependency, 100% offline **2.5D illustrated storybook Thanksgiving stealth-chase game** spanning **6 escalating stages (`1,200m`)** from the **Coop Yard** to the **Grand Farmhouse Kitchen** — featuring **3 distinct Pursuit Hunters**, **3 playable Turkey Builds**, **18 Barn Refits across 3 Synergy Sets**, **6 live mid-run Dinner Gambits (`[1]` vs `[2]`)**, **3 vertical elevation tiers (Floor · Counter · Overhead Rafters)**, **16 unlockable Feats**, and deterministic seeded runs!

## Features
- **6 Escalating Campaign Stages (`1,200m`)**:
  1. **Coop Yard (`0–200m`)** — Dawn frost, hay-bale stealth cover, Farmer Jed lantern patrols, outdoor smokehouse embers.
  2. **Pumpkin Patch (`200–400m`)** — Golden-hour autumn hills, Barn Hound Buster sniffing floor scent trails.
  3. **Cider Harvest Barn (`400–600m`)** — Brushed oak timber loft with golden sunbeams, overhead rafters, cider barrels, and potbelly stoves.
  4. **Pantry & Smoke Cellar (`600–800m`)** — Vaulted stone arches, Chef Martha joining with carving-knife volleys, gravy slicks, and thermal brine steam updrafts.
  5. **Butcher's Prep Hall (`800–1000m`)** — Coordinated 3-hunter pursuit, overhead cleaver racks, caged coop-mate rescue, and `425°F` prep roasters.
  6. **Grand Farmhouse Kitchen (`1000–1200m`)** — Dinner Bell countdown, blazing `425°F` cast-iron ovens, spinning carving knives, multi-tier butcher-block & pot-rack escape routes, and the glowing Freedom Porch Window!
- **Deep Tactical Systems**:
  - **THE PURSUIT (`3 Hunters`)**: Farmer Jed (search/chase/lunge + volumetric lantern cone), Chef Martha (roaster guard + telegraphed knife volleys), Barn Hound Buster (floor scent-trail tracker countered by climbing rafters/counters, hiding, or aimed Cluck Decoys).
  - **Live Mid-Run Dinner Gambits (`[1]` / `[2]`)**: Real-time risk/reward escape decisions at every stage climax (e.g., *Rafter Vault* vs *Grease Slide*, *Flour Dust Bomb* vs *Pot-Rack Climb*).
  - **3 Playable Turkey Builds**: *Barnaby (Nimble Strutter)*, *Pip (Shadow Bantam)*, *Goliath (Copper Glider)*.
  - **18 Barn Refits (`PLUMAGE` · `SHADOW` · `TRICKERY` Synergy Sets)** drafted between stages + **5 Live Stage Goals**, **Live 2.5D Room Minimap**, **4-Step Momentum Ladder (`STEALTH x1 → UNCARVED! x8`)**, **16 Feats**, and **Seeded Runs (`SAME SEED`)**.

## Controls
| Action | Keyboard | Mouse |
| --- | --- | --- |
| Move Left / Right | `A` / `D` or `←` / `→` | — |
| Jump & Wing-Flutter Glide | `Space` or `W` / `↑` (hold to flutter) | — |
| Feather Dash (i-frames) | `Shift` | Right-Click |
| Hide in Cover / Drop Tier | `E` or `S` / `↓` | — |
| Aimed Cluck Decoy | `Q` | Left-Click (aims toward cursor) |
| Call Live Dinner Gambit | `1` / `2` | Click Gambit Option |
| Pick Barn Refit (between stages) | `1` / `2` / `3` | Click Refit Card |
| Restart / Pause / Mute | `R` / `Esc` / `M` | Click HUD buttons |

## Play Locally
Requires Node.js 22+:
```bash
node serve.ts
# Open http://127.0.0.1:8080 in desktop Chrome
```

## Build MakeFun Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
