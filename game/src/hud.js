// Header bar, live feedback strip, wooden QWERTY keyboard, and blueprint sidebar for DOVETAIL.
import { KEYBOARD_ROWS, LAYOUT, PALETTE, SEAM_TIERS } from './config.js';
import { FONT_SANS, FONT_SERIF, roundedRect } from './board.js';

/** Compute deterministic hitboxes for all interactive HUD, keyboard, and seam targets. */
export function layoutHudTargets(state) {
  const targets = [];

  // Header action buttons
  const headerButtons = [
    { id: 'rules', label: 'RULES', x: 782, y: 12, w: 82, h: 34, action: 'rules' },
    { id: 'hint', label: `HINT (${state.hintsLeft})`, x: 872, y: 12, w: 96, h: 34, action: 'hint' },
    { id: 'puzzles', label: 'PUZZLES', x: 976, y: 12, w: 96, h: 34, action: 'puzzles' },
    { id: 'reset', label: 'NEW', x: 1080, y: 12, w: 72, h: 34, action: 'reset' },
    { id: 'mute', label: 'SFX', x: 1160, y: 12, w: 96, h: 34, action: 'mute' },
  ];
  for (const btn of headerButtons) targets.push(btn);

  // Tactile wooden keyboard keys
  const keyW = 58;
  const keyH = 38;
  const gap = 7;
  const rowOffsets = [121, 154, 219];
  const rowYs = [568, 613, 658];

  for (let r = 0; r < KEYBOARD_ROWS.length; r += 1) {
    const letters = KEYBOARD_ROWS[r];
    for (let c = 0; c < letters.length; c += 1) {
      const ch = letters[c];
      targets.push({
        id: `key-${ch}`,
        action: 'key',
        letter: ch,
        x: rowOffsets[r] + c * (keyW + gap),
        y: rowYs[r],
        w: keyW,
        h: keyH,
      });
    }
  }

  targets.push({ id: 'key-clear', action: 'clear', label: 'CLEAR', x: 36, y: 658, w: 86, h: 38 });
  targets.push({ id: 'key-del', action: 'backspace', label: 'DEL', x: 130, y: 658, w: 74, h: 38 });
  targets.push({ id: 'key-forge', action: 'forge', label: 'FORGE ↵', x: 682, y: 658, w: 168, h: 38 });

  // Available Seam clickable pills in Sidebar Card 3
  const seams = state.analysis?.seams || [];
  const pillW = 164;
  const pillH = 44;
  const startX = LAYOUT.sidebarX + 18;
  const startY = 472;
  for (let i = 0; i < seams.length; i += 1) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    targets.push({
      id: `seam-${seams[i].prefix}`,
      action: 'seam',
      prefix: seams[i].prefix,
      seam: seams[i],
      x: startX + col * (pillW + 14),
      y: startY + row * (pillH + 10),
      w: pillW,
      h: pillH,
    });
  }

  return targets;
}

function drawStatPill(ctx, x, y, w, h, label, value, accent) {
  roundedRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = PALETTE.walnutDark;
  ctx.fill();
  ctx.strokeStyle = accent || PALETTE.btnDarkEdge;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#c8b294';
  ctx.font = `700 9px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w * 0.5, y + 11);

  ctx.fillStyle = '#fff5e1';
  ctx.font = `800 14px ${FONT_SANS}`;
  ctx.fillText(value, x + w * 0.5, y + 26);
}

function drawActionButton(ctx, btn, hovered, activeAccent) {
  roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fillStyle = hovered ? '#64412b' : activeAccent || PALETTE.btnDark;
  ctx.fill();
  ctx.strokeStyle = hovered ? PALETTE.brassLight : PALETTE.brassRim;
  ctx.lineWidth = hovered ? 2 : 1.4;
  ctx.stroke();

  ctx.fillStyle = '#fff7e6';
  ctx.font = `800 12px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.label, btn.x + btn.w * 0.5, btn.y + btn.h * 0.52);
}

