// Start (How-To-Play), End-of-Round Summary, and Puzzle Selector overlays for DOVETAIL.
import { PALETTE, SEAM_TIERS } from './config.js';
import { PUZZLES } from './puzzles.js';
import { FONT_SANS, FONT_SERIF, roundedRect } from './board.js';

/** Compute hitboxes for whichever overlay or drawer is currently open. */
export function layoutOverlayTargets(state) {
  const targets = [];
  if (state.screen === 'start') {
    targets.push({
      id: 'overlay-start',
      action: 'beginPlay',
      label: `START PUZZLE ${state.puzzle.number} ▸`,
      x: 420,
      y: 598,
      w: 310,
      h: 52,
    });
    targets.push({
      id: 'overlay-puzzles',
      action: 'puzzles',
      label: 'PICK WORKBENCH',
      x: 748,
      y: 598,
      w: 170,
      h: 52,
    });
    return targets;
  }

  if (state.screen === 'end') {
    targets.push({
      id: 'overlay-next',
      action: 'nextPuzzle',
      label: 'NEXT PUZZLE ▸',
      x: 374,
      y: 556,
      w: 236,
      h: 48,
    });
    targets.push({
      id: 'overlay-replay',
      action: 'reset',
      label: 'PLAY AGAIN',
      x: 626,
      y: 556,
      w: 150,
      h: 48,
    });
    targets.push({
      id: 'overlay-random',
      action: 'seeded',
      label: 'NEW SEED BENCH',
      x: 792,
      y: 556,
      w: 156,
      h: 48,
    });
    return targets;
  }

  if (state.puzzleDrawerOpen) {
    const dx = 720;
    const dy = 70;
    for (let i = 0; i < PUZZLES.length; i += 1) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      targets.push({
        id: `pick-puzzle-${i}`,
        action: 'pickPuzzle',
        index: i,
        x: dx + 20 + col * 246,
        y: dy + 54 + row * 68,
        w: 234,
        h: 58,
      });
    }
    targets.push({
      id: 'pick-seeded',
      action: 'seeded',
      label: 'GENERATE RANDOM BENCH',
      x: dx + 20,
      y: dy + 332,
      w: 340,
      h: 42,
    });
    targets.push({
      id: 'close-drawer',
      action: 'closeDrawer',
      label: 'CLOSE',
      x: dx + 372,
      y: dy + 332,
      w: 128,
      h: 42,
    });
  }

  return targets;
}

