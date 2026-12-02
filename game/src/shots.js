// Deterministic screenshot staging behind ?shot=start|play|end using real DOVETAIL gameplay actions.

function playDemoWords(session, words) {
  for (let w = 0; w < words.length; w += 1) {
    const word = words[w];
    session.clearDraft();
    for (let i = 0; i < word.length; i += 1) {
      session.appendLetter(word[i]);
    }
    session.submitDraft();
  }
}

/** Advance `session` to a clean, legible deterministic frame for the requested screenshot scene. */
export function stageShot(name, session) {
  if (name === 'start') {
    session.startPuzzle(0, 'start');
    session.state.bestScore = 0;
    return 'start';
  }

  if (name === 'end') {
    session.startPuzzle(0, 'play');
    session.state.bestScore = 0;
    playDemoWords(session, ['MEND', 'ENDURE', 'REACH', 'CHEST']);
    session.state.particles = [];
    return 'end';
  }

  // Default: 'play' cover shot showing live multi-tier dovetail staircase + Clasp-Ready draft!
  session.startPuzzle(0, 'play');
  session.state.bestScore = 0;
  playDemoWords(session, ['MEND', 'ENDURE', 'REACH']);
  session.state.particles = [];
  const draftWord = 'CHEST';
  for (let i = 0; i < draftWord.length; i += 1) {
    session.appendLetter(draftWord[i]);
  }
  return 'play';
}
