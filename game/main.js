// main.js — boot and the one loop. The scene is painted every frame (sea, sky, lighthouse,
// cottage, keeper, boat), hotspots are checked under the mouse, and clicks run the puzzle
// chain in puzzles.js. Mouse and keyboard both play: click a hotspot, click an inventory
// item to hold it, [T] to talk, [1–4] to pick an inventory slot, [R] to start the evening over.
//
// ?shot=cover|puzzle|end (with &seed=N) stages that scene instead of playing, paints it
// twice, and sets window.__shotReady for a screenshot.

import { VIEW_W, VIEW_H, STRIP_Y, paintSky, paintSea, paintCliff, paintLighthouse, paintCottage, paintKeeper, paintBoat, paintKeyOnTable, paintLetterInDoorway } from './art.js';
import { freshState, talkToKeeper, takeKey, tryDoor, takeLetter, inspect } from './puzzles.js';
import { hotspotAt, drawHotspotMarkers } from './scene.js';
import { ITEM_DEFS, startingInventory, drawInventory, slotAt } from './inventory.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = freshState();
let items = startingInventory();
let selectedId = null;
let hoverHotspot = null;
let hoverSlot = -1;
let mouse = { x: 0, y: 0, inside: false };

// The keeper greets the player the moment the evening begins, so his first line is
// on screen before a single click — the cover shot catches it.
state.met = true;
state.bubble = { who: 'Maren', text: 'The lamp has been dark three nights now. My key is gone, and my last letter is locked inside that tower.' };

