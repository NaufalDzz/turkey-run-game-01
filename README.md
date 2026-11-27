# GOBBLE BREAK: Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/NaufalDzz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/NaufalDzz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original, zero-dependency, 100% offline 2.5D Thanksgiving stealth-chase-platformer starring **Barnaby the Turkey** outrunning **Farmer Jed** across three escalating autumn stages — from the **Golden Farmyard**, through the **Harvest Barn**, and straight across the roaring ovens and gleaming carving knives of the **Farmhouse Kitchen** to freedom!

## Features
- **3 Escalating Stages**:
  1. **Golden Farmyard** — Sunlit autumn maples, red barn, hay-bale stealth cover, ripe pumpkins, and Farmer Jed's patrol cone.
  2. **Harvest Barn** — Warm timber rafters, cider barrels to duck behind, tighter corners, and quicker knife volleys.
  3. **Farmhouse Kitchen** — Checkered oak & cream tiles, roaring open brick Thanksgiving Ovens with sliding roasting pans, spinning Carving Knives with warning arcs, gravy slicks, flour clouds, and the sunlit Freedom Window.
- **Tactical Stealth & Chase Gameplay**:
  - Multi-state Farmer AI (`PATROL` → `? SUSPICIOUS` → `! ALERTED` CHASE → `LUNGE`) with visible vision cones and decoy investigation.
  - Coyote-time Jump & Wing-Flutter Glide, Feather Dash burst with invulnerability frames, Hay/Barrel/Crate Stealth Hiding, and mouse-aimed Cluck Decoys.
  - Score & Combo multipliers, Golden Corn & Cranberry pickups, 3 Feather-Lives, Caught and Escaped Victory screens with run grades (`S+` to `C`) and instant restart.
- **Painterly Gouache Visuals & Procedural Web Audio**:
  - 100% original procedural HTML5 Canvas artwork with warm autumn lighting, comic portrait dialogue callouts, and squash-and-stretch animation.
  - Procedural Web Audio autumn banjo/fiddle groove + gobble, flutter, dash, knife-whoosh, and oven-sizzle SFX with mute toggle.

## Controls
| Action | Keyboard | Mouse |
| --- | --- | --- |
| Move Left / Right | `A` / `D` or `←` / `→` | — |
| Jump & Wing-Flutter Glide | `Space` or `W` / `↑` (hold to flutter) | — |
| Feather Dash | `Shift` | Right-Click |
| Hide in Hay / Barrel / Crate | `E` or `S` / `↓` | — |
| Aimed Cluck Decoy | `Q` | Left-Click (aims toward cursor) |
| Restart / Pause / Mute | `R` / `Esc` / `M` | Click HUD & menu buttons |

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
