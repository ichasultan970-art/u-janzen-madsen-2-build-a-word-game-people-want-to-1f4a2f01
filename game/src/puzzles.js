// Handcrafted workbench puzzles plus deterministic seeded puzzle generator for DOVETAIL.
import { countContinuations } from './lexicon.js';

export const PUZZLES = [
  {
    id: 'hearth-stone',
    number: 1,
    title: 'Hearth & Stone',
    startWord: 'FLAME',
    goalWord: 'STONE',
    stamps: ['R', 'C', 'H'],
    par: 680,
    tagline: 'Bridge glowing embers to dressed granite with deep seams.',
  },
  {
    id: 'forge-relic',
    number: 2,
    title: 'Forge & Relic',
    startWord: 'TORCH',
    goalWord: 'RELIC',
    stamps: ['N', 'S', 'P'],
    par: 620,
    tagline: 'Link firelight to an ancient vault find.',
  },
  {
    id: 'river-shell',
    number: 3,
    title: 'River & Shell',
    startWord: 'RIVER',
    goalWord: 'SHELL',
    stamps: ['A', 'M', 'C'],
    par: 660,
    tagline: 'Follow flowing water downstream to polished mother-of-pearl.',
  },
  {
    id: 'cedar-anvil',
    number: 4,
    title: 'Cedar & Anvil',
    startWord: 'CEDAR',
    goalWord: 'ANVIL',
    stamps: ['L', 'T', 'P'],
    par: 640,
    tagline: 'Join fine timber craft with heavy ironwork.',
  },
  {
    id: 'briar-thorn',
    number: 5,
    title: 'Briar & Thorn',
    startWord: 'BRIAR',
    goalWord: 'THORN',
    stamps: ['W', 'S', 'M'],
    par: 650,
    tagline: 'Weave hedgerow vines cleanly into sharp bramble.',
  },
  {
    id: 'coral-ingot',
    number: 6,
    title: 'Coral & Ingot',
    startWord: 'CORAL',
    goalWord: 'INGOT',
    stamps: ['G', 'B', 'R'],
    par: 650,
    tagline: 'Carry sea reef warmth straight into cast bullion.',
  },
  {
    id: 'maple-charm',
    number: 7,
    title: 'Maple & Charm',
    startWord: 'MAPLE',
    goalWord: 'CHARM',
    stamps: ['D', 'N', 'T'],
    par: 620,
    tagline: 'Carve golden hardwood into a pocket talisman.',
  },
  {
    id: 'amber-orbit',
    number: 8,
    title: 'Amber & Orbit',
    startWord: 'AMBER',
    goalWord: 'ORBIT',
    stamps: ['L', 'F', 'S'],
    par: 660,
    tagline: 'Trace fossil resin upward toward celestial paths.',
  },
];

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Return one of the 8 handcrafted puzzles by index (wrapping cleanly). */
export function getPuzzle(index) {
  const safe = ((index % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
  return { ...PUZZLES[safe], stamps: [...PUZZLES[safe].stamps], seeded: false };
}

/**
 * Build a deterministic, verified-solvable workbench puzzle from an integer seed
 * by walking a 3-to-4-step 2-letter seam chain through the embedded lexicon.
 */
export function createSeededPuzzle(seed, lexicon) {
  const rng = mulberry32(seed);
  const candidates = [];
  for (const w of lexicon) {
    if (w.length >= 5 && w.length <= 6 && countContinuations(lexicon, w.slice(-2), null) >= 4) {
      candidates.push(w);
    }
  }
  if (candidates.length === 0) return getPuzzle(0);

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const startWord = candidates[Math.floor(rng() * candidates.length)];
    const used = new Set([startWord]);
    const path = [startWord];
    const stampPool = [];
    let current = startWord;

    for (let step = 0; step < 3; step += 1) {
      const seam = current.slice(-2);
      const nexts = [];
      for (const w of lexicon) {
        if (w.length >= 4 && w.length <= 7 && w.startsWith(seam) && !used.has(w)) {
          if (countContinuations(lexicon, w.slice(-2), used) >= 2) {
            nexts.push(w);
          }
        }
      }
      if (nexts.length === 0) break;
      const pick = nexts[Math.floor(rng() * nexts.length)];
      used.add(pick);
      path.push(pick);
      for (let i = 2; i < pick.length; i += 1) {
        stampPool.push(pick[i]);
      }
      current = pick;
    }

    if (path.length < 3) continue;
    const endPrefix = current.slice(-2);
    const goalOptions = [];
    for (const w of lexicon) {
      if (w.length === 5 && w.startsWith(endPrefix) && !used.has(w)) {
        goalOptions.push(w);
      }
    }
    if (goalOptions.length === 0) continue;

    const goalWord = goalOptions[Math.floor(rng() * goalOptions.length)];
    const uniqueStamps = [];
    for (let i = 0; i < stampPool.length; i += 1) {
      const ch = stampPool[i];
      if (!uniqueStamps.includes(ch)) uniqueStamps.push(ch);
      if (uniqueStamps.length === 3) break;
    }
    const fallback = ['R', 'S', 'T', 'L', 'N', 'E'];
    for (let i = 0; uniqueStamps.length < 3 && i < fallback.length; i += 1) {
      if (!uniqueStamps.includes(fallback[i])) uniqueStamps.push(fallback[i]);
    }

    return {
      id: `bench-seed-${seed}`,
      number: PUZZLES.length + 1,
      title: `Bench #${seed}`,
      startWord,
      goalWord,
      stamps: uniqueStamps,
      par: 430,
      seeded: true,
      seed,
      tagline: 'Custom dovetail commission generated from your workbench seed.',
    };
  }

  return getPuzzle(seed % PUZZLES.length);
}
