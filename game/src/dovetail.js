// Pure DOVETAIL wordplay rules, live draft analyzer, scoring, and rank calculation.
import { MAX_OVERLAP, MAX_TURNS, MAX_WORD_LEN, MIN_WORD_LEN, SCORING, SEAM_TIERS } from './config.js';
import { countContinuations, isValidWord } from './lexicon.js';

/** Find the largest valid dovetail overlap k in [1..4] between prevWord's tail and nextWord's head. */
export function findMaxOverlap(prevWord, nextWord) {
  const prev = String(prevWord || '').toUpperCase();
  const next = String(nextWord || '').toUpperCase();
  const limit = Math.min(MAX_OVERLAP, prev.length, next.length - 1);
  for (let k = limit; k >= 1; k -= 1) {
    if (prev.endsWith(next.slice(0, k))) {
      return k;
    }
  }
  return 0;
}

/** Check whether `word` snaps onto `goalWord` by sharing 2+ ending letters with `goalWord`'s start (or matching it). */
export function evaluateClasp(word, goalWord) {
  const w = String(word || '').toUpperCase();
  const g = String(goalWord || '').toUpperCase();
  if (!w || !g) return { clasped: false, claspLen: 0, direct: false };
  if (w === g) {
    return { clasped: true, claspLen: g.length, direct: true };
  }
  const limit = Math.min(w.length - 1, g.length - 1);
  for (let c = limit; c >= 2; c -= 1) {
    if (w.endsWith(g.slice(0, c))) {
      return { clasped: true, claspLen: c, direct: false };
    }
  }
  return { clasped: false, claspLen: 0, direct: false };
}

/** Return valid non-empty seam prefixes from `prevWord` ordered from 1 to MAX_OVERLAP letters. */
export function computeAvailableSeams(prevWord, lexicon, usedSet, goalWord = '') {
  const prev = String(prevWord || '').toUpperCase();
  const goal = String(goalWord || '').toUpperCase();
  const goalStart = goal.length >= 2 ? goal.slice(0, 2) : '';
  const maxLen = Math.min(MAX_OVERLAP, prev.length);
  const seams = [];
  for (let len = 1; len <= maxLen; len += 1) {
    const prefix = prev.slice(-len);
    let count = 0;
    let claspCount = 0;
    for (const w of lexicon) {
      if (w.length > len && w.startsWith(prefix) && (!usedSet || !usedSet.has(w))) {
        count += 1;
        if (goal && (w === goal || (goalStart && w.endsWith(goalStart)))) {
          claspCount += 1;
        } else if (goal && evaluateClasp(w, goal).clasped) {
          claspCount += 1;
        }
      }
    }
    if (count > 0) {
      seams.push({
        len,
        prefix,
        tier: SEAM_TIERS[len],
        count,
        claspCount,
      });
    }
  }
  return seams;
}

/** Return newly triggered Brass Stamp letters found in the added tail `word.slice(overlap)`. */
export function computeNewStamps(word, overlap, puzzleStamps, stampsFound) {
  const tail = String(word || '').toUpperCase().slice(overlap);
  const foundSet = stampsFound instanceof Set ? stampsFound : new Set(stampsFound || []);
  const newlyHit = [];
  for (let i = 0; i < puzzleStamps.length; i += 1) {
    const stamp = puzzleStamps[i].toUpperCase();
    if (!foundSet.has(stamp) && tail.includes(stamp)) {
      newlyHit.push(stamp);
    }
  }
  return newlyHit;
}

