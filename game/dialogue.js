// dialogue.js — everything the keeper (and the narrator) ever says. The keeper remembers:
// his lines change after the player meets him, finds the key, opens the door, and hands
// him the letter. No line is ever repeated verbatim once the story has moved past it.

export const INTRO_LINE = 'The lamp has been dark three nights now. My key is gone, and my last letter is locked inside that tower.';

export function keeperLine(state) {
  if (state.lampLit) return 'Look at her shine, lad. My Anna would have loved this light.';
  if (state.hasLetter) return 'Is that… my letter? Anna\'s hand, after all these years. Read it to me — no. Give it here, quick.';
  if (state.doorOpen) return 'The door stands open! The letter should be tucked just inside the doorway — take it, careful now.';
  if (state.hasKey) return 'You found the key! It opens the tower door, lad. Go — the letter is in there.';
  if (state.met) return 'The key was on the table by my cottage, last I saw it. Brass, with two teeth. Have a look, would you?';
  return INTRO_LINE;
}

export function narratorLine(state, what) {
  switch (what) {
    case 'key-taken':
      return 'You pocket the brass key. It is warm from the evening sun.';
    case 'door-locked':
      return 'Locked. The keyhole is shaped like a small anchor — it needs the keeper\'s brass key.';
    case 'door-opened':
      return 'The key turns with a sigh. Inside the doorway, a sealed letter waits in the dark.';
    case 'letter-taken':
      return 'The letter is sealed with red wax, addressed in a careful hand: “For Maren, when the light goes out.”';
    case 'letter-given':
      return 'Maren reads by lantern-light, and the years fall off his shoulders. “She wrote me a way home,” he whispers.';
    case 'boat':
      return 'The old rowboat has not touched water in years. Its oars are crossed like folded arms.';
    case 'cottage':
      return 'The cottage window glows amber. Supper is long cold, but someone still keeps the lamp lit inside.';
    case 'talk-first':
      return 'The keeper does not look up. He is watching the dark tower the way you watch a sick friend.';
    default:
      return '';
  }
}
