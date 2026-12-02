// Stateful gameplay controller and local persistence for DOVETAIL.
import { MAX_HINTS, MAX_TURNS, MAX_WORD_LEN, STORAGE_KEY } from './config.js';
import { analyzeDraft, computeRankSeal, scoreWordMove } from './dovetail.js';
import { suggestSeamHint } from './lexicon.js';
import { createSeededPuzzle, getPuzzle, PUZZLES } from './puzzles.js';

function loadBestScores() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveBestScore(puzzleId, score) {
  try {
    const map = loadBestScores();
    if ((map[puzzleId] || 0) < score) {
      map[puzzleId] = score;
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage unavailability in sandboxed environments.
  }
}

function readBestFor(puzzleId) {
  const map = loadBestScores();
  return Number(map[puzzleId] || 0);
}

/** Create the interactive DOVETAIL workbench session. */
export function createSession(lexicon, audio) {
  const state = {
    screen: 'start',
    puzzleIndex: 0,
    seedCounter: 101,
    puzzle: getPuzzle(0),
    chain: [],
    draft: '',
    turn: 0,
    maxTurns: MAX_TURNS,
    score: 0,
    bestScore: 0,
    streak: 0,
    maxStreak: 0,
    deepestSeam: 0,
    stampsFound: new Set(),
    hintsLeft: MAX_HINTS,
    activeHint: null,
    clasped: false,
    claspLen: 0,
    analysis: null,
    notice: null,
    particles: [],
    shakeTimer: 0,
    lockFlash: 0,
    puzzleDrawerOpen: false,
    elapsed: 0,
    rank: null,
    statusMessage: 'Welcome to DOVETAIL.',
  };

  function refreshAnalysis() {
    state.analysis = analyzeDraft(state.draft, state, lexicon);
    if (state.notice && state.notice.persistForDraft !== state.draft) {
      state.notice = null;
    }
  }

  function spawnSparkBurst(colCenter, rowIndex, color, count) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.17;
      const speed = 35 + (i % 5) * 24;
      state.particles.push({
        col: colCenter + ((i % 5) - 2) * 0.25,
        row: rowIndex,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        life: 0.65 + (i % 4) * 0.12,
        maxLife: 1.0,
        size: 2.5 + (i % 3) * 1.1,
        color,
      });
    }
  }

  function loadPuzzleObject(puzzleObj, screenAfter = 'play') {
    state.puzzle = puzzleObj;
    state.screen = screenAfter;
    state.chain = [
      {
        word: puzzleObj.startWord,
        col: 0,
        overlap: 0,
        points: null,
        stamps: [],
        claspLen: 0,
        isStart: true,
      },
    ];
    state.draft = '';
    state.turn = 0;
    state.maxTurns = MAX_TURNS;
    state.score = 0;
    state.bestScore = readBestFor(puzzleObj.id);
    state.streak = 0;
    state.maxStreak = 0;
    state.deepestSeam = 0;
    state.stampsFound = new Set();
    state.hintsLeft = MAX_HINTS;
    state.activeHint = null;
    state.clasped = false;
    state.claspLen = 0;
    state.notice = null;
    state.particles = [];
    state.shakeTimer = 0;
    state.lockFlash = 0;
    state.puzzleDrawerOpen = false;
    state.rank = null;
    refreshAnalysis();
    state.statusMessage = `Puzzle ${puzzleObj.title}: bridge ${puzzleObj.startWord} to ${puzzleObj.goalWord}.`;
  }

  function startPuzzle(index = 0, screenAfter = 'play') {
    state.puzzleIndex = ((index % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
    loadPuzzleObject(getPuzzle(state.puzzleIndex), screenAfter);
  }

  function startSeeded(seed) {
    const cleanSeed = Math.max(1, Math.floor(Number(seed) || state.seedCounter));
    state.seedCounter = cleanSeed + 1;
    loadPuzzleObject(createSeededPuzzle(cleanSeed, lexicon), 'play');
  }

  function beginPlay() {
    state.screen = 'play';
    state.puzzleDrawerOpen = false;
    audio?.click();
    state.statusMessage = `Started ${state.puzzle.title}: ${state.puzzle.startWord} to ${state.puzzle.goalWord}.`;
  }

  function openRules() {
    state.screen = 'start';
    state.puzzleDrawerOpen = false;
    audio?.click();
  }

  function closeRules() {
    if (state.screen === 'start') {
      state.screen = state.clasped || state.turn >= state.maxTurns ? 'end' : 'play';
      audio?.click();
    }
  }

  function togglePuzzleDrawer() {
    if (state.screen === 'start') state.screen = 'play';
    state.puzzleDrawerOpen = !state.puzzleDrawerOpen;
    audio?.click();
  }

  function closePuzzleDrawer() {
    state.puzzleDrawerOpen = false;
  }

  function appendLetter(ch) {
    if (state.screen !== 'play') return false;
    state.puzzleDrawerOpen = false;
    const upper = String(ch || '').toUpperCase();
    if (!/^[A-Z]$/.test(upper)) return false;
    if (state.draft.length >= MAX_WORD_LEN) {
      state.shakeTimer = 0.22;
      audio?.error();
      return false;
    }
    state.draft += upper;
    refreshAnalysis();
    audio?.key(state.draft.length);
    return true;
  }

  function backspaceLetter() {
    if (state.screen !== 'play' || state.draft.length === 0) return false;
    state.draft = state.draft.slice(0, -1);
    refreshAnalysis();
    audio?.key(1);
    return true;
  }

  function clearDraft() {
    if (state.screen !== 'play' || state.draft.length === 0) return false;
    state.draft = '';
    refreshAnalysis();
    audio?.click();
    return true;
  }

  function applySeamPrefix(prefix) {
    if (state.screen !== 'play') return false;
    state.puzzleDrawerOpen = false;
    const clean = String(prefix || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!clean) return false;
    state.draft = clean.slice(0, MAX_WORD_LEN);
    refreshAnalysis();
    audio?.seam(clean.length);
    state.statusMessage = `Loaded ${clean} overlap prefix.`;
    return true;
  }

  function submitDraft() {
    if (state.screen !== 'play') return { ok: false, reason: 'not-playing' };
    state.puzzleDrawerOpen = false;
    refreshAnalysis();
    const a = state.analysis;

    if (!a.canSubmit) {
      state.shakeTimer = 0.34;
      state.notice = {
        tone: 'error',
        text: a.headline,
        persistForDraft: state.draft,
      };
      audio?.error();
      state.statusMessage = a.headline;
      return { ok: false, reason: a.status, message: a.headline };
    }

    const prevEntry = state.chain[state.chain.length - 1];
    const col = prevEntry.col + prevEntry.word.length - a.overlap;
    const nextStreak = a.overlap >= 2 ? state.streak + 1 : 0;
    const newStamps = a.newStamps;
    const stampsAfterCount = state.stampsFound.size + newStamps.length;
    const completesAllStamps = newStamps.length > 0 && stampsAfterCount === state.puzzle.stamps.length;
    const turnsRemainingAfter = Math.max(0, state.maxTurns - (state.turn + 1));

    const pts = scoreWordMove({
      word: a.draft,
      overlap: a.overlap,
      streakAfter: nextStreak,
      newStampsCount: newStamps.length,
      completesAllStamps,
      clasp: a.clasp,
      turnsRemainingAfter,
    });

    for (let i = 0; i < newStamps.length; i += 1) {
      state.stampsFound.add(newStamps[i]);
    }

    state.turn += 1;
    state.score += pts.total;
    state.streak = nextStreak;
    state.maxStreak = Math.max(state.maxStreak, nextStreak);
    state.deepestSeam = Math.max(state.deepestSeam, a.overlap);
    state.lockFlash = 0.55;
    state.activeHint = null;

    const entry = {
      word: a.draft,
      col,
      overlap: a.overlap,
      points: pts,
      stamps: [...newStamps],
      claspLen: a.clasp.clasped ? a.clasp.claspLen : 0,
      isStart: false,
    };
    state.chain.push(entry);
    state.draft = '';

    spawnSparkBurst(col + a.overlap * 0.5, state.chain.length - 1, a.clasp.clasped ? '#40a36d' : '#edd07b', 14);

    if (a.clasp.clasped) {
      state.clasped = true;
      state.claspLen = a.clasp.claspLen;
      state.screen = 'end';
      state.rank = computeRankSeal(state);
      saveBestScore(state.puzzle.id, state.score);
      state.bestScore = Math.max(state.bestScore, state.score);
      audio?.clasp();
      state.statusMessage = `Goal Anchor clasped with ${entry.word}! Score ${state.score}.`;
    } else if (state.turn >= state.maxTurns) {
      state.screen = 'end';
      state.rank = computeRankSeal(state);
      saveBestScore(state.puzzle.id, state.score);
      state.bestScore = Math.max(state.bestScore, state.score);
      audio?.lock(a.overlap);
      state.statusMessage = `Turn limit reached. Final score ${state.score}.`;
    } else {
      if (newStamps.length > 0) audio?.stamp();
      else audio?.lock(a.overlap);
      state.statusMessage = `Forged ${entry.word} (+${pts.total} pts).`;
    }

    refreshAnalysis();
    return { ok: true, entry, points: pts, ended: state.screen === 'end' };
  }

  function useHint() {
    if (state.screen !== 'play') return null;
    state.puzzleDrawerOpen = false;
    if (state.hintsLeft <= 0) {
      state.notice = {
        tone: 'error',
        text: 'No chisel hints remaining this round.',
        persistForDraft: state.draft,
      };
      audio?.error();
      return null;
    }

    const prevWord = state.chain[state.chain.length - 1].word;
    const usedSet = new Set(state.chain.map((e) => e.word));
    const remainingStamps = state.puzzle.stamps.filter((s) => !state.stampsFound.has(s));
    const suggestion = suggestSeamHint(lexicon, prevWord, state.puzzle.goalWord, remainingStamps, usedSet);

    if (!suggestion) {
      state.notice = {
        tone: 'error',
        text: 'No valid continuation found from current seam.',
        persistForDraft: state.draft,
      };
      audio?.error();
      return null;
    }

    state.hintsLeft -= 1;
    state.activeHint = suggestion;
    const seamPrefix = suggestion.word.slice(0, suggestion.overlap);
    state.draft = seamPrefix;
    refreshAnalysis();
    audio?.stamp();
    state.notice = {
      tone: 'hint',
      text: `Chisel Hint (${suggestion.overlap}L seam): ${suggestion.word} — prefix "${seamPrefix}" loaded!`,
      persistForDraft: state.draft,
    };
    state.statusMessage = `Hint revealed: ${suggestion.word}.`;
    return suggestion;
  }

  function nextPuzzle() {
    const nextIdx = (state.puzzleIndex + 1) % PUZZLES.length;
    startPuzzle(nextIdx, 'play');
    audio?.click();
  }

  function resetPuzzle() {
    if (state.puzzle.seeded) {
      loadPuzzleObject(createSeededPuzzle(state.puzzle.seed, lexicon), 'play');
    } else {
      startPuzzle(state.puzzleIndex, 'play');
    }
    audio?.click();
  }

  function tick(dt) {
    const clamped = Math.min(0.05, Math.max(0, dt));
    state.elapsed += clamped;
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - clamped);
    if (state.lockFlash > 0) state.lockFlash = Math.max(0, state.lockFlash - clamped);

    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.life -= clamped;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      } else {
        p.vy += 48 * clamped;
      }
    }
  }

  // Boot immediately on Puzzle 1 title showcase so the background board is already populated.
  startPuzzle(0, 'start');

  return {
    state,
    lexicon,
    startPuzzle,
    startSeeded,
    beginPlay,
    openRules,
    closeRules,
    togglePuzzleDrawer,
    closePuzzleDrawer,
    appendLetter,
    backspaceLetter,
    clearDraft,
    applySeamPrefix,
    submitDraft,
    useHint,
    nextPuzzle,
    resetPuzzle,
    tick,
    refreshAnalysis,
  };
}
