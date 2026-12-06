// puzzles.js — the one small story chain, and the keeper's memory of it.
//
//   meet the keeper → find the brass key on the cottage table → unlock the tower door
//   → take the sealed letter from the doorway → give the letter to the keeper
//   → he lights the lamp. That is the win. Nothing combines at random: every step
//   follows from what the keeper told you.
//
// State flags (all booleans, all remembered for the rest of the evening):
//   met        the player has spoken to the keeper at least once
//   hasKey     the brass key is in the inventory
//   doorOpen   the tower door has been unlocked
//   hasLetter  the sealed letter is in the inventory
//   lampLit    the lamp burns again — the win state

import { keeperLine, narratorLine } from './dialogue.js';

export function freshState() {
  return {
    met: false,
    hasKey: false,
    doorOpen: false,
    hasLetter: false,
    lampLit: false,
    won: false,
    // What the dialogue bubble shows right now: { who: 'Maren' | 'You', text }.
    bubble: null,
    // A quiet narrator line under the scene, for object descriptions.
    caption: 'Dusk on Gull Rock. The lighthouse stands dark, and the old keeper waits.',
  };
}

function say(state, who, text) {
  state.bubble = { who, text };
}

function narrate(state, text) {
  state.caption = text;
  state.bubble = null;
}

/** The keeper's spoken line, after the player talks to him (or hands him the letter). */
export function talkToKeeper(state) {
  if (state.lampLit) {
    say(state, 'Maren', keeperLine(state));
    return;
  }
  if (state.hasLetter) {
    // The ending: the letter is handed over, the keeper remembers, the lamp is lit.
    // Set the caption directly instead of narrate(): narrate() clears the bubble,
    // and this line — the emotional payoff — must stay on screen with the win banner.
    say(state, 'Maren', 'Anna… she wrote me a way home. Hold my lantern, lad — the light goes back on tonight.');
    state.caption = narratorLine(state, 'letter-given');
    state.hasLetter = false;
    state.lampLit = true;
    state.won = true;
    return;
  }
  if (!state.met) {
    state.met = true;
    narrate(state, narratorLine(state, 'talk-first'));
  }
  say(state, 'Maren', keeperLine(state));
}

/** Take the brass key from the cottage table. Only possible once, while it is still there. */
export function takeKey(state) {
  if (state.hasKey) return false;
  state.hasKey = true;
  narrate(state, narratorLine(state, 'key-taken'));
  return true;
}

/** Try the tower door. Needs the key; opens the way to the letter. */
export function tryDoor(state) {
  if (state.doorOpen) {
    narrate(state, state.hasLetter
      ? 'The tower door stands open. The lamp room waits above.'
      : 'The doorway is open — the sealed letter is tucked just inside.');
    return;
  }
  if (!state.hasKey) {
    narrate(state, narratorLine(state, 'door-locked'));
    return;
  }
  state.doorOpen = true;
  narrate(state, narratorLine(state, 'door-opened'));
}

/** Take the sealed letter from the open doorway. */
export function takeLetter(state) {
  if (!state.doorOpen || state.hasLetter) return false;
  state.hasLetter = true;
  narrate(state, narratorLine(state, 'letter-taken'));
  return true;
}

/** Flavor: the beached rowboat and the cottage window. */
export function inspect(state, what) {
  if (what === 'boat') narrate(state, narratorLine(state, 'boat'));
  else if (what === 'cottage') narrate(state, narratorLine(state, 'cottage'));
}
