// Workbench mat and interlocking dovetail word staircase renderer for DOVETAIL.
import { LAYOUT, PALETTE, SEAM_TIERS } from './config.js';

export const FONT_SANS = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_MONO = '"Courier New", Consolas, monospace';

/** Draw a rounded rectangle path. */
export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/** Paint the oiled walnut workbench background and brass bevel frame. */
export function renderWorkbench(ctx, width, height) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, PALETTE.walnutDark);
  grad.addColorStop(0.55, PALETTE.walnutMid);
  grad.addColorStop(1, PALETTE.bgDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle wood grain bands across the desk.
  ctx.strokeStyle = PALETTE.oakGrain;
  ctx.lineWidth = 1.5;
  for (let y = 78; y < height; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(width * 0.3, y - 5, width * 0.7, y + 6, width, y - 2);
    ctx.stroke();
  }
}

function drawBrassRivet(ctx, cx, cy, r = 5) {
  const g = ctx.createRadialGradient(cx - 1.5, cy - 1.5, 1, cx, cy, r);
  g.addColorStop(0, PALETTE.brassLight);
  g.addColorStop(0.65, PALETTE.brassRim);
  g.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawDovetailJoint(ctx, x, yTop, yBottom, count, tileW, fill, edge, label) {
  const spanW = count * tileW - 4;
  const cx = x + (count * tileW) * 0.5;
  const midY = (yTop + yBottom) * 0.5;

  // Draw interlocking trapezoidal dovetail pins across the seam gap.
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i += 1) {
    const tx = x + i * tileW + tileW * 0.5;
    const topHalf = Math.min(10, tileW * 0.22);
    const botHalf = Math.min(15, tileW * 0.34);
    ctx.beginPath();
    ctx.moveTo(tx - topHalf, yTop - 1);
    ctx.lineTo(tx + topHalf, yTop - 1);
    ctx.lineTo(tx + botHalf, yBottom + 1);
    ctx.lineTo(tx - botHalf, yBottom + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Seam badge centered cleanly to the left of the dovetail teeth when space permits.
  if (label) {
    ctx.font = `700 10px ${FONT_SANS}`;
    const badgeW = Math.max(40, ctx.measureText(label).width + 12);
    const bx = Math.max(LAYOUT.matX + 12, x - badgeW - 6);
    const by = midY - 8;
    roundedRect(ctx, bx, by, badgeW, 16, 4);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.inkDark;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + badgeW * 0.5, midY + 0.5);
  }
  return spanW;
}

function drawLetterTile(ctx, x, y, w, h, letter, style) {
  // Subtle wood drop shadow
  roundedRect(ctx, x + 1, y + 3, w, h, 7);
  ctx.fillStyle = 'rgba(35, 22, 14, 0.22)';
  ctx.fill();

  // Tile body
  roundedRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = style.bg;
  ctx.fill();
  ctx.strokeStyle = style.edge;
  ctx.lineWidth = style.lineWidth || 2;
  ctx.stroke();

  // Top highlight bevel
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 2);
  ctx.lineTo(x + w - 6, y + 2);
  ctx.stroke();

  if (letter) {
    ctx.fillStyle = style.ink || PALETTE.inkDark;
    ctx.font = `800 ${Math.round(h * 0.54)}px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, x + w * 0.5, y + h * 0.53);
  }

  // Optional stamp star marker on corner
  if (style.stampMark) {
    ctx.fillStyle = style.stampMarkColor || PALETTE.stampGold;
    ctx.beginPath();
    ctx.arc(x + w - 7, y + 7, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Render the parchment drafting mat and interlocking dovetail word staircase. */
export function renderBoard(ctx, state) {
  const { matX, matY, matW, matH } = LAYOUT;

  // Outer brass bezel + recessed mat
  roundedRect(ctx, matX - 3, matY - 3, matW + 6, matH + 6, 15);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fill();

  roundedRect(ctx, matX, matY, matW, matH, 12);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassRim;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Subtle drafting grid lines
  ctx.save();
  roundedRect(ctx, matX + 2, matY + 2, matW - 4, matH - 4, 10);
  ctx.clip();
  ctx.strokeStyle = PALETTE.parchmentGrid;
  ctx.lineWidth = 1;
  for (let gx = matX + 24; gx < matX + matW; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, matY);
    ctx.lineTo(gx, matY + matH);
    ctx.stroke();
  }
  for (let gy = matY + 28; gy < matY + matH; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(matX, gy);
    ctx.lineTo(matX + matW, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Corner brass rivets
  drawBrassRivet(ctx, matX + 14, matY + 14, 4.5);
  drawBrassRivet(ctx, matX + matW - 14, matY + 14, 4.5);
  drawBrassRivet(ctx, matX + 14, matY + matH - 14, 4.5);
  drawBrassRivet(ctx, matX + matW - 14, matY + matH - 14, 4.5);

  // Drafting mat top label
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 11px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('WORKBENCH STAIRCASE · SHARED LETTERS ALIGN VERTICALLY', matX + 28, matY + 18);

  const analysis = state.analysis;
  const chain = state.chain;
  const showDraftRow = !state.clasped && state.turn < state.maxTurns;
  const lastEntry = chain[chain.length - 1];

  // Determine draft placement column
  let draftCol = lastEntry.col + lastEntry.word.length - 1;
  let draftOverlap = 0;
  if (showDraftRow && state.draft.length > 0 && analysis.previewOverlap > 0) {
    draftOverlap = analysis.previewOverlap;
    draftCol = lastEntry.col + lastEntry.word.length - draftOverlap;
  } else if (showDraftRow) {
    const bestSeam = analysis.seams.length > 0 ? analysis.seams[analysis.seams.length - 1].len : 1;
    draftCol = lastEntry.col + lastEntry.word.length - bestSeam;
  }

  // Determine Goal Anchor alignment column
  const goalWord = state.puzzle.goalWord;
  let goalCol = 0;
  let goalClaspedBy = null;
  if (state.clasped) {
    goalCol = lastEntry.col + lastEntry.word.length - state.claspLen;
    goalClaspedBy = { entry: lastEntry, claspLen: state.claspLen, preview: false };
  } else if (showDraftRow && analysis.clasp?.clasped) {
    goalCol = draftCol + state.draft.length - analysis.clasp.claspLen;
    goalClaspedBy = { col: draftCol, word: state.draft, claspLen: analysis.clasp.claspLen, preview: true };
  } else {
    goalCol = Math.max(lastEntry.col + lastEntry.word.length - 2, 10);
  }

  // Calculate total column span so staircase centers and scales cleanly inside mat
  let minCol = 0;
  let maxCol = 5;
  for (let i = 0; i < chain.length; i += 1) {
    minCol = Math.min(minCol, chain[i].col);
    maxCol = Math.max(maxCol, chain[i].col + chain[i].word.length);
  }
  if (showDraftRow) {
    const draftDisplayLen = Math.max(4, state.draft.length || 4);
    minCol = Math.min(minCol, draftCol);
    maxCol = Math.max(maxCol, draftCol + draftDisplayLen);
  }
  minCol = Math.min(minCol, goalCol);
  maxCol = Math.max(maxCol, goalCol + goalWord.length);

  const totalCols = Math.max(12, maxCol - minCol);
  const availW = matW - 210; // Leave room for left/right labels & score pills
  const tileW = Math.max(30, Math.min(44, Math.floor(availW / totalCols)));
  const totalGridW = totalCols * tileW;
  const originX = Math.round(matX + 74 + Math.max(0, (availW - totalGridW) * 0.5) - minCol * tileW);

  // Vertical sizing for up to 7 chain entries + optional draft + Goal Anchor
  const totalVisualRows = chain.length + (showDraftRow ? 1 : 0) + 1;
  const rowPitch = totalVisualRows >= 8 ? 44 : totalVisualRows === 7 ? 49 : 54;
  const tileH = Math.min(42, rowPitch - 11);
  const startY = matY + 34;

  // Apply gentle horizontal shake when user tries submitting an invalid word
  const shakeX = state.shakeTimer > 0 ? Math.sin(state.elapsed * 55) * 6 * (state.shakeTimer / 0.34) : 0;

  // 1. Render locked staircase rows and dovetail joinery tabs
  for (let r = 0; r < chain.length; r += 1) {
    const entry = chain[r];
    const rowY = startY + r * rowPitch;
    const rowX = originX + entry.col * tileW;
    const tier = entry.overlap > 0 ? SEAM_TIERS[entry.overlap] || SEAM_TIERS[1] : null;

    if (r > 0 && tier) {
      const prevY = startY + (r - 1) * rowPitch + tileH;
      drawDovetailJoint(
        ctx,
        rowX,
        prevY,
        rowY,
        entry.overlap,
        tileW,
        tier.bg,
        tier.edge,
        `${tier.label} x${tier.multiplier}`,
      );
    }

    if (entry.isStart) {
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = `800 10px ${FONT_SANS}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('START', rowX - 10, rowY + tileH * 0.5);
    }

    for (let i = 0; i < entry.word.length; i += 1) {
      const ch = entry.word[i];
      const tx = rowX + i * tileW;
      const isOverlap = !entry.isStart && i < entry.overlap;
      const isNewStamp = !entry.isStart && i >= entry.overlap && entry.stamps.includes(ch);
      const isGoalClaspTail =
        state.clasped && r === chain.length - 1 && i >= entry.word.length - state.claspLen;

      let tileStyle;
      if (entry.isStart) {
        tileStyle = { bg: PALETTE.tileStart, edge: PALETTE.tileStartEdge, ink: PALETTE.inkDark };
      } else if (isGoalClaspTail) {
        tileStyle = { bg: PALETTE.claspSoft, edge: PALETTE.claspBg, ink: PALETTE.claspText, lineWidth: 2.3 };
      } else if (isOverlap && tier) {
        tileStyle = { bg: tier.bg, edge: tier.edge, ink: tier.ink, lineWidth: 2.2 };
      } else if (isNewStamp) {
        tileStyle = {
          bg: '#fff3d6',
          edge: PALETTE.stampGold,
          ink: PALETTE.inkDark,
          lineWidth: 2.2,
          stampMark: true,
          stampMarkColor: PALETTE.stampDoneBg,
        };
      } else {
        tileStyle = { bg: PALETTE.tileMaple, edge: PALETTE.tileMapleEdge, ink: PALETTE.inkDark };
      }
      drawLetterTile(ctx, tx + 1, rowY, tileW - 2, tileH, ch, tileStyle);
    }

    // Inline word score pill to the right of forged rows
    if (!entry.isStart && entry.points) {
      const pillX = rowX + entry.word.length * tileW + 8;
      const pillText = `+${entry.points.total}`;
      ctx.font = `800 11px ${FONT_SANS}`;
      const pillW = Math.max(46, ctx.measureText(pillText).width + 14);
      roundedRect(ctx, pillX, rowY + tileH * 0.5 - 11, pillW, 22, 6);
      ctx.fillStyle = entry.claspLen >= 2 ? PALETTE.claspBg : '#e9dcc4';
      ctx.fill();
      ctx.fillStyle = entry.claspLen >= 2 ? '#ffffff' : PALETTE.inkDark;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pillText, pillX + pillW * 0.5, rowY + tileH * 0.5 + 0.5);
    }
  }

  // 2. Render live active Draft row (if round still in progress)
  let nextRowIndex = chain.length;
  if (showDraftRow) {
    const draftY = startY + nextRowIndex * rowPitch;
    const draftX = originX + draftCol * tileW + shakeX;
    const slotCount = Math.max(4, state.draft.length);
    const parentBottomY = startY + (chain.length - 1) * rowPitch + tileH;

    if (draftOverlap > 0) {
      const draftTier = SEAM_TIERS[draftOverlap];
      drawDovetailJoint(
        ctx,
        draftX,
        parentBottomY,
        draftY,
        draftOverlap,
        tileW,
        draftTier.bg,
        draftTier.edge,
        `${draftTier.label} x${draftTier.multiplier}`,
      );
    }

    const activeStamps = new Set(state.puzzle.stamps.filter((s) => !state.stampsFound.has(s)));
    for (let i = 0; i < slotCount; i += 1) {
      const ch = state.draft[i] || '';
      const tx = draftX + i * tileW;
      const isShared = i < draftOverlap;
      const isClaspTail =
        analysis.clasp?.clasped && ch && i >= state.draft.length - analysis.clasp.claspLen;

      let tileStyle;
      if (!ch) {
        tileStyle = {
          bg: 'rgba(255, 249, 237, 0.55)',
          edge: '#bfa783',
          ink: PALETTE.inkMuted,
          lineWidth: 1.5,
        };
      } else if (analysis.tone === 'error') {
        tileStyle = { bg: PALETTE.errorBg, edge: PALETTE.errorEdge, ink: PALETTE.errorInk, lineWidth: 2.2 };
      } else if (isClaspTail) {
        tileStyle = { bg: PALETTE.claspSoft, edge: PALETTE.claspBg, ink: PALETTE.claspText, lineWidth: 2.5 };
      } else if (isShared && draftOverlap > 0) {
        const t = SEAM_TIERS[draftOverlap];
        tileStyle = { bg: t.bg, edge: t.edge, ink: t.ink, lineWidth: 2.3 };
      } else {
        const isStampHit = !isShared && activeStamps.has(ch);
        tileStyle = {
          bg: '#ffffff',
          edge: analysis.canSubmit ? PALETTE.brassRim : '#8d7254',
          ink: PALETTE.inkDark,
          lineWidth: 2.1,
          stampMark: isStampHit,
        };
      }
      drawLetterTile(ctx, tx + 1, draftY, tileW - 2, tileH, ch, tileStyle);
    }

    // Live projected score or clasp tag to the right of active draft
    if (state.draft.length > 0 && analysis.canSubmit && analysis.points) {
      const badgeX = draftX + slotCount * tileW + 8;
      const text = analysis.clasp.clasped ? `CLASP READY +${analysis.points.total}` : `READY +${analysis.points.total}`;
      ctx.font = `800 11px ${FONT_SANS}`;
      const bw = ctx.measureText(text).width + 16;
      roundedRect(ctx, badgeX, draftY + tileH * 0.5 - 12, bw, 24, 6);
      ctx.fillStyle = analysis.clasp.clasped ? PALETTE.claspBg : PALETTE.brassRim;
      ctx.fill();
      ctx.fillStyle = analysis.clasp.clasped ? '#ffffff' : PALETTE.inkDark;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, badgeX + bw * 0.5, draftY + tileH * 0.5 + 0.5);
    }

    nextRowIndex += 1;
  }

  // 3. Render Goal Anchor row at bottom of staircase
  const goalY = Math.min(matY + matH - tileH - 18, startY + nextRowIndex * rowPitch + 6);
  const goalX = originX + goalCol * tileW;

  if (goalClaspedBy) {
    const prevBottom = showDraftRow
      ? startY + (nextRowIndex - 1) * rowPitch + tileH
      : startY + (chain.length - 1) * rowPitch + tileH;
    const claspSub = goalWord.slice(0, goalClaspedBy.claspLen);
    drawDovetailJoint(
      ctx,
      goalX,
      prevBottom,
      goalY,
      goalClaspedBy.claspLen,
      tileW,
      PALETTE.claspSoft,
      PALETTE.claspBg,
      `${claspSub} CLASP (${goalClaspedBy.claspLen}L)`,
    );
  }

  // Goal label
  ctx.fillStyle = PALETTE.claspText;
  ctx.font = `800 10px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOAL ANCHOR', goalX - 10, goalY + tileH * 0.5);

  for (let i = 0; i < goalWord.length; i += 1) {
    const isClaspMatch = goalClaspedBy && i < goalClaspedBy.claspLen;
    drawLetterTile(ctx, goalX + i * tileW + 1, goalY, tileW - 2, tileH, goalWord[i], {
      bg: isClaspMatch ? PALETTE.claspBg : PALETTE.tileGoal,
      edge: PALETTE.tileGoalEdge,
      ink: isClaspMatch ? '#ffffff' : PALETTE.claspText,
      lineWidth: isClaspMatch ? 2.6 : 2.1,
    });
  }

  if (!goalClaspedBy) {
    const reqText = `End a word with ${goalWord.slice(0, 2)}+ (${goalWord.slice(0, 2)} / ${goalWord.slice(0, 3)}) to clasp`;
    ctx.fillStyle = PALETTE.claspText;
    ctx.font = `700 11px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const noteX = goalX + goalWord.length * tileW + 12;
    if (noteX + 200 < matX + matW) {
      ctx.fillText(reqText, noteX, goalY + tileH * 0.5);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText(reqText, goalX - 10, goalY + tileH + 10);
    }
  }

  // 4. Render spark / sawdust particles
  for (let i = 0; i < state.particles.length; i += 1) {
    const p = state.particles[i];
    const age = 1 - p.life / p.maxLife;
    const px = originX + p.col * tileW + p.vx * age * 0.55;
    const py = startY + p.row * rowPitch + tileH * 0.5 + p.vy * age * 0.55;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
