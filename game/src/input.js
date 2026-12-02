// Desktop keyboard and scaled canvas pointer controls for DOVETAIL.
import { CANVAS } from './config.js';
import { layoutHudTargets } from './hud.js';
import { layoutOverlayTargets } from './overlays.js';

/** Convert client pointer event coordinates to logical 1280x720 canvas coordinates. */
function toCanvasCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return { x: -1, y: -1 };
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS.width,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS.height,
  };
}

function findHit(targets, x, y) {
  for (let i = targets.length - 1; i >= 0; i -= 1) {
    const t = targets[i];
    if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) {
      return t;
    }
  }
  return null;
}

/** Attach keyboard and pointer event listeners to drive `session` and `audio`. */
export function attachInput(canvas, session, audio, onHoverChange) {
  function activeTargets() {
    const state = session.state;
    const overlayTargets = layoutOverlayTargets(state);
    if (state.screen === 'start' || state.screen === 'end') {
      return overlayTargets;
    }
    const hudTargets = layoutHudTargets(state);
    return state.puzzleDrawerOpen ? [...hudTargets, ...overlayTargets] : hudTargets;
  }

  function runTargetAction(hit) {
    if (!hit) return;
    switch (hit.action) {
      case 'beginPlay':
        session.beginPlay();
        break;
      case 'rules':
        if (session.state.screen === 'start') session.closeRules();
        else session.openRules();
        break;
      case 'hint':
        session.useHint();
        break;
      case 'puzzles':
        session.togglePuzzleDrawer();
        break;
      case 'closeDrawer':
        session.closePuzzleDrawer();
        break;
      case 'pickPuzzle':
        session.startPuzzle(hit.index, 'play');
        audio?.click();
        break;
      case 'seeded':
        session.startSeeded(session.state.seedCounter);
        audio?.click();
        break;
      case 'reset':
        session.resetPuzzle();
        break;
      case 'nextPuzzle':
        session.nextPuzzle();
        break;
      case 'mute':
        audio.toggleMute();
        break;
      case 'key':
        session.appendLetter(hit.letter);
        break;
      case 'clear':
        session.clearDraft();
        break;
      case 'backspace':
        session.backspaceLetter();
        break;
      case 'forge':
        session.submitDraft();
        break;
      case 'seam':
        session.applySeamPrefix(hit.prefix);
        break;
      default:
        break;
    }
  }

  function onPointerMove(event) {
    const pt = toCanvasCoords(canvas, event);
    const hit = findHit(activeTargets(), pt.x, pt.y);
    canvas.style.cursor = hit ? 'pointer' : 'default';
    onHoverChange(hit ? hit.id : null);
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    const pt = toCanvasCoords(canvas, event);
    const hit = findHit(activeTargets(), pt.x, pt.y);
    if (hit) {
      runTargetAction(hit);
    } else if (session.state.puzzleDrawerOpen) {
      session.closePuzzleDrawer();
    }
  }

  function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    const state = session.state;

    if (key === 'm' || key === 'M') {
      if (state.screen !== 'play') {
        event.preventDefault();
        audio.toggleMute();
        return;
      }
    }

    if (state.screen === 'start') {
      if (key === 'Enter' || key === ' ' || key === 'Escape') {
        event.preventDefault();
        session.beginPlay();
      }
      return;
    }

    if (state.screen === 'end') {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        session.nextPuzzle();
      } else if (key === 'r' || key === 'R') {
        event.preventDefault();
        session.resetPuzzle();
      }
      return;
    }

    if (key === 'Tab') {
      event.preventDefault();
      session.useHint();
      return;
    }

    if (key === '?' || (key === 'h' && event.shiftKey)) {
      event.preventDefault();
      session.openRules();
      return;
    }

    if (key === 'Enter') {
      event.preventDefault();
      session.submitDraft();
      return;
    }

    if (key === 'Backspace') {
      event.preventDefault();
      session.backspaceLetter();
      return;
    }

    if (key === 'Escape') {
      event.preventDefault();
      if (state.puzzleDrawerOpen) session.closePuzzleDrawer();
      else session.clearDraft();
      return;
    }

    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      session.appendLetter(key);
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  globalThis.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    globalThis.removeEventListener('keydown', onKeyDown);
  };
}
