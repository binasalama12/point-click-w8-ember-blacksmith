/* npc.js — Bram's memory. Flags record what the player has done, and the
   NPC's lines are chosen from those flags, so he answers differently
   after each deed instead of repeating one greeting. */

'use strict';

const ForgeNpc = {
  /* Fresh memory for a new game. */
  freshFlags: function () {
    return {
      metBram: false,
      tookEmber: false,
      forging: false,
      forgedKey: false,
      openedChest: false,
      askedChest: false,
      askedForge: false,
    };
  },

  /* What Bram says when talked to, given the memory. Also marks that
     the player has met him. */
  greet: function (flags) {
    flags.metBram = true;
    return ForgeDialogue.talkLine(flags);
  },

  /* A one-line memory summary, used by the self-test hook. */
  remembers: function (flags) {
    const done = [];
    if (flags.tookEmber) done.push('took the ember');
    if (flags.forgedKey) done.push('forged the key');
    if (flags.openedChest) done.push('opened the chest');
    if (done.length === 0) return 'Bram remembers nothing yet.';
    return 'Bram remembers: you ' + done.join(', then ') + '.';
  },

  /* The name tag drawn under Bram in the scene. */
  nameTag: 'BRAM THE BLACKSMITH',
};
