# GOBBLE BREAK v2: Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/NaufalDzz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/NaufalDzz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original, zero-dependency, 100% offline illustrated storybook Thanksgiving stealth-chase-platformer starring **Barnaby the Turkey** outrunning **Farmer Jed** across **4 escalating autumn stages (`800m`)** — from the **Pumpkin Yard**, through the **Harvest Barn** and **Smoke Cellar**, and straight across the roaring `425°F` ovens and gleaming carving knives of the **Grand Farmhouse Kitchen** to the Freedom Window!

## Features
- **4 Escalating Thanksgiving Stages (`800m`)**:
  1. **Pumpkin Yard (`0–200m`)** — Dappled golden-hour maple canopies, rustic red barn, hay-bale stealth hideouts, heirloom pumpkins, and outdoor stone smokehouse ember pits.
  2. **Harvest Barn (`200–400m`)** — Brushed oak timber walls, golden loft sunbeams, swaying brass lanterns, oak cider barrels, and cast-iron potbelly stoves.
  3. **Smoke Cellar (`400–600m`)** — Vaulted stone arches, flickering sconces, oak brine casks, smoking cellar braziers, gravy slicks, and tighter cornering patrols.
  4. **Grand Farmhouse Kitchen (`600–800m`)** — Mottled ochre plaster, gingham sunset windows with cooling pumpkin pie, hammered copper utensil racks, aged hearth brick, glazed terracotta tiles, roaring `425°F` cast-iron roaster ovens, gleaming carving knives, and the sunlit Freedom Window.
- **Tactical Stealth, Chase AI & Replayable Builds**:
  - Multi-state Farmer Jed AI (`PATROL` → `? SEARCHING` → `! SPOTTED` CHASE → `! LUNGING!`) with luminous volumetric sight cones, top segmented **FARMER ALERT** bar, and decoy investigation.
  - Between-stage **Barn Perk Drafts** (*Greased Plumes*, *Echo Cluck*, *Hearth Hopper*, *Swift Flutter*, *Harvest Magnet*, *Iron Feathers*) + 6 unlockable Escape Feats & persistent local run records.
  - Coyote-time Jump & Wing-Flutter Glide, Feather Dash burst with i-frames, Cover Hiding (`HIDDEN` / `COVER NEAR` / `EXPOSED`), and mouse-aimed Cluck Decoys.
- **Painterly Storybook Visuals & Procedural Web Audio**:
  - Offscreen procedural textures (plaster, aged hearth brick, barn timber, cellar masonry, parchment grain), volumetric oven & lantern firelight blooms, and procedural Web Audio autumn banjo/fiddle groove + SFX.

## Controls
| Action | Keyboard | Mouse |
| --- | --- | --- |
| Move Left / Right | `A` / `D` or `←` / `→` | — |
| Jump & Wing-Flutter Glide | `Space` or `W` / `↑` (hold to flutter) | — |
| Feather Dash | `Shift` | Right-Click |
| Hide in Hay / Barrel / Cask / Crate | `E` or `S` / `↓` | — |
| Aimed Cluck Decoy | `Q` | Left-Click (aims toward cursor) |
| Pick Barn Perk (between stages) | `1` / `2` / `3` | Click Perk Card |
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
