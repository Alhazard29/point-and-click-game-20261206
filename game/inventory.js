// inventory.js — the strip along the bottom of the screen. The player starts the evening
// carrying two keepsakes (a compass and a torn note from the keeper); the brass key and the
// sealed letter join them as the puzzle chain is solved. Items are drawn with code, clicked
// to select, and their names appear when hovered.

import { STRIP_Y } from './art.js';

export const SLOT_W = 120;
export const SLOT_H = 44;

export const ITEM_DEFS = {
  compass: {
    name: 'Old Compass',
    desc: 'It still points north, though the needle trembles near the tower.',
    draw(ctx, x, y) {
      ctx.fillStyle = '#c9a24a';
      ctx.beginPath();
      ctx.arc(x + 16, y + 22, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4ecd2';
      ctx.beginPath();
      ctx.arc(x + 16, y + 22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b23a2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 22);
      ctx.lineTo(x + 21, y + 14);
      ctx.moveTo(x + 16, y + 22);
      ctx.lineTo(x + 11, y + 30);
      ctx.stroke();
    },
  },
  note: {
    name: 'Torn Note',
    desc: '“If you find my key, the lamp room holds my last letter. — M.”',
    draw(ctx, x, y) {
      ctx.fillStyle = '#efe6c8';
      ctx.beginPath();
      ctx.moveTo(x + 5, y + 8);
      ctx.lineTo(x + 27, y + 8);
      ctx.lineTo(x + 27, y + 36);
      ctx.lineTo(x + 16, y + 30);
      ctx.lineTo(x + 5, y + 36);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7a6a4a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 15);
      ctx.lineTo(x + 23, y + 15);
      ctx.moveTo(x + 9, y + 21);
      ctx.lineTo(x + 23, y + 21);
      ctx.moveTo(x + 9, y + 27);
      ctx.lineTo(x + 18, y + 27);
      ctx.stroke();
    },
  },
  key: {
    name: 'Brass Key',
    desc: 'Two teeth, one anchor-shaped bow. It opens the lighthouse door.',
    draw(ctx, x, y) {
      ctx.save();
      ctx.translate(x + 16, y + 22);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#d8a93c';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6d1e';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8a93c';
      ctx.fillRect(5, -2, 18, 4);
      ctx.fillRect(18, -2, 3, 7);
      ctx.fillRect(23, -2, 3, 5);
      ctx.restore();
    },
  },
  letter: {
    name: 'Sealed Letter',
    desc: '“For Maren, when the light goes out.” Sealed with red wax.',
    draw(ctx, x, y) {
      ctx.fillStyle = '#efe6c8';
      ctx.fillRect(x + 4, y + 11, 24, 17);
      ctx.strokeStyle = '#b23a2e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 11);
      ctx.lineTo(x + 16, y + 19);
      ctx.lineTo(x + 28, y + 11);
      ctx.moveTo(x + 4, y + 28);
      ctx.lineTo(x + 16, y + 20);
      ctx.lineTo(x + 28, y + 28);
      ctx.stroke();
      ctx.fillStyle = '#b23a2e';
      ctx.beginPath();
      ctx.arc(x + 16, y + 19, 3.5, 0, Math.PI * 2);
      ctx.fill();
    },
  },
};

/** The inventory the player starts with: two keepsakes, both visible from the first frame. */
export function startingInventory() {
  return ['compass', 'note'];
}

export function drawInventory(ctx, items, selectedId, hoverSlot, t) {
  ctx.fillStyle = '#171221';
  ctx.fillRect(0, STRIP_Y, 1280, 720 - STRIP_Y);
  ctx.fillStyle = '#3a3345';
  ctx.fillRect(0, STRIP_Y, 1280, 2);
  ctx.fillStyle = '#8a8198';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY — click an item, then click where it belongs  ·  [1–4] select · [T] talk · [R] restart', 16, STRIP_Y + 12);
  items.forEach((id, i) => {
    const def = ITEM_DEFS[id];
    const x = 16 + i * (SLOT_W + 10);
    const y = STRIP_Y + 18;
    const selected = selectedId === id;
    const hovered = hoverSlot === i;
    ctx.fillStyle = selected ? '#4a3a1e' : hovered ? '#2a2438' : '#221d30';
    ctx.strokeStyle = selected ? '#d8a93c' : hovered ? '#8a8198' : '#3a3345';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, SLOT_W, SLOT_H, 6);
    ctx.fill();
    ctx.stroke();
    def.draw(ctx, x + 2, y);
    ctx.fillStyle = selected ? '#ffd27a' : '#d8d2e0';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(def.name, x + 36, y + 16);
    ctx.fillStyle = '#8a8198';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(selected ? 'selected' : 'click to hold', x + 36, y + 32);
  });
}

/** Which inventory slot (if any) sits under a logical point, or -1. */
export function slotAt(items, x, y) {
  if (y < STRIP_Y + 18 || y > STRIP_Y + 18 + SLOT_H) return -1;
  for (let i = 0; i < items.length; i++) {
    const sx = 16 + i * (SLOT_W + 10);
    if (x >= sx && x <= sx + SLOT_W) return i;
  }
  return -1;
}