function setStatus(text) {
  status.textContent = text;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function actOnHotspot(h) {
  switch (h.id) {
    case 'keeper': {
      // Capture this first: talkToKeeper consumes the letter when it is handed over,
      // so checking state.hasLetter afterwards would always be false and the letter
      // would stay in the inventory forever.
      const hadLetter = state.hasLetter;
      talkToKeeper(state);
      if (hadLetter) items = items.filter((id) => id !== 'letter');
      if (state.lampLit) setStatus('The lamp is lit. The light is home again.');
      else setStatus(`Maren says: ${state.bubble.text}`);
      break;
    }
    case 'key':
      if (takeKey(state)) {
        items.push('key');
        selectedId = 'key';
        setStatus('Picked up the brass key.');
      }
      break;
    case 'door':
      tryDoor(state);
      setStatus(state.caption);
      break;
    case 'letter':
      if (takeLetter(state)) {
        items.push('letter');
        selectedId = 'letter';
        setStatus('Picked up the sealed letter.');
      }
      break;
    case 'boat':
      inspect(state, 'boat');
      setStatus(state.caption);
      break;
    case 'cottage':
      inspect(state, 'cottage');
      setStatus(state.caption);
      break;
    default:
      break;
  }
}

canvas.addEventListener('mousemove', (event) => {
  mouse = { ...toLogical(event), inside: true };
  hoverHotspot = hotspotAt(state, mouse.x, mouse.y);
  hoverSlot = slotAt(items, mouse.x, mouse.y);
  canvas.style.cursor = hoverHotspot || hoverSlot >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  hoverHotspot = null;
  hoverSlot = -1;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (event) => {
  const p = toLogical(event);
  const slot = slotAt(items, p.x, p.y);
  if (slot >= 0) {
    selectedId = items[slot] === selectedId ? null : items[slot];
    setStatus(selectedId ? `Holding the ${ITEM_DEFS[selectedId].name}.` : 'Put it away.');
    return;
  }
  const h = hotspotAt(state, p.x, p.y);
  if (h) actOnHotspot(h);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    Object.assign(state, freshState());
    items = startingInventory();
    selectedId = null;
    state.met = true;
    state.bubble = { who: 'Maren', text: 'The lamp has been dark three nights now. My key is gone, and my last letter is locked inside that tower.' };
    setStatus('A new evening begins on Gull Rock.');
  } else if (event.key === 't' || event.key === 'T') {
    // Same ordering as the click handler: remember the letter before talking.
    const hadLetter = state.hasLetter;
    talkToKeeper(state);
    if (hadLetter) items = items.filter((id) => id !== 'letter');
    setStatus(state.bubble ? `Maren says: ${state.bubble.text}` : state.caption);
  } else if (event.key >= '1' && event.key <= '4') {
    const i = Number(event.key) - 1;
    if (items[i]) {
      selectedId = items[i] === selectedId ? null : items[i];
      setStatus(selectedId ? `Holding the ${ITEM_DEFS[selectedId].name}.` : 'Put it away.');
    }
  } else if (event.key === 'Escape') {
    selectedId = null;
    state.bubble = null;
  }
});

function drawBubble(t) {
  if (!state.bubble) return;
  const text = state.bubble.text;
  const who = state.bubble.who;
  // Speech bubble above the keeper, tail pointing down at him.
  const bx = 600, by = 232, bw = 420, bh = 108;
  ctx.fillStyle = 'rgba(20, 16, 33, 0.92)';
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 40, by + bh);
  ctx.lineTo(bx + 26, by + bh + 22);
  ctx.lineTo(bx + 66, by + bh);
  ctx.closePath();
  ctx.fillStyle = 'rgba(20, 16, 33, 0.92)';
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(who === 'Maren' ? 'OLD MAREN, THE KEEPER' : who, bx + 16, by + 24);
  ctx.fillStyle = '#f4ecd2';
  ctx.font = '15px system-ui, sans-serif';
  wrapText(text, bx + 16, by + 46, bw - 32, 20);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawCaption() {
  ctx.fillStyle = 'rgba(20, 16, 33, 0.85)';
  ctx.fillRect(0, 624, 1280, 32);
  ctx.fillStyle = '#cfc8d8';
  ctx.font = 'italic 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.caption, 640, 640);
}

function drawWinBanner(t) {
  if (!state.won) return;
  const glow = 0.75 + 0.25 * Math.sin(t / 600);
  ctx.globalAlpha = glow;
  ctx.fillStyle = 'rgba(20, 16, 33, 0.9)';
  ctx.fillRect(340, 60, 600, 84);
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  ctx.strokeRect(340, 60, 600, 84);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LIGHT IS HOME AGAIN', 640, 92);
  ctx.fillStyle = '#f4ecd2';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Maren’s letter is delivered, the lamp burns — press R to begin a new evening.', 640, 122);
}

function draw(t) {
  paintSky(ctx, t);
  paintSea(ctx, t);
  paintCliff(ctx);
  paintLighthouse(ctx, state.lampLit, t);
  paintCottage(ctx, t);
  paintBoat(ctx);
  if (!state.hasKey) paintKeyOnTable(ctx, t);
  if (state.doorOpen && !state.hasLetter) paintLetterInDoorway(ctx, t);
  paintKeeper(ctx, t);
  drawHotspotMarkers(ctx, state, hoverHotspot ? hoverHotspot.id : null, t);
  drawBubble(t);
  drawCaption();
  drawInventory(ctx, items, selectedId, hoverSlot, t);
  drawWinBanner(t);
  // Hover label by the mouse, so the player always knows what a click will do.
  if (mouse.inside && hoverHotspot) {
    const label = hoverHotspot.label;
    ctx.font = '12px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 16;
    const lx = Math.min(Math.max(mouse.x + 14, 8), VIEW_W - w - 8);
    const ly = Math.max(mouse.y - 30, 8);
    ctx.fillStyle = 'rgba(20, 16, 33, 0.95)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + 8, ly + 11);
  }
}

// ---- screenshot staging: real game states, reached the way a player reaches them ----

function stageShot(name) {
  if (name === 'cover') {
    // Mid-story: the key is found and the letter is in hand; the keeper waits.
    state.met = true;
    state.hasKey = true;
    state.doorOpen = true;
    state.hasLetter = true;
    items = ['compass', 'note', 'key', 'letter'];
    selectedId = 'letter';
    state.bubble = { who: 'Maren', text: 'Is that… my letter? Anna’s hand, after all these years. Give it here, quick.' };
    state.caption = 'The letter is in your hand. The keeper is waiting by the cottage.';
  } else if (name === 'puzzle') {
    // Just after the key is taken: the tower door is the next step.
    state.met = true;
    state.hasKey = true;
    items = ['compass', 'note', 'key'];
    selectedId = 'key';
    state.bubble = null;
    state.caption = 'You pocket the brass key. It is warm from the evening sun.';
  } else if (name === 'end') {
    // The win: the lamp burns, the beam sweeps the sea. The letter has already been
    // handed over (hasLetter stays true so its hotspot does not come back).
    state.met = true;
    state.hasKey = true;
    state.doorOpen = true;
    state.hasLetter = true;
    state.lampLit = true;
    state.won = true;
    items = ['compass', 'note', 'key'];
    state.bubble = { who: 'Maren', text: 'Look at her shine, lad. My Anna would have loved this light.' };
    state.caption = 'Maren’s letter is delivered, the lamp burns — press R to begin a new evening.';
  }
}

function frame(t) {
  draw(t);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(shot);
  let painted = 0;
  (function paint() {
    draw(1200);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  })();
} else {
  setStatus('Dusk on Gull Rock. The lighthouse stands dark, and the old keeper waits.');
  requestAnimationFrame(frame);
}
