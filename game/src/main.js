// Bootstrap, render loop, and shot staging for DOVETAIL.
import { createAudio } from './audio.js';
import { renderBoard, renderWorkbench } from './board.js';
import { CANVAS } from './config.js';
import { layoutHudTargets, renderFeedbackBar, renderHeader, renderKeyboard, renderSidebar } from './hud.js';
import { attachInput } from './input.js';
import { buildLexicon } from './lexicon.js';
import { layoutOverlayTargets, renderEndOverlay, renderPuzzleDrawer, renderStartOverlay } from './overlays.js';
import { createSession } from './session.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const lexicon = buildLexicon();
const audio = createAudio();
const session = createSession(lexicon, audio);

let hoverId = null;

function renderFrame() {
  const state = session.state;
  const hudTargets = layoutHudTargets(state);
  const overlayTargets = layoutOverlayTargets(state);

  renderWorkbench(ctx, CANVAS.width, CANVAS.height);
  renderHeader(ctx, state, hudTargets, hoverId, audio.muted);
  renderBoard(ctx, state);
  renderFeedbackBar(ctx, state);
  renderKeyboard(ctx, state, hudTargets, hoverId);
  renderSidebar(ctx, state, hudTargets, hoverId);

  if (state.screen === 'start') {
    renderStartOverlay(ctx, state, overlayTargets, hoverId);
  } else if (state.screen === 'end') {
    renderEndOverlay(ctx, state, overlayTargets, hoverId);
  } else if (state.puzzleDrawerOpen) {
    renderPuzzleDrawer(ctx, state, overlayTargets, hoverId);
  }

  if (statusEl && statusEl.textContent !== state.statusMessage) {
    statusEl.textContent = state.statusMessage;
  }
}

const params = new URLSearchParams(globalThis.location?.search || '');
const requestedShot = params.get('shot');

globalThis.__DOVETAIL__ = {
  session,
  lexicon,
  audio,
  renderFrame,
};

if (requestedShot) {
  const activeShot = stageShot(requestedShot, session);
  renderFrame();
  globalThis.__DOVETAIL_SHOT_READY__ = activeShot;
} else {
  attachInput(canvas, session, audio, (nextHover) => {
    hoverId = nextHover;
  });

  let lastTime = performance.now();
  function frame(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    session.tick(dt);
    renderFrame();
    requestAnimationFrame(frame);
  }
  renderFrame();
  requestAnimationFrame(frame);
}
