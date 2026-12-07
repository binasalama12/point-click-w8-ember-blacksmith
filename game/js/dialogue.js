/* dialogue.js — every line the game speaks, plus the choice buttons
   shown in the dialogue shot. Lines are picked from the state flags so
   Bram remembers what the player already did. */

'use strict';

const ForgeDialogue = {
  /* The opening line, shown on the cover. */
  opening: 'Bram wipes his hands on his apron. "The forge is hot, the chest is locked — and I lost the key years ago."',

  /* Lines Bram says when talked to, chosen by memory flags. */
  talkLine: function (flags) {
    if (flags.openedChest) {
      return '"There it is — my grandfather\'s heirloom, safe after all. You did what I never could, apprentice."';
    }
    if (flags.forgedKey) {
      return '"That key glows like it remembers the fire. The chest is yours to open now — go on."';
    }
    if (flags.tookEmber) {
      return '"You already carry a live ember — careful, it bites. Lay it on the anvil with the iron bar."';
    }
    return '"First lesson, apprentice: take a live ember from the coals. Gloves on. Then we forge."';
  },

  /* One-off lines after each puzzle action. */
  emberTaken: 'You scoop a live ember with your gloved hand. It hums against the leather — hot, alive, ready.',
  wrongHands: 'Bare hands? No. The coals would eat your fingers. Wear the gloves — then take an ember.',
  keyForged: 'CLANG! The ember kisses the iron bar on the anvil — sparks fly, and a fresh iron key cools in your hand.',
  chestLocked: 'The padlock rattles. Locked tight. It wants a key — a forged one, not wishes.',
  chestOpened: 'The key turns. The lid swings open and gold light floods the forge — the heirloom is home.',
  needEmberFirst: 'The iron bar sits cold on the anvil. It needs a live ember first — take one from the coals.',
  needKeyFirst: 'Nothing to forge with yet. Take an ember from the coals, then strike it with the iron bar.',
  wrongItem: 'That does not belong here. The forge only answers ember and iron.',
  alreadyOpen: 'The chest stands open, gold spilling out. The forge remembers this day.',

  /* Dialogue choices, shown under the line in the dialogue shot. */
  choices: [
    { id: 'ask-chest', label: 'Ask about the chest' },
    { id: 'ask-forge', label: 'Ask about the forge' },
  ],

  choiceAnswer: function (id, flags) {
    if (id === 'ask-chest') {
      if (flags.openedChest) return '"The heirloom stays with the forge now. Guard it like I guarded the fire."';
      return '"My grandfather locked his heirloom in that chest and swallowed the key story. Forge a new one."';
    }
    return '"A forge is just a hungry mouth. Feed it coal, feed it iron — and it feeds you back."';
  },

  /* Wraps a long line to fit the dialogue bar (max ~86 chars a line). */
  wrap: function (text, maxChars) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) {
        lines.push(cur.trim());
        cur = w;
      } else {
        cur = cur + ' ' + w;
      }
    }
    if (cur.trim()) lines.push(cur.trim());
    return lines.slice(0, 3);
  },
};