/** Compute itemized points for a forged word move. */
export function scoreWordMove({
  word,
  overlap,
  streakAfter,
  newStampsCount,
  completesAllStamps,
  clasp,
  turnsRemainingAfter,
}) {
  const newLetters = Math.max(1, word.length - overlap);
  const base = newLetters * SCORING.newLetterPts + word.length * SCORING.lengthPts;
  const tier = SEAM_TIERS[overlap] || SEAM_TIERS[1];
  const wordScore = base * tier.multiplier;
  const streakBonus = overlap >= 2 && streakAfter > 0 ? streakAfter * SCORING.streakStepBonus : 0;
  const stampBonus =
    newStampsCount * SCORING.stampBonus + (completesAllStamps ? SCORING.allStampsBonus : 0);
  const claspBonus = clasp.clasped
    ? SCORING.claspBaseBonus + Math.max(0, turnsRemainingAfter) * SCORING.unusedTurnBonus
    : 0;
  const total = wordScore + streakBonus + stampBonus + claspBonus;

  return {
    base,
    multiplier: tier.multiplier,
    wordScore,
    streakBonus,
    stampBonus,
    claspBonus,
    total,
  };
}

/** Compute live validation status, overlap geometry, and readable player feedback for the current draft. */
export function analyzeDraft(rawDraft, state, lexicon) {
  const draft = String(rawDraft || '').toUpperCase();
  const prevEntry = state.chain[state.chain.length - 1];
  const prevWord = prevEntry.word;
  const goalWord = state.puzzle.goalWord;
  const usedSet = new Set(state.chain.map((entry) => entry.word));
  const seams = computeAvailableSeams(prevWord, lexicon, usedSet, goalWord);

  if (state.clasped || state.turn >= state.maxTurns) {
    return {
      draft,
      status: 'complete',
      canSubmit: false,
      overlap: 0,
      previewOverlap: 0,
      tier: null,
      clasp: { clasped: state.clasped, claspLen: state.claspLen, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline: state.clasped
        ? `Bridge sealed! ${state.chain[0].word} → ${goalWord} clasped in ${state.turn} turn${state.turn === 1 ? '' : 's'} (${state.score} pts)`
        : `Round finished after ${state.turn} turns (${state.score} pts) — press Enter for next puzzle`,
      tone: state.clasped ? 'clasp' : 'neutral',
    };
  }

  if (draft.length === 0) {
    const bestSeam = seams.length > 0 ? seams[seams.length - 1] : null;
    return {
      draft,
      status: 'empty',
      canSubmit: false,
      overlap: 0,
      previewOverlap: 0,
      tier: null,
      clasp: { clasped: false, claspLen: 0, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline: bestSeam
        ? `Type a word starting with ${seams.map((s) => s.prefix).join(' or ')} (up to ${bestSeam.tier.multiplier}x)`
        : 'Type an overlapping word to continue the chain',
      tone: 'neutral',
    };
  }

  // Partial overlap preview even while the user is still typing the prefix or short word.
  let previewOverlap = 0;
  const maxCheck = Math.min(MAX_OVERLAP, prevWord.length, draft.length);
  for (let k = maxCheck; k >= 1; k -= 1) {
    if (prevWord.endsWith(draft.slice(0, k))) {
      previewOverlap = k;
      break;
    }
  }

  const trueOverlap = draft.length > previewOverlap ? previewOverlap : Math.max(0, previewOverlap);

  if (previewOverlap === 0) {
    const hintPrefixes = seams.slice(-2).map((s) => s.prefix).join(' / ') || prevWord.slice(-1);
    return {
      draft,
      status: 'invalid',
      canSubmit: false,
      overlap: 0,
      previewOverlap: 0,
      tier: null,
      clasp: { clasped: false, claspLen: 0, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline: `No overlap with ${prevWord}: start with ${hintPrefixes}`,
      tone: 'error',
    };
  }

  if (draft.length < MIN_WORD_LEN || draft.length <= previewOverlap) {
    const tier = SEAM_TIERS[previewOverlap];
    const cont = countContinuations(lexicon, draft, usedSet);
    return {
      draft,
      status: 'typing',
      canSubmit: false,
      overlap: previewOverlap,
      previewOverlap,
      tier,
      clasp: { clasped: false, claspLen: 0, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline:
        draft.length <= previewOverlap
          ? `${draft} locks a ${tier.label} x${tier.multiplier} seam — keep typing (${cont} words)`
          : `Keep typing (${MIN_WORD_LEN - draft.length} more letter${MIN_WORD_LEN - draft.length === 1 ? '' : 's'} min · ${cont} matches)`,
      tone: 'typing',
    };
  }

  if (draft.length > MAX_WORD_LEN) {
    return {
      draft,
      status: 'invalid',
      canSubmit: false,
      overlap: trueOverlap,
      previewOverlap,
      tier: SEAM_TIERS[trueOverlap],
      clasp: { clasped: false, claspLen: 0, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline: `Maximum word length is ${MAX_WORD_LEN} letters`,
      tone: 'error',
    };
  }

  if (usedSet.has(draft)) {
    return {
      draft,
      status: 'invalid',
      canSubmit: false,
      overlap: trueOverlap,
      previewOverlap,
      tier: SEAM_TIERS[trueOverlap],
      clasp: { clasped: false, claspLen: 0, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline: `${draft} is already locked into this dovetail chain`,
      tone: 'error',
    };
  }

  const tier = SEAM_TIERS[trueOverlap];
  const inDict = isValidWord(lexicon, draft);
  if (!inDict) {
    const cont = countContinuations(lexicon, draft, usedSet);
    return {
      draft,
      status: cont > 0 ? 'typing' : 'invalid',
      canSubmit: false,
      overlap: trueOverlap,
      previewOverlap,
      tier,
      clasp: { clasped: false, claspLen: 0, direct: false },
      newStamps: [],
      points: null,
      seams,
      headline:
        cont > 0
          ? `${draft}... (${tier.label} x${tier.multiplier} seam · ${cont} dictionary continuation${cont === 1 ? '' : 's'})`
          : `${draft} is not in the workbench dictionary`,
      tone: cont > 0 ? 'typing' : 'error',
    };
  }

  const clasp = evaluateClasp(draft, goalWord);
  const newStamps = computeNewStamps(draft, trueOverlap, state.puzzle.stamps, state.stampsFound);
  const nextStreak = trueOverlap >= 2 ? state.streak + 1 : 0;
  const stampsAfterCount = state.stampsFound.size + newStamps.length;
  const completesAllStamps = newStamps.length > 0 && stampsAfterCount === state.puzzle.stamps.length;
  const turnsRemainingAfter = Math.max(0, MAX_TURNS - (state.turn + 1));

  const points = scoreWordMove({
    word: draft,
    overlap: trueOverlap,
    streakAfter: nextStreak,
    newStampsCount: newStamps.length,
    completesAllStamps,
    clasp,
    turnsRemainingAfter,
  });

  const badges = [`${tier.label} x${tier.multiplier}`];
  if (newStamps.length > 0) badges.push(`Stamp ${newStamps.join('+')}`);
  if (clasp.clasped) {
    badges.push(`CLASP READY (+${points.claspBonus})`);
  }

  return {
    draft,
    status: 'valid',
    canSubmit: true,
    overlap: trueOverlap,
    previewOverlap,
    tier,
    clasp,
    newStamps,
    points,
    seams,
    headline: `${draft} ready: ${badges.join(' · ')} = +${points.total} pts (Press Enter)`,
    tone: clasp.clasped ? 'clasp' : 'valid',
  };
}

/** Determine the end-of-round artisan rank seal. */
export function computeRankSeal(state) {
  if (!state.clasped) {
    return { title: 'UNCLASPED BENCH', stars: 0, sub: 'Reached turn limit before clasping the Goal Anchor.' };
  }
  const stampsHit = state.stampsFound.size;
  if (state.score >= state.puzzle.par || (stampsHit === 3 && state.deepestSeam >= 2)) {
    return { title: 'MASTER JOINER', stars: 3, sub: 'Goal Anchor clasped with deep seams and full brass stamps.' };
  }
  if (stampsHit >= 1 || state.deepestSeam >= 2) {
    return { title: 'JOURNEYMAN', stars: 2, sub: 'Clean dovetail joinery bridged straight into the Goal Anchor.' };
  }
  return { title: 'APPRENTICE', stars: 1, sub: 'Goal Anchor clasped! Try 2+ letter seams & stamps for higher rank.' };
}