function drawMiniTileRow(ctx, x, y, word, litFn, litBg, litInk = PALETTE.inkDark, tw = 23, th = 28) {
  const step = tw + 2;
  ctx.save();
  for (let i = 0; i < word.length; i += 1) {
    const lit = litFn(i);
    roundedRect(ctx, x + i * step, y, tw, th, 5);
    ctx.fillStyle = lit ? litBg : '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = lit ? PALETTE.inkDark : '#bfa47a';
    ctx.lineWidth = lit ? 2 : 1.4;
    ctx.stroke();

    ctx.fillStyle = lit ? litInk : PALETTE.inkDark;
    ctx.font = `900 ${Math.round(th * 0.48)}px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word[i], x + i * step + tw * 0.5, y + th * 0.53);
  }
  ctx.restore();
}

function drawMiniDovetailTabs(ctx, x, yTop, yBot, count, step, fill, edge) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < count; i += 1) {
    const cx = x + i * step + (step - 2) * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - 5, yTop);
    ctx.lineTo(cx + 5, yTop);
    ctx.lineTo(cx + 8, yBot);
    ctx.lineTo(cx - 8, yBot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** Render the Title & Illustrated How-To-Play showcase screen. */
export function renderStartOverlay(ctx, state, targets, hoverId) {
  ctx.fillStyle = 'rgba(20, 12, 7, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);

  const cx = 160;
  const cy = 54;
  const cw = 960;
  const ch = 616;

  roundedRect(ctx, cx, cy, cw, ch, 18);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassRim;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Header strip
  roundedRect(ctx, cx + 2, cy + 2, cw - 4, 114, 15);
  ctx.fillStyle = PALETTE.walnutDark;
  ctx.fill();
  ctx.fillStyle = PALETTE.brassRim;
  ctx.fillRect(cx + 2, cy + 114, cw - 4, 3);

  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = `900 44px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DOVETAIL', 640, cy + 44);

  ctx.fillStyle = '#f3e3c8';
  ctx.font = `700 15px ${FONT_SANS}`;
  ctx.fillText(
    'OVERLAP-SEAM WORD JOINERY · BRIDGE START TO GOAL IN 6 TURNS',
    640,
    cy + 88,
  );

  // 3 large visual rule cards across the center
  const cardW = 286;
  const cardH = 310;
  const cardY = cy + 138;
  const cardXs = [cx + 28, cx + 337, cx + 646];

  // Card 1: Overlap Seams
  roundedRect(ctx, cardXs[0], cardY, cardW, cardH, 12);
  ctx.fillStyle = '#fff9ed';
  ctx.fill();
  ctx.strokeStyle = '#d3be96';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `900 16px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('1. OVERLAP ENDINGS', cardXs[0] + cardW * 0.5, cardY + 26);

  drawMiniDovetailTabs(ctx, cardXs[0] + 18 + 3 * 25, cardY + 80, cardY + 90, 2, 25, PALETTE.seam2Bg, PALETTE.seam2Edge);
  drawMiniDovetailTabs(ctx, cardXs[0] + 18 + 4 * 25, cardY + 118, cardY + 128, 3, 25, PALETTE.seam3Bg, PALETTE.seam3Edge);
  drawMiniTileRow(ctx, cardXs[0] + 18, cardY + 52, 'FLAME', (i) => i >= 3, PALETTE.seam2Bg);
  drawMiniTileRow(ctx, cardXs[0] + 18 + 3 * 25, cardY + 90, 'MEND', (i) => i < 2, PALETTE.seam2Bg);
  drawMiniTileRow(ctx, cardXs[0] + 18 + 4 * 25, cardY + 128, 'ENDURE', (i) => i < 3, PALETTE.seam3Bg);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 13px ${FONT_SANS}`;
  ctx.fillText('Begin each word with the last', cardXs[0] + cardW * 0.5, cardY + 188);
  ctx.fillText('1 to 4 letters above (3–8 letters).', cardXs[0] + cardW * 0.5, cardY + 208);

  // Multiplier strip
  const pills = [
    { label: '1L x1', bg: SEAM_TIERS[1].bg },
    { label: '2L x2', bg: SEAM_TIERS[2].bg },
    { label: '3L x3', bg: SEAM_TIERS[3].bg },
    { label: '4L x4', bg: SEAM_TIERS[4].bg },
  ];
  for (let i = 0; i < pills.length; i += 1) {
    const px = cardXs[0] + 18 + i * 64;
    roundedRect(ctx, px, cardY + 240, 58, 30, 6);
    ctx.fillStyle = pills[i].bg;
    ctx.fill();
    ctx.strokeStyle = PALETTE.inkMuted;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = i === 3 ? '#fff' : PALETTE.inkDark;
    ctx.font = `800 12px ${FONT_SANS}`;
    ctx.fillText(pills[i].label, px + 29, cardY + 255);
  }

  // Card 2: Brass Stamps
  roundedRect(ctx, cardXs[1], cardY, cardW, cardH, 12);
  ctx.fillStyle = '#fff9ed';
  ctx.fill();
  ctx.strokeStyle = '#d3be96';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `900 16px ${FONT_SANS}`;
  ctx.fillText('2. BRASS LETTER STAMPS', cardXs[1] + cardW * 0.5, cardY + 26);

  const demoStamps = state.puzzle.stamps;
  for (let i = 0; i < demoStamps.length; i += 1) {
    const mx = cardXs[1] + 58 + i * 85;
    const my = cardY + 95;
    ctx.beginPath();
    ctx.arc(mx, my, 30, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassRim;
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.inkDark;
    ctx.font = `900 26px ${FONT_SERIF}`;
    ctx.fillText(demoStamps[i], mx, my + 2);
  }

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 13px ${FONT_SANS}`;
  ctx.fillText('Include stamped letters in the', cardXs[1] + cardW * 0.5, cardY + 160);
  ctx.fillText('NEW letters you add to a word.', cardXs[1] + cardW * 0.5, cardY + 180);
  ctx.fillStyle = '#8b5711';
  ctx.font = `800 14px ${FONT_SANS}`;
  ctx.fillText('+40 pts each · +60 full-set bonus', cardXs[1] + cardW * 0.5, cardY + 218);
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 12px ${FONT_SANS}`;
  ctx.fillText('Chain 2L+ seams for Streak (+15x)!', cardXs[1] + cardW * 0.5, cardY + 252);

  // Card 3: Clasp Goal Anchor
  roundedRect(ctx, cardXs[2], cardY, cardW, cardH, 12);
  ctx.fillStyle = '#fff9ed';
  ctx.fill();
  ctx.strokeStyle = '#d3be96';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.claspText;
  ctx.font = `900 16px ${FONT_SANS}`;
  ctx.fillText('3. CLASP GOAL ANCHOR', cardXs[2] + cardW * 0.5, cardY + 26);

  drawMiniDovetailTabs(ctx, cardXs[2] + 34 + 3 * 27, cardY + 92, cardY + 104, 2, 27, PALETTE.claspSoft, PALETTE.claspBg);
  drawMiniTileRow(ctx, cardXs[2] + 34, cardY + 62, 'CHEST', (i) => i >= 3, PALETTE.claspBg, '#ffffff', 25, 30);
  drawMiniTileRow(ctx, cardXs[2] + 34 + 3 * 27, cardY + 104, 'STONE', (i) => i < 2, PALETTE.claspBg, '#ffffff', 25, 30);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 13px ${FONT_SANS}`;
  ctx.fillText('End any word with the first 2+', cardXs[2] + cardW * 0.5, cardY + 168);
  ctx.fillText('letters of the Goal Anchor (ST).', cardXs[2] + cardW * 0.5, cardY + 188);
  ctx.fillStyle = PALETTE.claspBg;
  ctx.font = `800 14px ${FONT_SANS}`;
  ctx.fillText('+150 Clasp + 30/unused turn', cardXs[2] + cardW * 0.5, cardY + 224);
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 12px ${FONT_SANS}`;
  ctx.fillText('Live seams & hints guide every move.', cardXs[2] + cardW * 0.5, cardY + 254);

  // Controls banner
  roundedRect(ctx, cx + 28, cy + 464, cw - 56, 56, 10);
  ctx.fillStyle = '#ebdcc1';
  ctx.fill();
  ctx.strokeStyle = '#cfb78b';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `800 13px ${FONT_SANS}`;
  ctx.fillText(
    'CONTROLS: Type A–Z (or click wood keys) · Click Seam pills to prefill · Enter Forge · Tab Hint · R Reset · H Rules',
    640,
    cy + 492,
  );

  // Primary CTA buttons
  for (const t of targets) {
    const hovered = hoverId === t.id;
    roundedRect(ctx, t.x, t.y, t.w, t.h, 10);
    if (t.action === 'beginPlay') {
      ctx.fillStyle = hovered ? '#318e5b' : PALETTE.claspBg;
      ctx.fill();
      ctx.strokeStyle = '#9ee2ba';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = hovered ? '#5a3a25' : PALETTE.walnutMid;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassRim;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff5e1';
    }
    ctx.font = `900 16px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, t.x + t.w * 0.5, t.y + t.h * 0.52);
  }
}

/** Render the End-of-Round Summary & Rank Seal ledger card. */
export function renderEndOverlay(ctx, state, targets, hoverId) {
  ctx.fillStyle = 'rgba(20, 12, 7, 0.58)';
  ctx.fillRect(0, 0, 1280, 720);

  const cx = 310;
  const cy = 78;
  const cw = 660;
  const ch = 556;

  roundedRect(ctx, cx, cy, cw, ch, 18);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fill();
  ctx.strokeStyle = state.clasped ? PALETTE.claspBg : PALETTE.brassRim;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Banner
  roundedRect(ctx, cx + 2, cy + 2, cw - 4, 108, 15);
  ctx.fillStyle = state.clasped ? '#19492f' : PALETTE.walnutDark;
  ctx.fill();

  const rank = state.rank || { title: 'ROUND COMPLETE', stars: 0, sub: '' };
  const stars = '★'.repeat(rank.stars) + '☆'.repeat(3 - rank.stars);

  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = `900 28px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${rank.title}  ${stars}`, cx + cw * 0.5, cy + 40);

  ctx.fillStyle = '#e8f5ec';
  ctx.font = `700 13px ${FONT_SANS}`;
  ctx.fillText(
    `${state.puzzle.title.toUpperCase()} · ${state.puzzle.startWord} → ${state.puzzle.goalWord}`,
    cx + cw * 0.5,
    cy + 78,
  );

  // Oversized score block
  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `900 54px ${FONT_SERIF}`;
  ctx.fillText(`${state.score} PTS`, cx + cw * 0.5, cy + 162);

  ctx.fillStyle = state.score >= state.puzzle.par ? PALETTE.claspBg : PALETTE.inkMuted;
  ctx.font = `800 13px ${FONT_SANS}`;
  const parSummary =
    state.score >= state.puzzle.par
      ? `PAR ${state.puzzle.par} · BEAT PAR BY +${state.score - state.puzzle.par} · BEST: ${Math.max(state.bestScore, state.score)}`
      : `WORKBENCH PAR: ${state.puzzle.par} · BEST ON BENCH: ${Math.max(state.bestScore, state.score)}`;
  ctx.fillText(parSummary, cx + cw * 0.5, cy + 204);

  // 4-metric summary cards
  const metrics = [
    { label: 'WORDS FORGED', value: `${state.turn} / ${state.maxTurns}` },
    { label: 'DEEPEST SEAM', value: state.deepestSeam >= 2 ? `${state.deepestSeam}L SEAM` : `${state.deepestSeam}L` },
    { label: 'BRASS STAMPS', value: `${state.stampsFound.size} / ${state.puzzle.stamps.length}` },
    { label: 'GOAL CLASP', value: state.clasped ? `${state.claspLen}L CLASPED` : 'MISSED' },
  ];
  for (let i = 0; i < metrics.length; i += 1) {
    const mx = cx + 28 + i * 154;
    const my = cy + 232;
    roundedRect(ctx, mx, my, 144, 78, 10);
    ctx.fillStyle = '#fff9ed';
    ctx.fill();
    ctx.strokeStyle = '#d3be96';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `800 10px ${FONT_SANS}`;
    ctx.fillText(metrics[i].label, mx + 72, my + 24);

    ctx.fillStyle = i === 3 && state.clasped ? PALETTE.claspBg : PALETTE.inkDark;
    ctx.font = `900 18px ${FONT_SANS}`;
    ctx.fillText(metrics[i].value, mx + 72, my + 52);
  }

  // Chain ribbon
  roundedRect(ctx, cx + 28, cy + 332, cw - 56, 72, 10);
  ctx.fillStyle = '#ebdcc1';
  ctx.fill();
  ctx.strokeStyle = '#cfb78b';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const words = state.chain.map((e) => e.word);
  if (state.clasped && words[words.length - 1] !== state.puzzle.goalWord) {
    words.push(state.puzzle.goalWord);
  }
  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `800 14px ${FONT_SANS}`;
  ctx.fillText(words.join('  ▸  '), cx + cw * 0.5, cy + 360);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 12px ${FONT_SANS}`;
  ctx.fillText(rank.sub, cx + cw * 0.5, cy + 386);

  // Action buttons
  for (const t of targets) {
    const hovered = hoverId === t.id;
    roundedRect(ctx, t.x, t.y, t.w, t.h, 10);
    if (t.action === 'nextPuzzle') {
      ctx.fillStyle = hovered ? '#318e5b' : PALETTE.claspBg;
      ctx.fill();
      ctx.strokeStyle = '#9ee2ba';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = hovered ? '#5f3f29' : PALETTE.walnutMid;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassRim;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fff5e1';
    }
    ctx.font = `900 14px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, t.x + t.w * 0.5, t.y + t.h * 0.52);
  }
}

/** Render the Puzzle Selector drawer popover. */
export function renderPuzzleDrawer(ctx, state, targets, hoverId) {
  if (!state.puzzleDrawerOpen || state.screen === 'start' || state.screen === 'end') return;
  const dx = 720;
  const dy = 70;
  const dw = 524;
  const dh = 392;

  roundedRect(ctx, dx, dy, dw, dh, 14);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassRim;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = `900 16px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SELECT WORKBENCH PUZZLE', dx + 20, dy + 28);

  for (const t of targets) {
    const hovered = hoverId === t.id;
    if (t.action === 'pickPuzzle') {
      const p = PUZZLES[t.index];
      const active = !state.puzzle.seeded && state.puzzle.id === p.id;
      roundedRect(ctx, t.x, t.y, t.w, t.h, 9);
      ctx.fillStyle = active ? '#f6d27a' : hovered ? '#fff3d2' : '#fff9ed';
      ctx.fill();
      ctx.strokeStyle = active ? PALETTE.inkDark : hovered ? PALETTE.brassRim : '#cfb78b';
      ctx.lineWidth = active || hovered ? 2 : 1.4;
      ctx.stroke();

      ctx.fillStyle = PALETTE.inkDark;
      ctx.font = `800 13px ${FONT_SANS}`;
      ctx.textAlign = 'left';
      ctx.fillText(`${p.number}. ${p.title}`, t.x + 12, t.y + 20);

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = `700 11px ${FONT_SANS}`;
      ctx.fillText(`${p.startWord} → ${p.goalWord} · Stamps ${p.stamps.join('')}`, t.x + 12, t.y + 40);
    } else {
      roundedRect(ctx, t.x, t.y, t.w, t.h, 8);
      ctx.fillStyle = hovered ? '#5c3c27' : PALETTE.walnutMid;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassRim;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#fff5e1';
      ctx.font = `800 13px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(t.label, t.x + t.w * 0.5, t.y + t.h * 0.52);
    }
  }
}
