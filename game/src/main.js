// Lantern Row — a complete spot-the-difference game: six picture pairs across
// a night market, a harbor and a bakery; click either picture, chain combos,
// spend hints and hearts wisely, and clear every level for three stars.
import { LEVELS, MODES, levelByIndex, modeById } from './levels.js';
import { paintScene, PANEL_W, PANEL_H } from './scene-painter.js';
import { DifferenceEngine } from './difference-engine.js';
import { ScoreKeeper } from './scoring-combo.js';
import { HintSystem } from './hint-system.js';
import { AudioSynth } from './audio-synth.js';
import { loadSaveState, recordLevelResult, starsForResult } from './save-state.js';
import {
  BUTTONS, LEFT_X, RIGHT_X, PANEL_Y, drawBottomBar, drawFloatingScores,
  drawFoundMarkers, drawHintPulse, drawLoseOverlay, drawMapOverlay,
  drawMirrorCursor, drawMistakes, drawPanelFrames, drawPauseOverlay,
  drawTopHud, drawWinOverlay,
} from './hud-renderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');

const save = loadSaveState();
const audio = new AudioSynth();
audio.muted = save.muted;

const game = {
  levelIndex: 0, modeId: 'classic', state: 'play',
  engine: null, score: new ScoreKeeper(), hints: null,
  hearts: 3, hintsUsed: 0, elapsed: 0, totalTime: 150,
  message: '', mouse: null, lastAnchor: null,
  stars: 0, timeBonus: 0, frozen: false,
};
function level() { return levelByIndex(game.levelIndex); }
function mode() { return modeById(game.modeId); }
function timeLeft() {
  if (game.modeId === 'zen') return Infinity;
  return Math.max(0, game.totalTime - game.elapsed);
}
function startLevel(index, modeId) {
  game.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  if (modeId) game.modeId = modeId;
  const lv = level(), md = mode();
  game.engine = new DifferenceEngine(lv.diffs);
  game.score.reset();
  game.hints = new HintSystem(md.hints, lv.seed);
  game.hearts = md.hearts;
  game.hintsUsed = 0;
  game.elapsed = 0;
  game.totalTime = Math.round(lv.time * md.timeScale);
  game.state = 'play';
  game.stars = 0; game.timeBonus = 0; game.lastAnchor = null;
  game.message = `${lv.note} Find ${lv.diffs.length} differences!`;
}
function viewModel() {
  return {
    level: level(), levelIndex: game.levelIndex, mode: mode(),
    score: game.score.score, combo: game.score.combo, bestCombo: game.score.bestCombo,
    hearts: Math.min(3, game.hearts), hintsLeft: game.hints ? game.hints.left : 0,
    timeLeft: timeLeft(), totalTime: game.totalTime,
    found: game.engine.foundCount, total: game.engine.totalCount,
    remaining: game.engine.remainingCount, dots: game.engine.progressDots(),
    message: game.message, stars: game.stars, timeBonus: game.timeBonus,
  };
}
function finishLevel() {
  game.timeBonus = game.modeId === 'zen' ? 0 : game.score.bankTimeBonus(timeLeft());
  game.stars = starsForResult(game.engine.foundCount, game.engine.totalCount, game.hearts, game.hintsUsed);
  recordLevelResult(save, game.levelIndex, game.score.score, game.stars);
  game.state = 'won';
  game.message = 'Every difference found. The row glows brighter!';
  audio.playWin();
}
function loseLevel(reason) {
  game.state = 'lost';
  game.message = reason;
  audio.playLose();
}
function claimDifference(diff) {
  if (!game.engine.claim(diff)) return;
  const points = game.score.awardFind(game.elapsed, diff.label);
  game.lastAnchor = diff;
  game.hints.clearIfFound(game.engine.found);
  game.message = `Found: ${diff.label}  +${points}`;
  audio.playFind(game.score.combo);
  if (game.engine.isComplete) finishLevel();
}
function registerMistake(panelX, panelY, side) {
  game.engine.recordMistake(panelX, panelY, side);
  game.score.penalizeMistake();
  if (game.modeId !== 'zen') game.hearts -= 1;
  if (game.modeId === 'blitz') game.elapsed += 5;
  game.message = game.modeId === 'blitz' ? 'Not a difference — 5 seconds lost!' : 'Not a difference. Look again!';
  audio.playMistake();
  if (game.hearts <= 0) loseLevel('Out of hearts. The differences win this round.');
}
function useHint() {
  if (game.state !== 'play') return;
  const hint = game.hints.requestHint(game.engine.unfound(), game.elapsed);
  if (!hint) { game.message = game.hints.left <= 0 ? 'No hints left — trust your eyes!' : 'A hint is already glowing.'; return; }
  game.hintsUsed += 1;
  game.score.penalizeHint();
  game.message = 'A lantern glow circles one hidden change… (−75)';
  audio.playHint();
}
function cycleMode() {
  const order = MODES.map((m) => m.id);
  const next = order[(order.indexOf(game.modeId) + 1) % order.length];
  startLevel(game.levelIndex, next);
  game.message = `${mode().name} mode: ${game.engine.totalCount} differences, ${game.modeId === 'zen' ? 'no clock, no hearts' : `${game.totalTime} seconds`}.`;
  audio.playClick();
}
function handleButton(id) {
  audio.ensureContext();
  if (id === 'hint') useHint();
  else if (id === 'pause') { game.state = game.state === 'paused' ? 'play' : 'paused'; audio.playClick(); }
  else if (id === 'restart') { startLevel(game.levelIndex); audio.playClick(); }
  else if (id === 'mode') cycleMode();
}
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}
function panelPoint(point) {
  if (point.y < PANEL_Y || point.y > PANEL_Y + PANEL_H) return null;
  if (point.x >= LEFT_X && point.x <= LEFT_X + PANEL_W) return { x: point.x - LEFT_X, y: point.y - PANEL_Y, side: 'left' };
  if (point.x >= RIGHT_X && point.x <= RIGHT_X + PANEL_W) return { x: point.x - RIGHT_X, y: point.y - PANEL_Y, side: 'right' };
  return null;
}
canvas.addEventListener('pointermove', (event) => {
  const p = panelPoint(canvasPoint(event));
  game.mouse = p ? { x: p.x, y: p.y, inside: true } : null;
});
canvas.addEventListener('pointerleave', () => { game.mouse = null; });
canvas.addEventListener('pointerdown', (event) => {
  audio.ensureContext();
  const point = canvasPoint(event);
  for (const b of BUTTONS) {
    if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) { handleButton(b.id); return; }
  }
  if (game.state === 'won' || game.state === 'lost') {
    const nextIndex = game.state === 'won' ? (game.levelIndex + 1) % LEVELS.length : game.levelIndex;
    startLevel(nextIndex);
    return;
  }
  if (game.state === 'map') {
    for (let i = 0; i < LEVELS.length; i++) {
      const x = 392 + i * 100, y = 242;
      if (Math.hypot(point.x - x, point.y - y) <= 38 && i < save.unlocked) { startLevel(i); return; }
    }
    game.state = 'play';
    return;
  }
  if (game.state !== 'play') return;
  const p = panelPoint(point);
  if (!p) return;
  const hit = game.engine.hitTest(p.x, p.y);
  if (hit) claimDifference(hit);
  else if (!game.engine.alreadyFoundAt(p.x, p.y)) registerMistake(p.x, p.y, p.side);
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'p') handleButton('pause');
  else if (key === 'r') handleButton('restart');
  else if (key === 'm') game.state = game.state === 'map' ? 'play' : 'map';
  else if (key === 'enter' && (game.state === 'won' || game.state === 'lost')) {
    startLevel(game.state === 'won' ? (game.levelIndex + 1) % LEVELS.length : game.levelIndex);
  } else if (/^[1-6]$/.test(key)) {
    const index = Number(key) - 1;
    if (index < save.unlocked) startLevel(index);
  }
});
function poseForScreenshot(shot) {
  game.frozen = true;
  if (shot === '1') {
    startLevel(0, 'classic');
    [0, 2, 3].forEach((i) => game.engine.claim(level().diffs[i]));
    game.score.score = 1240; game.score.combo = 4; game.score.bestCombo = 4;
    game.score.floating = [{ text: '+270', label: 'awning', born: 51.4 }];
    game.lastAnchor = level().diffs[3];
    game.elapsed = 52; game.hearts = 3; game.hints.left = 2; game.hintsUsed = 1;
    game.hints.active = level().diffs[4]; game.hints.activeUntil = 99;
    game.mouse = { x: 542, y: 46, inside: true };
    game.message = 'Found: the striped awning changed colour  +270';
  } else if (shot === '2') {
    startLevel(1, 'blitz');
    [0, 1, 2, 4, 5].forEach((i) => game.engine.claim(level().diffs[i]));
    game.score.score = 2860; game.score.combo = 6; game.score.bestCombo = 6;
    game.score.floating = [{ text: '+390', label: 'fish', born: 40.5 }];
    game.lastAnchor = level().diffs[5];
    game.elapsed = 41; game.hearts = 2; game.hints.left = 1; game.hintsUsed = 1;
    game.hints.active = level().diffs[3]; game.hints.activeUntil = 99;
    game.engine.recordMistake(560, 150, 'right');
    game.mouse = { x: 526, y: 54, inside: true };
    game.message = 'BLITZ! Found: the fish crate emptied  +390';
  } else if (shot === '3') {
    startLevel(2, 'classic');
    [0, 1, 2, 4, 5, 7].forEach((i) => game.engine.claim(level().diffs[i]));
    game.score.score = 3420; game.score.combo = 5; game.score.bestCombo = 7;
    game.score.floating = [{ text: '+330', label: 'oven', born: 77.5 }];
    game.lastAnchor = level().diffs[7];
    game.elapsed = 78; game.hearts = 3; game.hints.left = 2; game.hintsUsed = 1;
    game.hints.active = level().diffs[3]; game.hints.activeUntil = 99;
    game.mouse = { x: 424, y: 172, inside: true };
    game.message = 'Found: the oven glow changed  +330';
  } else if (shot === '4') {
    startLevel(3, 'classic');
    level().diffs.forEach((d) => game.engine.claim(d));
    game.score.score = 4180; game.score.combo = 10; game.score.bestCombo = 10;
    game.elapsed = 96; game.hearts = 3; game.hints.left = 3;
    game.stars = 3; game.timeBonus = 840; game.state = 'won';
    save.unlocked = 6;
    save.stars = { 0: 3, 1: 2, 2: 3, 3: 3 };
    game.message = 'Every difference found. The row glows brighter!';
  }
}
function drawScenePair() {
  const lv = level();
  for (const [ox, flags] of [[LEFT_X, new Set()], [RIGHT_X, game.engine.alteredFlags()]]) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(ox, PANEL_Y, PANEL_W, PANEL_H, 12); ctx.clip();
    ctx.translate(ox, PANEL_Y);
    paintScene(ctx, lv, flags);
    ctx.restore();
  }
}
function render(t) {
  ctx.fillStyle = '#171034'; ctx.fillRect(0, 0, 1280, 480);
  drawScenePair();
  drawPanelFrames(ctx, viewModel());
  drawFoundMarkers(ctx, level().diffs, game.engine.found, t);
  drawHintPulse(ctx, game.hints.activeHint(game.elapsed), t);
  drawMistakes(ctx, game.engine.mistakes);
  drawMirrorCursor(ctx, game.mouse);
  drawFloatingScores(ctx, game.score.floating, game.lastAnchor, game.elapsed);
  drawTopHud(ctx, viewModel());
  drawBottomBar(ctx, viewModel(), {
    hint: `💡 HINT (${game.hints.left})`,
    pause: game.state === 'paused' ? '▶ RESUME' : '❚❚ PAUSE',
    restart: '↻ RESTART',
    mode: `MODE: ${mode().name}`,
  });
  if (game.state === 'won') drawWinOverlay(ctx, viewModel(), save, LEVELS);
  else if (game.state === 'lost') drawLoseOverlay(ctx, viewModel());
  else if (game.state === 'paused') drawPauseOverlay(ctx);
  else if (game.state === 'map') drawMapOverlay(ctx, save, LEVELS, game.levelIndex);
}
let lastStamp = null;
function frame(stamp) {
  const dt = lastStamp === null ? 0 : Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!game.frozen && game.state === 'play') {
    game.elapsed += dt;
    game.score.pruneFloating(game.elapsed);
    if (game.modeId !== 'zen' && timeLeft() <= 0) loseLevel('Time ran out under the lanterns.');
  }
  render(game.frozen ? 1.35 : stamp / 1000);
  window.requestAnimationFrame(frame);
}
startLevel(0, 'classic');
if (shotMode) {
  document.body.style.display = 'block';
  document.getElementById('stage').style.cssText = 'width:1280px;padding:0';
  document.getElementById('fallback').style.display = 'none';
  canvas.style.borderRadius = '0';
  canvas.style.boxShadow = 'none';
  poseForScreenshot(shotMode);
}
window.requestAnimationFrame(frame);
