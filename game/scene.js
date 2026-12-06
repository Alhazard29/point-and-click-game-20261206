// scene.js — the clickable places in the one scene. Each hotspot is a rectangle with a
// name shown under it, so it is obvious it can be clicked; hovering one lights it gold,
// changes the cursor, and shows its label by the mouse. The letter hotspot only exists
// once the tower door stands open. Order matters in hotspotAt (first match wins): the
// letter sits inside the door's rectangle, so the letter is listed before the door,
// otherwise the letter could never be clicked.

export const HOTSPOTS = [
  {
    id: 'keeper',
    label: 'Old Maren, the keeper',
    hint: 'Talk to the keeper',
    rect: { x: 505, y: 400, w: 90, h: 160 },
    marker: { x: 550, y: 392 },
  },
  {
    id: 'key',
    label: 'Brass key on the table',
    hint: 'Take the brass key',
    rect: { x: 448, y: 492, w: 96, h: 40 },
    marker: { x: 496, y: 488 },
    visible: (state) => !state.hasKey,
  },
  {
    id: 'letter',
    label: 'Sealed letter in the doorway',
    hint: 'Take the sealed letter',
    rect: { x: 1044, y: 384, w: 60, h: 48 },
    marker: { x: 1092, y: 402 },
    visible: (state) => state.doorOpen && !state.hasLetter,
  },
  {
    id: 'door',
    label: 'The lighthouse door',
    hint: 'The lighthouse door',
    rect: { x: 1046, y: 366, w: 56, h: 66 },
    marker: { x: 1074, y: 360 },
  },
  {
    id: 'boat',
    label: 'The old rowboat',
    hint: 'Look at the rowboat',
    rect: { x: 56, y: 568, w: 180, h: 52 },
    marker: { x: 146, y: 564 },
  },
  {
    id: 'cottage',
    label: 'The keeper’s cottage',
    hint: 'Look at the cottage',
    rect: { x: 180, y: 452, w: 250, h: 108 },
    marker: { x: 305, y: 448 },
  },
];

export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => (h.visible ? h.visible(state) : true));
}

export function hotspotAt(state, x, y) {
  for (const h of visibleHotspots(state)) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

/** Gold pulse rings + labels over every hotspot, so the scene reads as clickable. */
export function drawHotspotMarkers(ctx, state, hoverId, t) {
  const pulse = 0.55 + 0.45 * Math.sin(t / 450);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (const h of visibleHotspots(state)) {
    const hovered = h.id === hoverId;
    const alpha = hovered ? 1 : 0.35 + 0.3 * pulse;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(h.marker.x, h.marker.y, hovered ? 13 : 9 + 2 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(h.marker.x, h.marker.y, 3, 0, Math.PI * 2);
    ctx.fill();
    // The hotspot's name, always visible, so nothing is a hidden pixel hunt.
    ctx.globalAlpha = hovered ? 1 : 0.75;
    ctx.font = 'bold 12px system-ui, sans-serif';
    const label = h.hint;
    const w = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(20, 16, 33, 0.85)';
    ctx.beginPath();
    ctx.roundRect(h.marker.x - w / 2, h.marker.y + 16, w, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(label, h.marker.x, h.marker.y + 30);
    ctx.globalAlpha = 1;
  }
}
