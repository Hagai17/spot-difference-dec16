// HUD renderer: top score bar, bottom control bar, found markers mirrored on
// both pictures, hint pulses, and the win / level-map overlays.
import { drawStar } from './scene-painter.js';

export const LEFT_X = 14;
export const RIGHT_X = 652;
export const PANEL_Y = 72;
export const BUTTONS = [
  { id: 'hint', x: 700, y: 429, w: 128, h: 42 },
  { id: 'pause', x: 838, y: 429, w: 104, h: 42 },
  { id: 'restart', x: 952, y: 429, w: 118, h: 42 },
  { id: 'mode', x: 1080, y: 429, w: 186, h: 42 },
];
export function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds > 9000) return '--:--';
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, value, x, y, font, fill, align) {
  ctx.fillStyle = fill; ctx.font = font; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
export function drawTopHud(ctx, view) {
  const grad = ctx.createLinearGradient(0, 0, 1280, 0);
  grad.addColorStop(0, '#241448'); grad.addColorStop(0.55, '#3b1d5e'); grad.addColorStop(1, '#57204a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = '#f2b04e'; ctx.fillRect(0, 62, 1280, 3);
  ctx.beginPath(); ctx.ellipse(34, 30, 13, 17, 0, 0, Math.PI * 2); ctx.fillStyle = '#e63946'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(34, 30, 6, 9, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  text(ctx, 'LANTERN ROW', 56, 24, 'bold 21px Georgia, serif', '#fff3d6');
  text(ctx, 'SPOT THE DIFFERENCE', 56, 46, 'bold 10px Georgia, serif', '#ffb35c');
  pill(ctx, 218, 10, 252, 44, 'rgba(255,243,214,.12)', 'rgba(242,176,78,.7)');
  text(ctx, `LEVEL ${view.levelIndex + 1} OF 6`, 232, 24, 'bold 11px Georgia, serif', '#ffb35c');
  text(ctx, view.level.name, 232, 43, 'bold 15px Georgia, serif', '#ffffff');
  pill(ctx, 482, 8, 262, 48, '#ffd166', '#fff3d6');
  text(ctx, `${view.found} / ${view.total} FOUND`, 613, 26, 'bold 24px Georgia, serif', '#3b1d5e', 'center');
  text(ctx, view.remaining === 1 ? '1 DIFFERENCE TO GO' : `${view.remaining} DIFFERENCES TO GO`, 613, 48, 'bold 11px Georgia, serif', '#7a3b12', 'center');
  pill(ctx, 756, 10, 128, 44, 'rgba(255,243,214,.12)', 'rgba(242,176,78,.7)');
  text(ctx, 'SCORE', 820, 23, 'bold 10px Georgia, serif', '#ffb35c', 'center');
  text(ctx, String(view.score), 820, 42, 'bold 20px Georgia, serif', '#ffffff', 'center');
  pill(ctx, 894, 10, 112, 44, view.combo >= 3 ? '#e63946' : 'rgba(255,243,214,.12)', '#ffb35c');
  text(ctx, 'STREAK', 950, 23, 'bold 10px Georgia, serif', '#ffe9a8', 'center');
  text(ctx, `COMBO x${Math.max(1, view.combo)}`, 950, 42, 'bold 17px Georgia, serif', '#ffffff', 'center');
  pill(ctx, 1016, 10, 104, 44, view.timeLeft < 20 ? '#c9184a' : 'rgba(255,243,214,.12)', 'rgba(242,176,78,.7)');
  text(ctx, 'TIME', 1068, 23, 'bold 10px Georgia, serif', '#ffb35c', 'center');
  text(ctx, formatClock(view.timeLeft), 1068, 42, 'bold 20px Georgia, serif', '#ffffff', 'center');
  for (let i = 0; i < 3; i++) {
    const hx = 1146 + i * 38, alive = view.hearts > i;
    ctx.fillStyle = alive ? '#ff5d8f' : 'rgba(255,255,255,.22)';
    ctx.beginPath();
    ctx.moveTo(hx, 46);
    ctx.bezierCurveTo(hx - 17, 30, hx - 9, 14, hx, 24);
    ctx.bezierCurveTo(hx + 9, 14, hx + 17, 30, hx, 46);
    ctx.fill();
  }
  const frac = Math.max(0, Math.min(1, view.timeLeft / Math.max(1, view.totalTime)));
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, 65, 1280, 5);
  ctx.fillStyle = frac < 0.18 ? '#ff5d8f' : '#37d67a'; ctx.fillRect(0, 65, 1280 * frac, 5);
}
export function drawBottomBar(ctx, view, buttonLabels) {
  ctx.fillStyle = '#1d123e'; ctx.fillRect(0, 418, 1280, 62);
  ctx.fillStyle = '#f2b04e'; ctx.fillRect(0, 418, 1280, 3);
  view.dots.forEach((done, i) => {
    const x = 34 + i * 30;
    ctx.beginPath(); ctx.arc(x, 449, 12, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#37d67a' : 'rgba(255,255,255,.14)'; ctx.fill();
    ctx.strokeStyle = done ? '#d8ffe4' : '#8f86c9'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, done ? '✓' : String(i + 1), x, 450, 'bold 12px Georgia, serif', done ? '#0d3b22' : '#cfc6ff', 'center');
  });
  const msgX = 34 + view.dots.length * 30 + 14;
  text(ctx, view.message, msgX, 440, 'bold 16px Georgia, serif', '#fff3d6');
  text(ctx, 'Click either picture · H hint · P pause · R restart · M map', msgX, 463, '12px Georgia, serif', '#a99fe0');
  for (const b of BUTTONS) {
    const hot = b.id === 'hint';
    pill(ctx, b.x, b.y, b.w, b.h, hot ? '#f2b04e' : '#33235e', hot ? '#fff3d6' : '#7a6fd0');
    text(ctx, buttonLabels[b.id] || b.id.toUpperCase(), b.x + b.w / 2, b.y + b.h / 2 + 1,
      'bold 15px Georgia, serif', hot ? '#3b1d5e' : '#ffffff', 'center');
  }
}
export function drawPanelFrames(ctx, view) {
  for (const [x, label] of [[LEFT_X, 'ORIGINAL'], [RIGHT_X, 'CHANGED']]) {
    ctx.strokeStyle = '#f2b04e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x - 3, PANEL_Y - 3, 620, 346, 14); ctx.stroke();
    pill(ctx, x + 10, PANEL_Y + 8, 104, 24, 'rgba(20,12,44,.82)', 'rgba(242,176,78,.8)');
    text(ctx, label, x + 62, PANEL_Y + 21, 'bold 12px Georgia, serif', '#ffd166', 'center');
  }
  text(ctx, 'vs', 640, PANEL_Y + 170, 'bold italic 22px Georgia, serif', '#ffd166', 'center');
  void view;
}
function markerRing(ctx, x, y, r, pulse) {
  ctx.beginPath(); ctx.arc(x, y, r + pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r + pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#16c784'; ctx.lineWidth = 4; ctx.stroke();
}
export function drawFoundMarkers(ctx, differences, foundSet, t) {
  const pulse = Math.sin(t * 3) * 1.6;
  differences.forEach((d, i) => {
    if (!foundSet.has(d.id)) return;
    for (const ox of [LEFT_X, RIGHT_X]) {
      markerRing(ctx, ox + d.x, PANEL_Y + d.y, Math.min(d.r, 34), pulse);
      ctx.beginPath(); ctx.arc(ox + d.x + d.r * 0.72, PANEL_Y + d.y - d.r * 0.72, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#16c784'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, '✓', ox + d.x + d.r * 0.72, PANEL_Y + d.y - d.r * 0.72 + 1, 'bold 14px Georgia, serif', '#ffffff', 'center');
      void i;
    }
  });
}
export function drawHintPulse(ctx, hint, t) {
  if (!hint) return;
  const wave = (t % 1) * 16;
  for (const ox of [LEFT_X, RIGHT_X]) {
    for (const extra of [wave, wave + 10]) {
      ctx.beginPath(); ctx.arc(ox + hint.x, PANEL_Y + hint.y, hint.r + extra, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${Math.max(0, 0.95 - extra / 46)})`;
      ctx.lineWidth = 5; ctx.stroke();
    }
    pill(ctx, ox + hint.x - 34, PANEL_Y + hint.y - hint.r - 34, 68, 24, '#ffd166', '#ffffff');
    text(ctx, 'HINT', ox + hint.x, PANEL_Y + hint.y - hint.r - 21, 'bold 13px Georgia, serif', '#3b1d5e', 'center');
  }
}
export function drawMistakes(ctx, mistakes) {
  for (const m of mistakes) {
    const ox = m.side === 'right' ? RIGHT_X : LEFT_X;
    const x = ox + m.x, y = PANEL_Y + m.y;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13); ctx.stroke();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13); ctx.stroke();
  }
}
export function drawMirrorCursor(ctx, mouse) {
  if (!mouse || !mouse.inside) return;
  for (const ox of [LEFT_X, RIGHT_X]) {
    ctx.beginPath(); ctx.arc(ox + mouse.x, PANEL_Y + mouse.y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(ox + mouse.x, PANEL_Y + mouse.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
  }
}
export function drawFloatingScores(ctx, floating, anchor, nowSeconds) {
  floating.forEach((f, i) => {
    const age = nowSeconds - f.born;
    if (age < 0 || age > 2.4 || !anchor) return;
    const y = PANEL_Y + anchor.y - 44 - age * 22 - i * 4;
    ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(30,16,60,.9)'; ctx.lineWidth = 6;
    ctx.strokeText(f.text, RIGHT_X + anchor.x, y);
    text(ctx, f.text, RIGHT_X + anchor.x, y, 'bold 26px Georgia, serif', '#ffd166', 'center');
  });
}
export function drawWinOverlay(ctx, view, save, levels) {
  ctx.fillStyle = 'rgba(16,8,38,.58)'; ctx.fillRect(0, 64, 1280, 354);
  pill(ctx, 390, 92, 500, 300, '#fff8e7', '#f2b04e');
  text(ctx, 'LEVEL CLEAR!', 640, 128, 'bold 36px Georgia, serif', '#3b1d5e', 'center');
  text(ctx, view.level.name, 640, 158, 'bold 17px Georgia, serif', '#7a3b12', 'center');
  for (let i = 0; i < 3; i++) drawStar(ctx, 586 + i * 54, 196, 24, i < view.stars ? '#f2b04e' : '#d8cfc0');
  text(ctx, `Found ${view.found}/${view.total} · Best combo x${view.bestCombo} · Time bonus +${view.timeBonus}`,
    640, 234, 'bold 15px Georgia, serif', '#33235e', 'center');
  text(ctx, `SCORE ${view.score}`, 640, 262, 'bold 26px Georgia, serif', '#c9184a', 'center');
  levels.forEach((lv, i) => {
    const x = 448 + i * 76, y = 300, unlocked = i < save.unlocked;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fillStyle = i === view.levelIndex ? '#37d67a' : unlocked ? '#ffd166' : '#cfc6ff'; ctx.fill();
    ctx.strokeStyle = '#7a3b12'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, unlocked ? String(i + 1) : '🔒', x, y + 1, 'bold 17px Georgia, serif', '#3b1d5e', 'center');
    const stars = save.stars[i] || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), x, y + 38, '13px Georgia, serif', '#f2a007', 'center');
    void lv;
  });
  pill(ctx, 500, 352, 280, 34, '#e63946', '#ffffff');
  text(ctx, view.levelIndex >= 5 ? 'PLAY AGAIN  ▶' : 'NEXT LEVEL  ▶', 640, 370, 'bold 17px Georgia, serif', '#ffffff', 'center');
}
export function drawMapOverlay(ctx, save, levels, currentIndex) {
  ctx.fillStyle = 'rgba(16,8,38,.72)'; ctx.fillRect(0, 64, 1280, 354);
  pill(ctx, 290, 104, 700, 260, '#fff8e7', '#f2b04e');
  text(ctx, 'LANTERN ROW MAP', 640, 140, 'bold 30px Georgia, serif', '#3b1d5e', 'center');
  text(ctx, 'Pick an unlocked picture pair. Stars remember your best run.', 640, 170, '15px Georgia, serif', '#7a3b12', 'center');
  levels.forEach((lv, i) => {
    const x = 392 + i * 100, y = 242, unlocked = i < save.unlocked;
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fillStyle = i === currentIndex ? '#37d67a' : unlocked ? '#ffd166' : '#cfc6ff'; ctx.fill();
    ctx.strokeStyle = '#7a3b12'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, unlocked ? String(i + 1) : '🔒', x, y + 1, 'bold 22px Georgia, serif', '#3b1d5e', 'center');
    text(ctx, lv.name.split(' ').slice(0, 2).join(' '), x, y + 56, 'bold 12px Georgia, serif', '#33235e', 'center');
    const stars = save.stars[i] || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), x, y + 76, '14px Georgia, serif', '#f2a007', 'center');
  });
  text(ctx, 'Press M or click outside to return', 640, 344, '13px Georgia, serif', '#7a6fd0', 'center');
}
export function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(16,8,38,.62)'; ctx.fillRect(0, 64, 1280, 354);
  pill(ctx, 470, 176, 340, 130, '#fff8e7', '#f2b04e');
  text(ctx, 'PAUSED', 640, 222, 'bold 36px Georgia, serif', '#3b1d5e', 'center');
  text(ctx, 'The lanterns wait. Press P to play on.', 640, 262, '15px Georgia, serif', '#7a3b12', 'center');
}
export function drawLoseOverlay(ctx, view) {
  ctx.fillStyle = 'rgba(38,8,24,.62)'; ctx.fillRect(0, 64, 1280, 354);
  pill(ctx, 410, 130, 460, 220, '#fff8e7', '#e63946');
  text(ctx, 'THE LIGHTS DIM…', 640, 176, 'bold 34px Georgia, serif', '#7a1028', 'center');
  text(ctx, `You found ${view.found} of ${view.total}. ${view.remaining} still hide in ${view.level.name}.`,
    640, 216, 'bold 15px Georgia, serif', '#33235e', 'center');
  text(ctx, `SCORE ${view.score} · BEST COMBO x${view.bestCombo}`, 640, 248, 'bold 17px Georgia, serif', '#c9184a', 'center');
  pill(ctx, 500, 278, 280, 40, '#e63946', '#ffffff');
  text(ctx, 'TRY AGAIN  ▶', 640, 299, 'bold 17px Georgia, serif', '#ffffff', 'center');
}
