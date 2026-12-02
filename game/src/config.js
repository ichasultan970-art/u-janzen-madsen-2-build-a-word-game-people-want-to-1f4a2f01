// Core configuration, palette, geometry, seam tiers, and scoring constants for DOVETAIL.

export const CANVAS = {
  width: 1280,
  height: 720,
};

export const MAX_TURNS = 6;
export const MIN_WORD_LEN = 3;
export const MAX_WORD_LEN = 8;
export const MAX_OVERLAP = 4;
export const MAX_HINTS = 2;

export const STORAGE_KEY = 'dovetail_best_scores_v1';

export const PALETTE = {
  bgDeep: '#23160e',
  walnutDark: '#2f1d13',
  walnutMid: '#43291b',
  walnutLight: '#5a3926',
  oakGrain: 'rgba(28, 15, 8, 0.24)',
  brassRim: '#c9933b',
  brassLight: '#edd07b',
  brassDark: '#7c5316',
  parchment: '#f8f0df',
  parchmentEdge: '#dfd0b4',
  parchmentGrid: 'rgba(122, 92, 58, 0.08)',
  inkDark: '#1f140c',
  inkMuted: '#5b4634',
  inkSoft: '#7a624c',
  tileMaple: '#fff9ed',
  tileMapleEdge: '#cbb38f',
  tileStart: '#ede1cc',
  tileStartEdge: '#ad946e',
  tileGoal: '#e8f3ea',
  tileGoalEdge: '#2e7d4f',
  seam1Bg: '#e2dcd3',
  seam1Ink: '#4d4136',
  seam2Bg: '#f6d27a',
  seam2Edge: '#b87f17',
  seam3Bg: '#f0b173',
  seam3Edge: '#9e4f12',
  seam4Bg: '#ef9976',
  seam4Edge: '#8b2f13',
  claspBg: '#27774c',
  claspLight: '#40a36d',
  claspSoft: '#dff3e6',
  claspText: '#145232',
  stampGold: '#d49428',
  stampDoneBg: '#227247',
  errorBg: '#f9e0dc',
  errorEdge: '#b7352c',
  errorInk: '#7c1c15',
  btnDark: '#472d1e',
  btnDarkEdge: '#7b5537',
  btnGold: '#cf932f',
  btnGoldEdge: '#f3d485',
};

export const SEAM_TIERS = {
  1: { level: 1, label: 'LOOSE', multiplier: 1, streakEligible: false, bg: PALETTE.seam1Bg, edge: '#8b7a68', ink: PALETTE.seam1Ink },
  2: { level: 2, label: 'SNUG', multiplier: 2, streakEligible: true, bg: PALETTE.seam2Bg, edge: PALETTE.seam2Edge, ink: PALETTE.inkDark },
  3: { level: 3, label: 'DEEP', multiplier: 3, streakEligible: true, bg: PALETTE.seam3Bg, edge: PALETTE.seam3Edge, ink: PALETTE.inkDark },
  4: { level: 4, label: 'MASTER', multiplier: 4, streakEligible: true, bg: PALETTE.seam4Bg, edge: PALETTE.seam4Edge, ink: '#fffaf3' },
};

export const SCORING = {
  newLetterPts: 10,
  lengthPts: 5,
  streakStepBonus: 15,
  stampBonus: 40,
  allStampsBonus: 60,
  claspBaseBonus: 150,
  unusedTurnBonus: 30,
};

export const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const LAYOUT = {
  headerH: 58,
  matX: 24,
  matY: 70,
  matW: 838,
  matH: 432,
  feedbackX: 24,
  feedbackY: 510,
  feedbackW: 838,
  feedbackH: 42,
  keyboardX: 24,
  keyboardY: 560,
  keyboardW: 838,
  keyboardH: 146,
  sidebarX: 878,
  sidebarY: 70,
  sidebarW: 378,
  sidebarH: 636,
};