/** Render the top wooden header bar with title, stats, and toolbar controls. */
export function renderHeader(ctx, state, targets, hoverId, muted) {
  ctx.fillStyle = '#1b100a';
  ctx.fillRect(0, 0, 1280, LAYOUT.headerH);
  ctx.fillStyle = PALETTE.brassRim;
  ctx.fillRect(0, LAYOUT.headerH - 2, 1280, 2);

  // Brass dovetail emblem
  roundedRect(ctx, 24, 11, 36, 36, 8);
  ctx.fillStyle = PALETTE.brassRim;
  ctx.fill();
  ctx.fillStyle = PALETTE.inkDark;
  ctx.beginPath();
  ctx.moveTo(35, 19);
  ctx.lineTo(49, 19);
  ctx.lineTo(54, 39);
  ctx.lineTo(30, 39);
  ctx.closePath();
  ctx.fill();

  // Brand title & active puzzle subtitle
  ctx.fillStyle = '#fff3d6';
  ctx.font = `900 22px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('DOVETAIL', 70, 24);

  ctx.fillStyle = '#d3b892';
  ctx.font = `700 11px ${FONT_SANS}`;
  const puzzleTag = state.puzzle.seeded
    ? `${state.puzzle.title}`
    : `PUZZLE ${state.puzzle.number}/8 · ${state.puzzle.title.toUpperCase()}`;
  ctx.fillText(puzzleTag, 70, 44);

  // Stat pills
  drawStatPill(ctx, 362, 10, 96, 38, 'SCORE', String(state.score), PALETTE.brassRim);
  drawStatPill(ctx, 466, 10, 88, 38, 'TURN', `${state.turn} / ${state.maxTurns}`);
  drawStatPill(
    ctx,
    562,
    10,
    92,
    38,
    'STREAK',
    state.streak > 0 ? `${state.streak}x (+${state.streak * 15})` : '0x',
    state.streak >= 2 ? PALETTE.seam2Edge : null,
  );
  drawStatPill(ctx, 662, 10, 96, 38, 'BEST', String(Math.max(state.bestScore, state.score)));

  // Header buttons
  for (const t of targets) {
    if (!['rules', 'hint', 'puzzles', 'reset', 'mute'].includes(t.id)) continue;
    const display = { ...t };
    if (t.id === 'mute') display.label = muted ? 'SFX OFF' : 'SFX ON';
    if (t.id === 'hint') display.label = `HINT (${state.hintsLeft})`;
    const active = t.id === 'puzzles' && state.puzzleDrawerOpen ? '#6a4425' : null;
    drawActionButton(ctx, display, hoverId === t.id, active);
  }
}

/** Render the live validation and scoring feedback strip below the drafting mat. */
export function renderFeedbackBar(ctx, state) {
  const { feedbackX: x, feedbackY: y, feedbackW: w, feedbackH: h } = LAYOUT;
  const notice = state.notice;
  const analysis = state.analysis;

  const tone = notice ? notice.tone : analysis.tone;
  const text = notice ? notice.text : analysis.headline;

  let bg = '#efe4cd';
  let edge = PALETTE.brassRim;
  let pillBg = PALETTE.walnutMid;
  let pillFg = '#fff5e1';
  let pillLabel = 'GUIDE';
  let ink = PALETTE.inkDark;

  if (tone === 'clasp') {
    bg = PALETTE.claspSoft;
    edge = PALETTE.claspBg;
    pillBg = PALETTE.claspBg;
    pillLabel = 'CLASP READY';
    ink = PALETTE.claspText;
  } else if (tone === 'valid') {
    bg = '#fff2cf';
    edge = PALETTE.brassRim;
    pillBg = '#8f5a12';
    pillLabel = 'FORGE READY';
  } else if (tone === 'typing') {
    bg = '#f6ebd5';
    edge = '#b9935a';
    pillBg = '#5c4129';
    pillLabel = 'SEAM';
  } else if (tone === 'hint') {
    bg = '#e7f0fb';
    edge = '#3b6ea5';
    pillBg = '#285282';
    pillLabel = 'CHISEL HINT';
    ink = '#173454';
  } else if (tone === 'error') {
    bg = PALETTE.errorBg;
    edge = PALETTE.errorEdge;
    pillBg = PALETTE.errorEdge;
    pillLabel = 'CHECK';
    ink = PALETTE.errorInk;
  }

  roundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Status tag pill
  ctx.font = `800 11px ${FONT_SANS}`;
  const pw = Math.max(76, ctx.measureText(pillLabel).width + 20);
  roundedRect(ctx, x + 10, y + 8, pw, h - 16, 6);
  ctx.fillStyle = pillBg;
  ctx.fill();
  ctx.fillStyle = pillFg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillLabel, x + 10 + pw * 0.5, y + h * 0.5 + 0.5);

  ctx.fillStyle = ink;
  ctx.font = `700 14px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 22 + pw, y + h * 0.5 + 0.5);
}

