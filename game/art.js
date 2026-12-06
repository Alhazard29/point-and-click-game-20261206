// art.js — every pixel of the scene is painted here with canvas code: no image files,
// no network, no library. One dusk scene: a cliff, a striped lighthouse, a stone cottage,
// the old keeper with his lantern, and a beached rowboat. The lamp beam only sweeps
// once the keeper lights it (the win state).

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SEA_Y = 430;      // horizon line
export const GROUND_Y = 560;   // where feet and cottage base sit
export const STRIP_Y = 656;    // inventory strip starts here

// Deterministic star field so every run paints the same sky.
const STARS = [];
{
  let s = 1234567;
  const next = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < 90; i++) STARS.push({ x: next() * 1280, y: next() * 300, r: 0.5 + next() * 1.3, a: 0.35 + next() * 0.6 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SEA_Y);
  g.addColorStop(0, '#171c38');
  g.addColorStop(0.55, '#4a2c5a');
  g.addColorStop(0.85, '#a35a3c');
  g.addColorStop(1, '#d98a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SEA_Y + 2);
  for (const s of STARS) {
    const tw = 0.75 + 0.25 * Math.sin(t / 900 + s.x);
    ctx.globalAlpha = s.a * tw;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low moon with a soft halo, upper left — clear of the lighthouse and the win banner.
  const mg = ctx.createRadialGradient(250, 80, 8, 250, 80, 90);
  mg.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
  mg.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = mg;
  ctx.fillRect(140, 0, 220, 180);
  ctx.fillStyle = '#f7eec8';
  ctx.beginPath();
  ctx.arc(250, 80, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2d5a4';
  ctx.beginPath();
  ctx.arc(238, 72, 7, 0, Math.PI * 2);
  ctx.arc(262, 90, 5, 0, Math.PI * 2);
  ctx.arc(256, 64, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSea(ctx, t) {
  const g = ctx.createLinearGradient(0, SEA_Y, 0, STRIP_Y);
  g.addColorStop(0, '#c97e46');
  g.addColorStop(0.18, '#5a4a68');
  g.addColorStop(0.5, '#274b6d');
  g.addColorStop(1, '#16324e');
  ctx.fillStyle = g;
  ctx.fillRect(0, SEA_Y, VIEW_W, STRIP_Y - SEA_Y);
  // Moon road: a shimmering column of light on the water.
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ffd9a0';
  for (let i = 0; i < 7; i++) {
    const w = 60 + i * 22;
    const y = SEA_Y + 12 + i * 22;
    ctx.fillRect(220 - w / 2 + Math.sin(t / 700 + i) * 6, y, w, 5);
  }
  ctx.restore();
  // Slow wave arcs drifting left.
  ctx.strokeStyle = 'rgba(190, 220, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 470 + row * 42;
    ctx.beginPath();
    for (let x = 0; x <= 900; x += 20) {
      const yy = y + Math.sin(x / 90 + t / 1100 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

export function paintCliff(ctx) {
  // Rocky headland on the right, carrying the lighthouse.
  ctx.fillStyle = '#3a3345';
  ctx.beginPath();
  ctx.moveTo(840, STRIP_Y);
  ctx.lineTo(860, 470);
  ctx.lineTo(920, 440);
  ctx.lineTo(1010, 432);
  ctx.lineTo(1180, 436);
  ctx.lineTo(1280, 460);
  ctx.lineTo(1280, STRIP_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a4258';
  ctx.beginPath();
  ctx.moveTo(860, 470);
  ctx.lineTo(920, 440);
  ctx.lineTo(1010, 432);
  ctx.lineTo(1180, 436);
  ctx.lineTo(1280, 460);
  ctx.lineTo(1280, 486);
  ctx.lineTo(1150, 462);
  ctx.lineTo(1000, 458);
  ctx.lineTo(900, 470);
  ctx.lineTo(862, 500);
  ctx.closePath();
  ctx.fill();
  // Grass tufts on the cliff top.
  ctx.strokeStyle = '#5d6b4a';
  ctx.lineWidth = 2;
  for (const [x, y] of [[900, 446], [960, 440], [1150, 442], [1210, 448]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y - 12);
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 14);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y - 11);
    ctx.stroke();
  }
}

export function paintLighthouse(ctx, lampLit, t) {
  const x = 1030, w = 84;
  // Tower: alternating cream and brick-red bands, slightly tapered.
  const bands = ['#e8dfc9', '#b23a2e', '#e8dfc9', '#b23a2e', '#e8dfc9'];
  for (let i = 0; i < bands.length; i++) {
    const y0 = 432 - (i + 1) * 46;
    const taper = i * 2;
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(x + taper, y0 + 46);
    ctx.lineTo(x + w - taper, y0 + 46);
    ctx.lineTo(x + w - taper - 2, y0);
    ctx.lineTo(x + taper + 2, y0);
    ctx.closePath();
    ctx.fill();
  }
  // Gallery railing + lamp room.
  ctx.fillStyle = '#22202c';
  ctx.fillRect(x - 4, 196, w + 8, 8);
  ctx.fillStyle = lampLit ? '#ffd27a' : '#3a3f52';
  ctx.fillRect(x + 12, 158, w - 24, 38);
  ctx.fillStyle = '#22202c';
  ctx.fillRect(x + 8, 154, w - 16, 6);
  ctx.fillRect(x + 10, 152, 4, 40);
  ctx.fillRect(x + w / 2 - 2, 152, 4, 40);
  ctx.fillRect(x + w - 14, 152, 4, 40);
  // Dome cap.
  ctx.fillStyle = '#8c2f26';
  ctx.beginPath();
  ctx.moveTo(x + 6, 154);
  ctx.lineTo(x + w / 2, 128);
  ctx.lineTo(x + w - 6, 154);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(x + w / 2, 126, 4, 0, Math.PI * 2);
  ctx.fill();
  // Lamp glow + sweeping beam once lit.
  if (lampLit) {
    const glow = ctx.createRadialGradient(x + w / 2, 177, 4, x + w / 2, 177, 90);
    glow.addColorStop(0, 'rgba(255, 210, 122, 0.85)');
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, 90, w + 120, 180);
    const ang = Math.sin(t / 2400) * 0.5 - 0.35;
    ctx.save();
    ctx.translate(x + w / 2, 177);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -640, 0);
    beam.addColorStop(0, 'rgba(255, 220, 140, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-640, -70);
    ctx.lineTo(-640, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Door at the tower base.
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, x + 24, 372, 36, 60, 14);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(x + 52, 404, 3, 0, Math.PI * 2);
  ctx.fill();
  // Small round window.
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(x + w / 2, 300, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22202c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + w / 2, 300, 9, 0, Math.PI * 2);
  ctx.stroke();
}

export function paintCottage(ctx, t) {
  // Stone cottage, left of centre, one warm window glowing.
  ctx.fillStyle = '#6b5a48';
  ctx.fillRect(180, 452, 250, 108);
  ctx.fillStyle = '#7d6c58';
  ctx.fillRect(180, 452, 250, 10);
  // Roof.
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.moveTo(164, 456);
  ctx.lineTo(305, 372);
  ctx.lineTo(446, 456);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4030';
  ctx.beginPath();
  ctx.moveTo(305, 372);
  ctx.lineTo(446, 456);
  ctx.lineTo(430, 456);
  ctx.lineTo(305, 388);
  ctx.closePath();
  ctx.fill();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#54453a';
  ctx.fillRect(380, 372, 26, 52);
  ctx.fillStyle = 'rgba(220, 215, 205, 0.5)';
  for (let i = 0; i < 3; i++) {
    const p = ((t / 2600) + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(393 + Math.sin(p * 9) * 8, 366 - p * 46, 5 + p * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm window, cross frame.
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(206, 480, 52, 44);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(230, 480, 4, 44);
  ctx.fillRect(206, 500, 52, 4);
  const winGlow = ctx.createRadialGradient(232, 502, 4, 232, 502, 70);
  winGlow.addColorStop(0, 'rgba(255, 210, 122, 0.35)');
  winGlow.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = winGlow;
  ctx.fillRect(162, 432, 140, 140);
  // Cottage door.
  ctx.fillStyle = '#3a2a1c';
  roundRect(ctx, 330, 476, 46, 84, 12);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(366, 520, 3, 0, Math.PI * 2);
  ctx.fill();
  // Small table outside with the brass key on it.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(452, 516, 84, 8);
  ctx.fillRect(460, 524, 6, 36);
  ctx.fillRect(522, 524, 6, 36);
}

export function paintKeeper(ctx, t) {
  // Old Maren: a readable silhouette — wide-brim hat, grey beard, long coat, lantern in hand.
  const x = 545, feet = 560;
  const sway = Math.sin(t / 1400) * 1.5;
  // Lantern glow first (behind the figure).
  const glow = ctx.createRadialGradient(x + 46, feet - 58, 4, x + 46, feet - 58, 46);
  glow.addColorStop(0, 'rgba(255, 205, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 10, feet - 110, 120, 110);
  // Coat.
  ctx.fillStyle = '#241f33';
  ctx.beginPath();
  ctx.moveTo(x - 16 + sway, feet - 118);
  ctx.lineTo(x + 16 + sway, feet - 118);
  ctx.lineTo(x + 24, feet);
  ctx.lineTo(x - 24, feet);
  ctx.closePath();
  ctx.fill();
  // Shoulders + head.
  ctx.fillStyle = '#241f33';
  ctx.beginPath();
  ctx.arc(x + sway, feet - 128, 13, 0, Math.PI * 2);
  ctx.fill();
  // Grey beard.
  ctx.fillStyle = '#cfc8b8';
  ctx.beginPath();
  ctx.moveTo(x - 9 + sway, feet - 124);
  ctx.lineTo(x + 9 + sway, feet - 124);
  ctx.lineTo(x + 3 + sway, feet - 106);
  ctx.lineTo(x - 3 + sway, feet - 106);
  ctx.closePath();
  ctx.fill();
  // Wide-brim hat.
  ctx.fillStyle = '#171221';
  ctx.beginPath();
  ctx.ellipse(x + sway, feet - 138, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 11 + sway, feet - 156, 22, 18);
  // Arm to the lantern.
  ctx.strokeStyle = '#241f33';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 12 + sway, feet - 112);
  ctx.lineTo(x + 40, feet - 66);
  ctx.stroke();
  // The lantern itself.
  ctx.fillStyle = '#1c1a24';
  ctx.fillRect(x + 36, feet - 74, 18, 24);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(x + 39, feet - 70, 12, 16);
  ctx.fillStyle = '#1c1a24';
  ctx.fillRect(x + 34, feet - 77, 22, 4);
  ctx.fillRect(x + 38, feet - 50, 14, 3);
}

export function paintBoat(ctx) {
  // Beached rowboat, bottom left, with a coiled rope. It sits above the caption
  // bar (y 624) so the whole boat — and its hotspot label — stays visible.
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath();
  ctx.moveTo(64, 580);
  ctx.lineTo(216, 580);
  ctx.lineTo(196, 612);
  ctx.lineTo(86, 612);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4a30';
  ctx.fillRect(70, 580, 140, 6);
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(90, 584);
  ctx.lineTo(90, 608);
  ctx.moveTo(140, 584);
  ctx.lineTo(140, 610);
  ctx.moveTo(190, 584);
  ctx.lineTo(190, 608);
  ctx.stroke();
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(232, 604, 10, 0, Math.PI * 2);
  ctx.arc(232, 604, 5, 0, Math.PI * 2);
  ctx.stroke();
}

export function paintKeyOnTable(ctx, t) {
  // The brass key, glinting on the cottage table.
  const bob = Math.sin(t / 500) * 1.5;
  const x = 486, y = 506 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#d8a93c';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d1e';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a93c';
  ctx.fillRect(6, -2.5, 22, 5);
  ctx.fillRect(22, -2.5, 4, 9);
  ctx.fillRect(28, -2.5, 4, 7);
  ctx.restore();
  const glint = ctx.createRadialGradient(x, y, 1, x, y, 26);
  glint.addColorStop(0, 'rgba(255, 220, 120, 0.5)');
  glint.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = glint;
  ctx.fillRect(x - 26, y - 26, 52, 52);
}

export function paintLetterInDoorway(ctx, t) {
  // The sealed letter, tucked in the lighthouse doorway once the door opens.
  const bob = Math.sin(t / 500) * 1.5;
  const x = 1064, y = 402 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.12);
  ctx.fillStyle = '#efe6c8';
  ctx.fillRect(-13, -9, 26, 18);
  ctx.strokeStyle = '#b23a2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-13, -9);
  ctx.lineTo(0, 1);
  ctx.lineTo(13, -9);
  ctx.moveTo(-13, 9);
  ctx.lineTo(0, -1);
  ctx.lineTo(13, 9);
  ctx.stroke();
  ctx.fillStyle = '#b23a2e';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const glint = ctx.createRadialGradient(x, y, 1, x, y, 26);
  glint.addColorStop(0, 'rgba(255, 220, 120, 0.45)');
  glint.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = glint;
  ctx.fillRect(x - 26, y - 26, 52, 52);
}
