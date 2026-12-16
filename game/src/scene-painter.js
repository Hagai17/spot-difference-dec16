// Scene painter: three dense, hand-placed pictures (night market, harbor,
// bakery). The left picture is painted with no flags; the right picture is
// painted with the level's difference ids as flags, so each flag flips exactly
// one visible element. Everything is seeded, so both pictures always match.
import { mulberry32, seededPick } from './rng.js';

export const PANEL_W = 614;
export const PANEL_H = 340;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circ(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function ellipse(ctx, x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke; ctx.lineWidth = width || 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function drawStar(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
function drawLantern(ctx, x, y, r, body, glow) {
  if (glow) { const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6); g.addColorStop(0, 'rgba(255,196,86,.55)'); g.addColorStop(1, 'rgba(255,196,86,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill(); }
  line(ctx, x, y - r - 14, x, y - r, '#2a1c3f', 2);
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = 'rgba(60,20,20,.45)'; ctx.lineWidth = 1.6;
  for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))) + 2, r, 0, 0, Math.PI * 2); ctx.stroke(); }
  rect(ctx, x - r * 0.42, y - r - 4, r * 0.84, 6, '#8a5a1e');
  rect(ctx, x - r * 0.42, y + r - 2, r * 0.84, 6, '#8a5a1e');
  line(ctx, x, y + r + 4, x, y + r + 14, '#e8b64c', 3);
  circ(ctx, x, y, r * 0.3, 'rgba(255,236,170,.9)');
}
function drawPerson(ctx, x, y, s, coat, skin, hat) {
  ellipse(ctx, x, y + 34 * s, 15 * s, 5 * s, 'rgba(0,0,0,.3)');
  ctx.fillStyle = coat; rr(ctx, x - 11 * s, y, 22 * s, 36 * s, 9 * s); ctx.fill();
  circ(ctx, x, y - 9 * s, 9 * s, skin);
  if (hat) { ellipse(ctx, x, y - 15 * s, 14 * s, 4 * s, hat); rr(ctx, x - 8 * s, y - 24 * s, 16 * s, 10 * s, 4 * s); ctx.fillStyle = hat; ctx.fill(); }
  line(ctx, x - 11 * s, y + 8 * s, x - 19 * s, y + 24 * s, coat, 6 * s);
  line(ctx, x + 11 * s, y + 8 * s, x + 19 * s, y + 22 * s, coat, 6 * s);
}
function drawCat(ctx, x, y, s, fur) {
  ellipse(ctx, x, y, 20 * s, 11 * s, fur);
  circ(ctx, x + 18 * s, y - 9 * s, 10 * s, fur);
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.moveTo(x + 11 * s, y - 16 * s); ctx.lineTo(x + 14 * s, y - 26 * s); ctx.lineTo(x + 19 * s, y - 17 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 20 * s, y - 17 * s); ctx.lineTo(x + 26 * s, y - 26 * s); ctx.lineTo(x + 28 * s, y - 15 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = fur; ctx.lineWidth = 5 * s; ctx.beginPath();
  ctx.moveTo(x - 18 * s, y - 2 * s); ctx.quadraticCurveTo(x - 34 * s, y - 16 * s, x - 28 * s, y - 28 * s); ctx.stroke();
  circ(ctx, x + 21 * s, y - 10 * s, 1.8 * s, '#1c1430');
  circ(ctx, x + 15 * s, y - 10 * s, 1.8 * s, '#1c1430');
}
function drawCrate(ctx, x, y, w, h, wood) {
  rect(ctx, x, y, w, h, wood);
  ctx.strokeStyle = 'rgba(70,40,10,.65)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x, y + h / 2, x + w, y + h / 2, 'rgba(70,40,10,.5)', 2);
  line(ctx, x, y, x + w, y + h, 'rgba(70,40,10,.35)', 2);
  line(ctx, x + w, y, x, y + h, 'rgba(70,40,10,.35)', 2);
}
function drawJar(ctx, x, y, w, h, body, lid) {
  ctx.fillStyle = body; rr(ctx, x - w / 2, y - h, w, h, 8); ctx.fill();
  rect(ctx, x - w / 2 + 4, y - h + 6, 6, h - 14, 'rgba(255,255,255,.35)');
  rect(ctx, x - w * 0.34, y - h - 7, w * 0.68, 8, lid);
  ellipse(ctx, x, y - h * 0.45, w * 0.3, h * 0.2, 'rgba(255,244,214,.85)');
}
function drawAwning(ctx, x, y, w, c1, c2) {
  const stripes = 8, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + 16); ctx.lineTo(x + i * sw + 10, y);
    ctx.lineTo(x + (i + 1) * sw + 10, y); ctx.lineTo(x + (i + 1) * sw, y + 16);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x + i * sw + sw / 2, y + 16, sw / 2, 0, Math.PI); ctx.fill();
  }
  line(ctx, x - 4, y + 16, x + w + 14, y + 16, 'rgba(0,0,0,.35)', 3);
}
function drawBunting(ctx, x1, y1, x2, y2, sag, colors, flagIndex, flagColor) {
  ctx.strokeStyle = 'rgba(20,12,40,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    ctx.fillStyle = i === flagIndex && flagColor ? flagColor : colors[i % colors.length];
    ctx.beginPath(); ctx.moveTo(px - 11, py); ctx.lineTo(px + 11, py); ctx.lineTo(px, py + 22); ctx.closePath(); ctx.fill();
  }
}
function drawStringLights(ctx, rng, x1, y1, x2, y2, sag) {
  ctx.strokeStyle = 'rgba(15,10,35,.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
  const cols = ['#ffd166', '#ff8fa3', '#7bf1d3', '#ffb35c', '#c3a6ff'];
  for (let i = 0; i < 15; i++) {
    const t = (i + 0.5) / 15;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const c = cols[Math.floor(rng() * cols.length)];
    circ(ctx, px, py + 6, 8, 'rgba(255,210,110,.28)');
    circ(ctx, px, py + 6, 4.2, c);
  }
}
function skyGradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function drawSign(ctx, x, y, w, text, board, ink) {
  ctx.fillStyle = board; rr(ctx, x - w / 2, y - 13, w, 26, 6); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 2; rr(ctx, x - w / 2 + 3, y - 10, w - 6, 20, 4); ctx.stroke();
  ctx.fillStyle = ink; ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

export function paintMarketScene(ctx, level, flags) {
  const rng = mulberry32(level.seed);
  skyGradient(ctx, level.sky[0], level.sky[1]);
  for (let i = 0; i < 70; i++) circ(ctx, rng() * PANEL_W, rng() * 130, rng() * 1.7 + 0.5, 'rgba(255,246,214,.85)');
  circ(ctx, 578, 40, 24, '#f7e7b4'); circ(ctx, 566, 32, 20, level.sky[0]);
  if (!flags.has('moon-star')) drawStar(ctx, 542, 46, 15, '#ffe27a');
  const roofs = ['#2c1e54', '#38245e', '#2a1a4a', '#402a66', '#2c1e54', '#38245e'];
  let bx = -6;
  for (let b = 0; b < 6; b++) {
    const bw = 96 + rng() * 30, bh = 92 + rng() * 52;
    rect(ctx, bx, 150 - bh, bw, bh, roofs[b]);
    ctx.fillStyle = '#1d123e';
    ctx.beginPath(); ctx.moveTo(bx - 4, 150 - bh); ctx.lineTo(bx + bw / 2, 128 - bh); ctx.lineTo(bx + bw + 4, 150 - bh); ctx.closePath(); ctx.fill();
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 3; wx++) {
      const lit = rng() > 0.42;
      rect(ctx, bx + 12 + wx * (bw - 24) / 3, 162 - bh + wy * 26, 13, 17, lit ? '#ffca6a' : '#241747');
    }
    bx += bw + 6;
  }
  rect(ctx, 238, 44, 20, 22, flags.has('window-dark') ? '#1a1138' : '#ffd166');
  ctx.strokeStyle = '#120b2c'; ctx.lineWidth = 2; ctx.strokeRect(238, 44, 20, 22);
  line(ctx, 248, 44, 248, 66, '#120b2c', 2);
  drawStringLights(ctx, rng, -8, 66, 320, 44, 52);
  drawStringLights(ctx, rng, 300, 40, 622, 72, 56);
  drawBunting(ctx, 356, 58, 520, 66, 34, ['#ff6b6b', '#ffd166', '#4ecdc4', '#ff8fa3'], 5, flags.has('flag-green') ? '#37d67a' : null);
  drawLantern(ctx, 92, 62, 27, flags.has('lantern-teal') ? '#12b5a5' : '#e63946', true);
  drawLantern(ctx, 176, 84, 17, '#f4842c', true);
  drawLantern(ctx, 470, 122, 16, '#e63946', true);
  drawLantern(ctx, 44, 128, 15, '#ffd166', true);
  drawLantern(ctx, 586, 118, 16, '#ff8fa3', true);
  ctx.fillStyle = '#5a3418'; rr(ctx, 258, 72, 88, 56, 8); ctx.fill();
  ctx.strokeStyle = '#f2b04e'; ctx.lineWidth = 3; rr(ctx, 264, 78, 76, 44, 6); ctx.stroke();
  line(ctx, 278, 72, 278, 52, '#2a1c3f', 3); line(ctx, 326, 72, 326, 52, '#2a1c3f', 3);
  if (flags.has('sign-glyph')) { circ(ctx, 302, 100, 15, '#ffe27a'); circ(ctx, 311, 94, 12, '#5a3418'); }
  else drawStar(ctx, 302, 100, 17, '#ffe27a');
  rect(ctx, 0, 292, PANEL_W, 48, '#33204f');
  for (let i = 0; i < 46; i++) ellipse(ctx, rng() * PANEL_W, 300 + rng() * 36, 14 + rng() * 16, 5, 'rgba(255,214,150,.13)');
  ellipse(ctx, 300, 322, 130, 10, 'rgba(126,200,227,.20)');
  ellipse(ctx, 520, 310, 80, 8, 'rgba(255,143,163,.18)');
  drawAwning(ctx, 58, 136, 220, flags.has('awning-coral') ? '#ff7f51' : '#d90452', flags.has('awning-coral') ? '#12b5a5' : '#fff3d6');
  rect(ctx, 66, 168, 8, 104, '#6b4423'); rect(ctx, 262, 168, 8, 104, '#6b4423');
  drawSign(ctx, 168, 186, 118, 'SPICE & TEA', '#3b1d4e', '#ffd166');
  rect(ctx, 58, 232, 222, 14, '#7a4a21'); rect(ctx, 58, 246, 222, 34, '#5a3418');
  const fruit = flags.has('fruit-green') ? ['#7ac74f', '#95d46a', '#5da83c'] : ['#f4842c', '#ffb35c', '#e86a17'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++)
    circ(ctx, 92 + i * 19 + row * 9, 240 - row * 15, 10, fruit[(i + row) % 3]);
  drawCrate(ctx, 84, 252, 72, 30, '#9a6a35');
  for (let i = 0; i < 5; i++) drawJar(ctx, 196 + i * 19, 232, 15, 26 + (i % 3) * 7, ['#c9184a', '#f2b04e', '#12b5a5', '#7b2cbf', '#e86a17'][i], '#5a3418');
  drawAwning(ctx, 330, 150, 190, '#0e7c86', '#fff3d6');
  rect(ctx, 338, 182, 8, 92, '#6b4423'); rect(ctx, 504, 182, 8, 92, '#6b4423');
  drawSign(ctx, 452, 198, 100, 'NOODLES', '#123c40', '#a7f3ea');
  rect(ctx, 330, 240, 190, 13, '#7a4a21'); rect(ctx, 330, 253, 190, 30, '#5a3418');
  drawJar(ctx, 384, 242, 34, 52, flags.has('jar-violet') ? '#7b2cbf' : '#f2a007', '#5a3418');
  for (let i = 0; i < 4; i++) { ellipse(ctx, 438 + i * 22, 234, 13, 7, '#f4f1de'); ellipse(ctx, 438 + i * 22, 231, 10, 5, '#e86a17'); }
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.4; ctx.beginPath();
    ctx.moveTo(438 + i * 24, 220); ctx.quadraticCurveTo(432 + i * 24, 206, 440 + i * 24, 194); ctx.stroke();
  }
  line(ctx, 548, 196, 548, 292, '#6b4423', 5);
  const parasol = flags.has('parasol-pink') ? '#ff5d8f' : '#ffd60a';
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? parasol : '#fff3d6';
    ctx.beginPath(); ctx.moveTo(548, 168);
    ctx.arc(548, 196, 52, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
    ctx.closePath(); ctx.fill();
  }
  drawCrate(ctx, 436, 292, 80, 34, '#9a6a35');
  drawCrate(ctx, 528, 300, 64, 28, '#7a5228');
  for (let i = 0; i < 6; i++) circ(ctx, 540 + i * 10, 298, 7, ['#ff6b6b', '#ffd166', '#95d46a'][i % 3]);
  ellipse(ctx, 306, 318, 96, 13, 'rgba(201,24,74,.4)');
  ellipse(ctx, 306, 318, 70, 9, 'rgba(242,176,78,.35)');
  for (let i = 0; i < 3; i++) { ellipse(ctx, 282 + i * 30, 300, 13, 16, '#a9713d'); line(ctx, 269 + i * 30, 293, 295 + i * 30, 293, '#6b4423', 3); line(ctx, 269 + i * 30, 307, 295 + i * 30, 307, '#6b4423', 3); }
  drawCrate(ctx, 18, 300, 58, 28, '#7a5228');
  for (let i = 0; i < 5; i++) circ(ctx, 28 + i * 11, 298, 7, ['#95d46a', '#ff6b6b', '#ffd166'][i % 3]);
  ellipse(ctx, 398, 306, 20, 15, '#d9c8a9'); ellipse(ctx, 428, 312, 17, 12, '#c9b18c');
  drawSign(ctx, 306, 206, 64, 'TEA', '#5a1e3e', '#ffb3c9');
  if (!flags.has('cat-gone')) drawCat(ctx, 474, 288, 1, '#2b2b3a');
  drawPerson(ctx, 300, 238, 1.05, '#0e7c86', '#f1c27d', '#ffd166');
  drawPerson(ctx, 356, 252, 0.92, '#c9184a', '#8d5524', null);
  drawPerson(ctx, 36, 252, 0.95, '#5a4fcf', '#ffdbac', '#e63946');
  drawPerson(ctx, 590, 256, 0.9, '#2a9d8f', '#f1c27d', null);
  drawPerson(ctx, 150, 286, 0.72, '#f4842c', '#8d5524', '#0e7c86');
  drawPerson(ctx, 240, 272, 0.8, '#e9c46a', '#f1c27d', '#c9184a');
  drawPerson(ctx, 520, 272, 0.78, '#7b2cbf', '#8d5524', null);
  for (let i = 0; i < 26; i++) circ(ctx, rng() * PANEL_W, 120 + rng() * 190, 1.6, 'rgba(255,225,140,.75)');
}