/** Render the tactile wooden on-screen QWERTY keyboard. */
export function renderKeyboard(ctx, state, targets, hoverId) {
  const { keyboardX: kx, keyboardY: ky, keyboardW: kw, keyboardH: kh } = LAYOUT;
  roundedRect(ctx, kx, ky, kw, kh, 12);
  ctx.fillStyle = 'rgba(25, 14, 8, 0.72)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.btnDarkEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const allStamps = new Set(state.puzzle.stamps);
  const doneStamps = state.stampsFound;
  const canForge = Boolean(state.analysis?.canSubmit);
  const isClasp = Boolean(state.analysis?.clasp?.clasped);

  for (const t of targets) {
    if (t.action === 'key') {
      const hovered = hoverId === t.id;
      const isStamp = allStamps.has(t.letter);
      const isDone = doneStamps.has(t.letter);

      roundedRect(ctx, t.x, t.y + 2, t.w, t.h, 7);
      ctx.fillStyle = 'rgba(10, 5, 2, 0.45)';
      ctx.fill();

      roundedRect(ctx, t.x, t.y, t.w, t.h, 7);
      ctx.fillStyle = hovered
        ? '#fff2d2'
        : isDone
          ? PALETTE.claspSoft
          : isStamp
            ? '#ffe7b3'
            : PALETTE.tileMaple;
      ctx.fill();
      ctx.strokeStyle = isDone
        ? PALETTE.claspBg
        : isStamp
          ? PALETTE.stampGold
          : hovered
            ? PALETTE.brassRim
            : '#b79e79';
      ctx.lineWidth = isStamp || hovered ? 2.2 : 1.5;
      ctx.stroke();

      ctx.fillStyle = isDone ? PALETTE.claspText : PALETTE.inkDark;
      ctx.font = `800 16px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.letter, t.x + t.w * 0.5, t.y + t.h * 0.53);

      if (isStamp) {
        ctx.fillStyle = isDone ? PALETTE.claspBg : PALETTE.stampGold;
        ctx.font = `900 10px ${FONT_SANS}`;
        ctx.fillText(isDone ? '✓' : '★', t.x + t.w - 9, t.y + 9);
      }
    } else if (t.action === 'clear' || t.action === 'backspace') {
      const hovered = hoverId === t.id;
      roundedRect(ctx, t.x, t.y, t.w, t.h, 7);
      ctx.fillStyle = hovered ? '#6c4932' : '#4a3121';
      ctx.fill();
      ctx.strokeStyle = hovered ? PALETTE.brassLight : '#8c694b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fff5e1';
      ctx.font = `800 12px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.label, t.x + t.w * 0.5, t.y + t.h * 0.52);
    } else if (t.action === 'forge') {
      const hovered = hoverId === t.id;
      roundedRect(ctx, t.x, t.y, t.w, t.h, 8);
      ctx.fillStyle = !canForge
        ? '#453124'
        : isClasp
          ? hovered
            ? '#328e5c'
            : PALETTE.claspBg
          : hovered
            ? '#e3a83d'
            : PALETTE.btnGold;
      ctx.fill();
      ctx.strokeStyle = !canForge ? '#6c523d' : isClasp ? '#9ee2ba' : PALETTE.btnGoldEdge;
      ctx.lineWidth = canForge ? 2.2 : 1.4;
      ctx.stroke();

      ctx.fillStyle = !canForge ? '#a8927a' : isClasp ? '#ffffff' : PALETTE.inkDark;
      ctx.font = `900 14px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isClasp ? 'CLASP GOAL ↵' : 'FORGE WORD ↵', t.x + t.w * 0.5, t.y + t.h * 0.52);
    }
  }
}

function renderSidebarCard(ctx, x, y, w, h, title) {
  roundedRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassRim;
  ctx.lineWidth = 2;
  ctx.stroke();

  roundedRect(ctx, x + 1, y + 1, w - 2, 32, 10);
  ctx.fillStyle = '#ebdcc0';
  ctx.fill();
  ctx.fillStyle = PALETTE.brassRim;
  ctx.fillRect(x + 1, y + 32, w - 2, 1.5);

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `800 12px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + 16, y + 17);
}

