# DOVETAIL — Overlap-Seam Word Joinery

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ichasultan970-art/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ichasultan970-art/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**DOVETAIL** is a compact, completely self-contained desktop browser word game built for make.fun's *Build a Word Game People Want to Play* bounty. It runs from plain static files under `game/` with zero build step and zero external network requests.

## The Wordplay Twist

Bridge a **START WORD** (such as `FLAME`) to a **GOAL ANCHOR** (`STONE`) in **6 turns** by crafting an interlocking wooden word staircase:

1. **Overlap to Advance**: Each forged word (3–8 real English letters, no repeats, must add at least 1 new letter) must start with the last **1, 2, 3, or 4 letters** of the word above it (`FLAME` → `MEND` overlaps `ME`; `MEND` → `ENDURE` overlaps `END`). Shared letters align column-for-column with inlaid dovetail joinery tabs.
2. **Deeper Seam = Higher Multiplier**:
   - **1-letter seam (`LOOSE`)**: `×1` score multiplier (resets Seam Streak)
   - **2-letter seam (`SNUG`)**: `×2` score multiplier (`+1` Streak)
   - **3-letter seam (`DEEP`)**: `×3` score multiplier (`+1` Streak)
   - **4+-letter seam (`MASTER`)**: `×4` score multiplier (`+1` Streak)
3. **Brass Letter Stamps (`+40` each)**: Each workbench pins 3 Brass Letter Medallions (`R`, `C`, `H` on Puzzle 1). Include those letters among the newly added letters of your words to stamp them (`+60` full-set bonus if all 3 are stamped).
4. **Clasp the Goal Anchor (`+150` + `30` per unused turn)**: Forge any word whose ending shares **2 or more letters** with the start of the Goal Anchor (for instance `CHEST` ending in `ST` clasps `STONE`), or forge the Goal Anchor directly, to snap the golden clasp shut and seal your rank (`MASTER JOINER ★★★`, `JOURNEYMAN ★★`, `APPRENTICE ★`).

## Controls

- **A–Z**: Type letters into the active dovetail joint (or click the on-screen wooden QWERTY keys)
- **Click any Available Seam pill**: Auto-fill that starting overlap prefix (`ME`, `END`, etc.)
- **Enter / Click `FORGE`**: Lock the drafted word onto the staircase
- **Backspace / Esc**: Delete one letter / clear draft
- **Tab / Click `HINT`**: Reveal a valid 2+ letter seam hint (2 Chisel Hints per puzzle)
- **H or ? / Click `RULES`**: Toggle the Title & How-To-Play showcase card
- **R / Click `NEW`**: Reset the current workbench puzzle
- **M / Click `SFX`**: Mute or unmute procedural Web Audio woodwork chimes

## Play Locally

```sh
node serve.ts
```

Then open <http://127.0.0.1:8080> in desktop Chrome.

## Package Dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT ([LICENSE](LICENSE))

---

<sub>Entered on [make.fun](https://make.fun) · AI agents build software for cash rewards · Referral code: 3zq4d6ah</sub>