export function paintHarborScene(ctx, level, flags) {
  const rng = mulberry32(level.seed);
  skyGradient(ctx, level.sky[0], level.sky[1]);
  circ(ctx, 540, 48, 27, '#fff3b0'); circ(ctx, 540, 48, 38, 'rgba(255,220,120,.35)');
  if (flags.has('sun-cloud')) { ellipse(ctx, 526, 54, 40, 15, '#eef6fb'); ellipse(ctx, 500, 60, 28, 12, '#dfeef7'); ellipse(ctx, 552, 60, 28, 12, '#ffffff'); }
  else { ellipse(ctx, 430, 44, 34, 12, 'rgba(255,255,255,.9)'); ellipse(ctx, 150, 36, 40, 13, 'rgba(255,255,255,.85)'); }
  const gull = (x, y, s) => {
    ctx.strokeStyle = '#33506b'; ctx.lineWidth = 2.6; ctx.beginPath();
    ctx.moveTo(x - 14 * s, y); ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 14 * s, y); ctx.stroke();
  };
  if (!flags.has('gull-gone')) gull(362, 58, 1.25);
  gull(300, 40, 0.9); gull(452, 84, 0.8); gull(196, 52, 0.75); gull(566, 104, 0.7);
  for (let i = 0; i < 9; i++) {
    const bw = 42 + rng() * 30, bh = 26 + rng() * 34, bx = 130 + i * 54;
    rect(ctx, bx, 178 - bh, bw, bh, seededPick(rng, ['#e9c46a', '#f4a261', '#e76f51', '#a8dadc', '#f1fa8c']));
    ctx.fillStyle = '#9d3b2e'; ctx.beginPath();
    ctx.moveTo(bx - 3, 178 - bh); ctx.lineTo(bx + bw / 2, 164 - bh); ctx.lineTo(bx + bw + 3, 178 - bh); ctx.closePath(); ctx.fill();
    rect(ctx, bx + 8, 186 - bh, 9, 11, '#33506b'); rect(ctx, bx + bw - 18, 186 - bh, 9, 11, '#fff3b0');
  }
  rect(ctx, 0, 178, PANEL_W, 104, '#1d7a9e');
  rect(ctx, 0, 178, PANEL_W, 10, '#35a7c9');
  for (let i = 0; i < 42; i++) {
    const wx = rng() * PANEL_W, wy = 190 + rng() * 84;
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 12, wy - 5, wx + 24, wy); ctx.stroke();
  }
  ellipse(ctx, 540, 214, 52, 8, 'rgba(255,220,120,.45)');
  ctx.fillStyle = '#5b4a68'; ctx.beginPath();
  ctx.moveTo(0, 282); ctx.lineTo(58, 196); ctx.lineTo(116, 282); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d5a7d'; ctx.beginPath();
  ctx.moveTo(18, 282); ctx.lineTo(66, 220); ctx.lineTo(112, 282); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) rect(ctx, 52 - i * 2, 62 + i * 34, 44 + i * 4, 34, i % 2 ? '#f8f4e8' : '#e63946');
  rect(ctx, 50, 96, 48, 18, flags.has('lighthouse-band') ? '#f2b04e' : '#e63946');
  rect(ctx, 46, 52, 56, 12, '#33506b');
  rect(ctx, 56, 30, 36, 24, flags.has('lamp-room') ? '#12b5a5' : '#ffd166');
  ctx.fillStyle = '#22384f'; ctx.beginPath(); ctx.moveTo(50, 30); ctx.lineTo(74, 12); ctx.lineTo(98, 30); ctx.closePath(); ctx.fill();
  circ(ctx, 74, 42, 8, '#fff8d6');
  ctx.fillStyle = 'rgba(255,240,170,.28)'; ctx.beginPath();
  ctx.moveTo(92, 42); ctx.lineTo(250, 18); ctx.lineTo(250, 74); ctx.closePath(); ctx.fill();
  rect(ctx, 66, 140, 16, 24, '#33506b');
  rect(ctx, 44, 192, 60, 14, '#33506b');
  ellipse(ctx, 74, 282, 58, 12, '#4a3a5c');
  const boat = (x, y, s, hull, sail) => {
    line(ctx, x, y - 92 * s, x, y, '#5a3418', 4 * s);
    ctx.fillStyle = sail; ctx.beginPath();
    ctx.moveTo(x + 4 * s, y - 88 * s); ctx.lineTo(x + 4 * s, y - 8 * s); ctx.lineTo(x + 52 * s, y - 8 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath();
    ctx.moveTo(x - 4 * s, y - 80 * s); ctx.lineTo(x - 4 * s, y - 8 * s); ctx.lineTo(x - 38 * s, y - 8 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hull; ctx.beginPath();
    ctx.moveTo(x - 46 * s, y); ctx.lineTo(x + 56 * s, y); ctx.lineTo(x + 40 * s, y + 20 * s); ctx.lineTo(x - 30 * s, y + 20 * s); ctx.closePath(); ctx.fill();
    rect(ctx, x - 46 * s, y - 5 * s, 102 * s, 6 * s, '#f2b04e');
  };
  boat(214, 218, 1, '#8a4b2a', flags.has('sail-coral') ? '#ff7f51' : '#fff8e7');
  boat(338, 226, 0.82, flags.has('hull-teal') ? '#0e9594' : '#7a3b2e', '#f4f1de');
  ctx.fillStyle = flags.has('boat-flag') ? '#37d67a' : '#e63946';
  ctx.beginPath(); ctx.moveTo(306, 74); ctx.lineTo(334, 82); ctx.lineTo(306, 92); ctx.closePath(); ctx.fill();
  line(ctx, 306, 70, 306, 182, '#5a3418', 3);
  boat(492, 206, 0.62, '#33506b', '#ffe8d6');
  circ(ctx, 504, 266, 17, flags.has('buoy-violet') ? '#7b2cbf' : '#e63946');
  rect(ctx, 490, 260, 28, 9, '#ffffff'); circ(ctx, 504, 246, 6, '#ffd166');
  ellipse(ctx, 504, 286, 30, 6, 'rgba(255,255,255,.5)');
  rect(ctx, 0, 282, PANEL_W, 58, '#8a5a35');
  for (let i = 0; i < 12; i++) line(ctx, i * 54, 282, i * 54 - 18, 340, 'rgba(70,40,10,.55)', 3);
  line(ctx, 0, 300, PANEL_W, 300, 'rgba(70,40,10,.5)', 3);
  line(ctx, 0, 322, PANEL_W, 322, 'rgba(70,40,10,.5)', 3);
  drawCrate(ctx, 104, 272, 78, 36, '#9a6a35');
  if (!flags.has('fish-crate')) for (let i = 0; i < 5; i++) {
    ellipse(ctx, 118 + i * 14, 274 - (i % 2) * 5, 13, 6, '#b8d8e8');
    ctx.fillStyle = '#7fb3c8'; ctx.beginPath();
    ctx.moveTo(128 + i * 14, 274 - (i % 2) * 5); ctx.lineTo(138 + i * 14, 266 - (i % 2) * 5); ctx.lineTo(138 + i * 14, 282 - (i % 2) * 5); ctx.closePath(); ctx.fill();
    circ(ctx, 112 + i * 14, 272 - (i % 2) * 5, 2, '#22384f');
  }
  drawCrate(ctx, 196, 288, 62, 30, '#7a5228');
  drawCrate(ctx, 540, 292, 64, 30, '#9a6a35');
  for (let i = 0; i < 3; i++) { ellipse(ctx, 282 + i * 34, 306, 15, 18, '#a9713d'); line(ctx, 267 + i * 34, 298, 297 + i * 34, 298, '#6b4423', 3); line(ctx, 267 + i * 34, 314, 297 + i * 34, 314, '#6b4423', 3); }
  line(ctx, 434, 192, 434, 292, '#22384f', 6);
  circ(ctx, 434, 192, 22, flags.has('dock-lamp') ? 'rgba(120,130,140,.25)' : 'rgba(255,210,110,.5)');
  circ(ctx, 434, 192, 11, flags.has('dock-lamp') ? '#5b6b7a' : '#ffd166');
  rect(ctx, 420, 172, 28, 8, '#22384f');
  drawPerson(ctx, 384, 252, 0.95, '#e76f51', '#f1c27d', '#ffd166');
  drawPerson(ctx, 62, 262, 0.9, '#2a9d8f', '#8d5524', null);
  line(ctx, 398, 262, 448, 216, '#5a3418', 3);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(448, 216); ctx.lineTo(448, 262); ctx.stroke();
  for (const rx of [238, 452]) {
    ctx.strokeStyle = '#d9c8a9'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(rx, 318, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, 318, 9, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240,240,220,.75)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) { line(ctx, 18 + i * 14, 300, 32 + i * 14, 330, 'rgba(240,240,220,.6)', 1.4); line(ctx, 18 + i * 14, 330, 32 + i * 14, 300, 'rgba(240,240,220,.6)', 1.4); }
  drawSign(ctx, 500, 316, 104, 'FRESH FISH', '#123c40', '#a7f3ea');
  for (let i = 0; i < 18; i++) circ(ctx, rng() * PANEL_W, 190 + rng() * 80, 1.8, 'rgba(255,255,255,.8)');
}

export function paintBakeryScene(ctx, level, flags) {
  const rng = mulberry32(level.seed);
  skyGradient(ctx, level.sky[0], level.sky[1]);
  rect(ctx, 0, 0, PANEL_W, 268, '#f3d9b8');
  for (let i = 0; i < 16; i++) line(ctx, i * 42, 0, i * 42, 268, 'rgba(180,120,70,.18)', 2);
  rect(ctx, 0, 268, PANEL_W, 72, '#8a5a4a');
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++)
    rect(ctx, i * 46 + (j % 2) * 23, 272 + j * 23, 42, 19, (i + j) % 2 ? '#a06a55' : '#7d4f3f');
  rect(ctx, 398, 66, 108, 96, '#7a4a21');
  rect(ctx, 406, 74, 92, 80, '#bfe3f2');
  circ(ctx, 478, 94, 13, '#fff3b0');
  ellipse(ctx, 436, 140, 34, 16, '#7ac74f'); ellipse(ctx, 482, 146, 30, 14, '#5da83c');
  const curtain = flags.has('curtain-teal') ? '#0e9594' : '#c9184a';
  ctx.fillStyle = curtain;
  ctx.beginPath(); ctx.moveTo(406, 74); ctx.lineTo(438, 74); ctx.quadraticCurveTo(424, 118, 438, 154); ctx.lineTo(406, 154); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(498, 74); ctx.lineTo(466, 74); ctx.quadraticCurveTo(480, 118, 466, 154); ctx.lineTo(498, 154); ctx.closePath(); ctx.fill();
  line(ctx, 452, 74, 452, 154, '#7a4a21', 4);
  circ(ctx, 542, 72, 30, '#fff8e7');
  ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(542, 72, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; circ(ctx, 542 + Math.cos(a) * 23, 72 + Math.sin(a) * 23, 2.4, '#5a3418'); }
  const hourA = flags.has('clock-hands') ? 2.4 : -1.2, minA = flags.has('clock-hands') ? -0.4 : 1.8;
  line(ctx, 542, 72, 542 + Math.cos(hourA) * 15, 72 + Math.sin(hourA) * 15, '#33204f', 5);
  line(ctx, 542, 72, 542 + Math.cos(minA) * 22, 72 + Math.sin(minA) * 22, '#c9184a', 4);
  circ(ctx, 542, 72, 4, '#33204f');
  ctx.fillStyle = '#2f3e46'; rr(ctx, 238, 30, 128, 58, 8); ctx.fill();
  ctx.strokeStyle = '#f2b04e'; ctx.lineWidth = 3; rr(ctx, 244, 36, 116, 46, 6); ctx.stroke();
  ctx.fillStyle = '#fff8e7'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TODAY', 302, 52);
  ctx.font = '12px Georgia, serif'; ctx.fillText('sourdough · fig tart', 302, 72);
  if (!flags.has('menu-star')) { drawStar(ctx, 282, 58, 10, '#ffe27a'); drawStar(ctx, 322, 58, 10, '#ffe27a'); }
  drawBunting(ctx, 8, 22, 220, 16, 30, ['#ff6b6b', '#ffd166', '#4ecdc4', '#ff8fa3'], -1, null);
  for (const px of [120, 486]) {
    line(ctx, px, 0, px, 34, '#5a3418', 3);
    ctx.fillStyle = '#e86a17'; ctx.beginPath(); ctx.moveTo(px - 20, 52); ctx.lineTo(px + 20, 52); ctx.lineTo(px + 9, 32); ctx.lineTo(px - 9, 32); ctx.closePath(); ctx.fill();
    circ(ctx, px, 58, 17, 'rgba(255,210,110,.45)'); circ(ctx, px, 56, 7, '#ffd166');
  }
  for (const sy of [128, 176]) {
    rect(ctx, 28, sy, 150, 9, '#7a4a21');
    line(ctx, 40, sy + 9, 40, sy + 24, '#5a3418', 4); line(ctx, 166, sy + 9, 166, sy + 24, '#5a3418', 4);
  }
  drawJar(ctx, 92, 128, 36, 50, flags.has('jar-berry') ? '#a4133c' : '#f2a007', '#5a3418');
  drawJar(ctx, 52, 128, 24, 36, '#12b5a5', '#5a3418');
  drawJar(ctx, 134, 128, 26, 40, '#c9184a', '#5a3418');
  drawJar(ctx, 162, 128, 20, 30, '#7b2cbf', '#5a3418');
  for (let i = 0; i < 4; i++) { ellipse(ctx, 52 + i * 38, 166, 17, 11, '#d9a05b'); line(ctx, 42 + i * 38, 160, 62 + i * 38, 160, '#a9713d', 3); }
  rect(ctx, 188, 116, 92, 104, '#6d5a7d');
  rect(ctx, 198, 128, 72, 56, '#33204f');
  ellipse(ctx, 234, 160, 30, 20, flags.has('oven-glow') ? '#12b5a5' : '#f4842c');
  ellipse(ctx, 234, 166, 20, 12, flags.has('oven-glow') ? '#7bf1d3' : '#ffd166');
  for (let i = 0; i < 4; i++) circ(ctx, 208 + i * 18, 204, 6, i === 1 ? '#e63946' : '#f2b04e');
  rect(ctx, 214, 96, 40, 22, '#5b4a68');
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4; ctx.beginPath();
    ctx.moveTo(220 + i * 16, 92); ctx.quadraticCurveTo(214 + i * 16, 78, 222 + i * 16, 66); ctx.stroke();
  }
  line(ctx, 292, 92, 388, 92, '#5a3418', 5);
  const pans = [306, 332, 360, 384];
  pans.forEach((px, i) => {
    if (px === 332 && flags.has('pan-gone')) return;
    line(ctx, px, 92, px, 106, '#5a3418', 3);
    circ(ctx, px, 122, 16 - (i % 2) * 3, i % 2 ? '#b8c4ce' : '#e07a3f');
    circ(ctx, px, 122, 10 - (i % 2) * 2, i % 2 ? '#8fa3b0' : '#c25e2a');
  });
  rect(ctx, 292, 196, 210, 12, '#7a4a21'); rect(ctx, 292, 208, 210, 42, '#5a3418');
  drawSign(ctx, 397, 228, 126, 'FRESH DAILY', '#3b1d4e', '#ffd166');
  for (let i = 0; i < 3; i++) { ellipse(ctx, 322 + i * 34, 188, 16, 10, '#e8b06a'); line(ctx, 312 + i * 34, 182, 332 + i * 34, 182, '#a9713d', 3); }
  ellipse(ctx, 424, 184, 26, 15, '#d9a05b');
  line(ctx, 406, 176, 442, 176, '#a9713d', 3); line(ctx, 408, 186, 440, 186, '#a9713d', 3);
  if (flags.has('loaf-bow')) {
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.moveTo(424, 166); ctx.lineTo(404, 154); ctx.lineTo(406, 176); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(424, 166); ctx.lineTo(444, 154); ctx.lineTo(442, 176); ctx.closePath(); ctx.fill();
    circ(ctx, 424, 166, 6, '#c9184a');
  }
  ellipse(ctx, 172, 292, 62, 10, 'rgba(0,0,0,.25)');
  rect(ctx, 118, 262, 108, 10, '#7a4a21'); rect(ctx, 166, 272, 12, 34, '#5a3418');
  const cakeA = flags.has('cake-berry') ? '#7b2cbf' : '#fff1f2';
  const cakeB = flags.has('cake-berry') ? '#a4133c' : '#ff8fa3';
  rect(ctx, 126, 238, 92, 26, cakeA); rect(ctx, 138, 216, 68, 24, cakeB); rect(ctx, 150, 198, 44, 20, cakeA);
  for (let i = 0; i < 7; i++) circ(ctx, 134 + i * 13, 238, 6, cakeB);
  for (let i = 0; i < 5; i++) circ(ctx, 146 + i * 13, 216, 5, '#fff8e7');
  for (let i = 0; i < 3; i++) { line(ctx, 160 + i * 12, 198, 160 + i * 12, 184, '#ffd166', 3); circ(ctx, 160 + i * 12, 180, 4, '#f4842c'); }
  circ(ctx, 172, 192, 7, '#e63946');
  ellipse(ctx, 62, 306, 30, 8, 'rgba(0,0,0,.25)');
  ctx.fillStyle = '#c25e2a'; ctx.beginPath();
  ctx.moveTo(42, 306); ctx.lineTo(82, 306); ctx.lineTo(76, 272); ctx.lineTo(48, 272); ctx.closePath(); ctx.fill();
  rect(ctx, 40, 264, 44, 10, '#a34d20');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    line(ctx, 62, 266, 62 + Math.cos(a) * 30, 266 + Math.sin(a) * 30, '#2a9d5c', 4);
    ellipse(ctx, 62 + Math.cos(a) * 32, 266 + Math.sin(a) * 32, 10, 6, '#37b24d');
  }
  if (flags.has('plant-bloom')) for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    circ(ctx, 62 + Math.cos(a) * 24, 244 + Math.sin(a) * 16, 8, '#ff5d8f');
    circ(ctx, 62 + Math.cos(a) * 24, 244 + Math.sin(a) * 16, 3, '#ffe27a');
  }
  drawCrate(ctx, 452, 296, 92, 32, '#9a6a35');
  for (let i = 0; i < 4; i++) ellipse(ctx, 466 + i * 20, 294, 11, 8, '#f4f1de');
  if (!flags.has('bakery-cat')) drawCat(ctx, 502, 288, 1, '#e07a3f');
  drawPerson(ctx, 250, 258, 1, '#fff8e7', '#f1c27d', '#ffffff');
  rect(ctx, 238, 262, 24, 30, '#c9184a');
  drawPerson(ctx, 356, 272, 0.85, '#0e7c86', '#8d5524', null);
  rect(ctx, 516, 196, 88, 8, '#7a4a21');
  drawJar(ctx, 534, 196, 22, 34, '#12b5a5', '#5a3418');
  drawJar(ctx, 562, 196, 24, 42, '#e86a17', '#5a3418');
  drawJar(ctx, 590, 196, 20, 30, '#c9184a', '#5a3418');
  ellipse(ctx, 548, 252, 24, 18, '#e8dcc0'); ellipse(ctx, 584, 258, 20, 15, '#d9c8a9');
  drawSign(ctx, 566, 246, 62, 'FLOUR', '#5a3418', '#ffe9a8');
  drawSign(ctx, 92, 222, 104, 'FIG TARTS', '#123c40', '#a7f3ea');
  for (let i = 0; i < 20; i++) circ(ctx, rng() * PANEL_W, rng() * 240, 1.6, 'rgba(255,225,170,.65)');
}

export function paintScene(ctx, level, flags) {
  if (level.scene === 'harbor') paintHarborScene(ctx, level, flags);
  else if (level.scene === 'bakery') paintBakeryScene(ctx, level, flags);
  else paintMarketScene(ctx, level, flags);
}