function drawMiniBlockWord(ctx, x, y, word, highlightMask, color) {
  const bw = 19;
  const bh = 21;
  const step = bw + 2;
  ctx.save();
  for (let i = 0; i < word.length; i += 1) {
    const lit = highlightMask(i);
    roundedRect(ctx, x + i * step, y, bw, bh, 4);
    ctx.fillStyle = lit ? color : '#fff9ed';
    ctx.fill();
    ctx.strokeStyle = lit ? PALETTE.inkDark : '#bba27b';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = lit && color === PALETTE.claspBg ? '#ffffff' : PALETTE.inkDark;
    ctx.font = `800 11px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word[i], x + i * step + bw * 0.5, y + bh * 0.54);
  }
  ctx.restore();
}

/** Render the 3 Blueprint Cards on the right sidebar. */
export function renderSidebar(ctx, state, targets, hoverId) {
  const sx = LAYOUT.sidebarX;
  const sw = LAYOUT.sidebarW;

  // Card 1: THE TWIST & RULES
  renderSidebarCard(ctx, sx, 70, sw, 184, 'THE TWIST · HOW TO PLAY');
  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `700 12px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('1. Start each word with the last 1–4 letters above.', sx + 16, 117);
  ctx.fillText('2. Deeper overlaps multiply points (x2, x3, x4).', sx + 16, 135);
  ctx.fillText('3. Clasp GOAL by ending with its first 2+ letters!', sx + 16, 153);

  // Mini visual dovetail diagram inside Card 1 (explicit left alignment after block drawing)
  drawMiniBlockWord(ctx, sx + 16, 170, 'FLAME', (i) => i >= 3, PALETTE.seam2Bg);
  drawMiniBlockWord(ctx, sx + 16 + 3 * 21, 195, 'MEND', (i) => i < 2, PALETTE.seam2Bg);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `800 11px ${FONT_SANS}`;
  ctx.fillText('← ME x2 SNUG seam', sx + 170, 205);

  drawMiniBlockWord(ctx, sx + 16, 224, 'CHEST', (i) => i >= 3, PALETTE.claspBg);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.claspText;
  ctx.font = `800 11px ${FONT_SANS}`;
  ctx.fillText('▸', sx + 125, 234);
  drawMiniBlockWord(ctx, sx + 138, 224, 'STONE', (i) => i < 2, PALETTE.claspBg);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.claspText;
  ctx.font = `800 11px ${FONT_SANS}`;
  ctx.fillText('+150 CLASP', sx + 250, 234);

  // Card 2: BRASS LETTER STAMPS
  renderSidebarCard(ctx, sx, 264, sw, 146, 'BRASS LETTER STAMPS (+40 EA · +60 ALL 3)');
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 11px ${FONT_SANS}`;
  ctx.fillText('Include these letters in the NEW part of any word:', sx + 16, 310);

  const stamps = state.puzzle.stamps;
  for (let i = 0; i < stamps.length; i += 1) {
    const ch = stamps[i];
    const done = state.stampsFound.has(ch);
    const bx = sx + 16 + i * 116;
    const by = 326;

    roundedRect(ctx, bx, by, 108, 70, 10);
    ctx.fillStyle = done ? PALETTE.claspSoft : '#f2e1bc';
    ctx.fill();
    ctx.strokeStyle = done ? PALETTE.claspBg : PALETTE.stampGold;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Embossed medallion circle
    ctx.beginPath();
    ctx.arc(bx + 24, by + 35, 17, 0, Math.PI * 2);
    ctx.fillStyle = done ? PALETTE.claspBg : PALETTE.brassRim;
    ctx.fill();
    ctx.strokeStyle = done ? '#a5e5be' : PALETTE.brassLight;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = done ? '#ffffff' : PALETTE.inkDark;
    ctx.font = `900 18px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, bx + 24, by + 36);

    ctx.textAlign = 'left';
    ctx.fillStyle = done ? PALETTE.claspText : PALETTE.inkDark;
    ctx.font = `800 10px ${FONT_SANS}`;
    ctx.fillText(done ? 'STAMPED' : 'BONUS', bx + 48, by + 27);
    ctx.font = `700 11px ${FONT_SANS}`;
    ctx.fillStyle = done ? PALETTE.claspBg : PALETTE.inkMuted;
    ctx.fillText(done ? '+40 ✓' : '+40 pts', bx + 48, by + 44);
  }

  // Card 3: AVAILABLE SEAMS & CONTROLS
  const isRoundDone = state.clasped || state.turn >= state.maxTurns;
  const lastWord = state.chain[state.chain.length - 1].word;
  renderSidebarCard(
    ctx,
    sx,
    420,
    sw,
    286,
    isRoundDone ? (state.clasped ? 'BRIDGE COMPLETE · CLASP SEALED' : 'ROUND FINISHED') : `AVAILABLE SEAMS FROM ${lastWord}`,
  );

  if (isRoundDone) {
    ctx.fillStyle = PALETTE.claspText;
    ctx.font = `800 13px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      state.clasped
        ? `${state.puzzle.startWord} → ${state.puzzle.goalWord} bridged in ${state.turn} turn${state.turn === 1 ? '' : 's'}!`
        : 'Out of turns before clasping Goal Anchor.',
      sx + 16,
      472,
    );
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `700 12px ${FONT_SANS}`;
    ctx.fillText(`Final Score: ${state.score} pts · Par: ${state.puzzle.par}`, sx + 16, 498);
    ctx.fillText(`Stamps Earned: ${state.stampsFound.size}/${state.puzzle.stamps.length} · Deepest Seam: ${state.deepestSeam}L`, sx + 16, 520);
  } else {
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText('Click any seam pill below to prefill your next word:', sx + 16, 462);

    const seamTargets = targets.filter((t) => t.action === 'seam');
    if (seamTargets.length === 0) {
      ctx.fillStyle = PALETTE.errorInk;
      ctx.font = `700 12px ${FONT_SANS}`;
      ctx.fillText('No continuations left from current ending.', sx + 16, 495);
    } else {
      for (const t of seamTargets) {
        const hovered = hoverId === t.id;
        const tier = t.seam.tier;
        const hasClaspPath = t.seam.claspCount > 0;
        roundedRect(ctx, t.x, t.y, t.w, t.h, 8);
        ctx.fillStyle = hovered ? '#fff8e2' : tier.bg;
        ctx.fill();
        ctx.strokeStyle = hovered ? PALETTE.inkDark : hasClaspPath ? PALETTE.claspBg : tier.edge || '#8b7a68';
        ctx.lineWidth = hovered || hasClaspPath ? 2.2 : 1.6;
        ctx.stroke();

        ctx.fillStyle = tier.ink;
        ctx.font = `900 15px ${FONT_SANS}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${t.seam.prefix}-`, t.x + 11, t.y + 16);

        if (hasClaspPath) {
          const badgeText = `${t.seam.claspCount} CLASP`;
          ctx.font = `800 9px ${FONT_SANS}`;
          const bw = Math.max(52, ctx.measureText(badgeText).width + 10);
          roundedRect(ctx, t.x + t.w - bw - 8, t.y + 7, bw, 16, 4);
          ctx.fillStyle = PALETTE.claspBg;
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText(badgeText, t.x + t.w - 8 - bw * 0.5, t.y + 15.5);
          ctx.textAlign = 'left';
        }

        ctx.fillStyle = tier.ink;
        ctx.font = `700 10px ${FONT_SANS}`;
        ctx.fillText(`${tier.label} x${tier.multiplier} · ${t.seam.count} words`, t.x + 11, t.y + 33);
      }
    }
  }

  // Controls guide at bottom of Card 3
  ctx.fillStyle = '#d7c4a2';
  ctx.fillRect(sx + 16, 586, sw - 32, 1.5);

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `800 11px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('CONTROLS (KEYBOARD & MOUSE)', sx + 16, 604);

  const controls = [
    ['A–Z / Click Keys', 'Type letters into joint'],
    ['Enter / FORGE', 'Lock word & score seam'],
    ['Tab / HINT', 'Reveal valid 2L+ word'],
    ['H / RULES · R / NEW', 'Toggle guide or reset'],
  ];
  for (let i = 0; i < controls.length; i += 1) {
    const cy = 626 + i * 19;
    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = `800 11px ${FONT_SANS}`;
    ctx.fillText(controls[i][0], sx + 16, cy);
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillText(controls[i][1], sx + 164, cy);
  }
}
