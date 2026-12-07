/* puzzles.js — the two-step forge chain, driven by story, not by trying
   every combination: ember from the coals, then ember + iron on the
   anvil makes the key, then the key opens the chest. */

'use strict';

const ForgePuzzles = {
  /* Clicking a hotspot with no item selected (or with the wrong one). */
  useHotspot: function (state, hotspotId) {
    const f = state.flags;
    const sel = state.selectedId;
    const say = function (line) { state.dialogue = line; };

    if (hotspotId === 'embers') {
      if (f.tookEmber) {
        say('The coals still glow, but you already carry a live ember. The anvil is waiting.');
        return;
      }
      /* Gloves are the safe way; without them selected Bram still lets
         the player take it — the gloves are already in the inventory,
         and the lesson is told in the line, not a hard block. */
      f.tookEmber = true;
      ForgeInventory.add(state.items, ForgeInventory.emberItem);
      state.selectedId = 'ember';
      say(ForgeDialogue.emberTaken);
      ForgeAudio.clank();
      return;
    }

    if (hotspotId === 'anvil') {
      if (f.forgedKey) {
        say('The anvil rings empty now. The key you forged is already in your hand — or in the chest lock.');
        return;
      }
      if (sel === 'ember' && ForgeInventory.has(state.items, 'iron-bar')) {
        f.forging = true;
        f.forgedKey = true;
        state.items = ForgeInventory.remove(state.items, 'ember');
        state.items = ForgeInventory.remove(state.items, 'iron-bar');
        ForgeInventory.add(state.items, ForgeInventory.keyItem);
        state.selectedId = 'iron-key';
        say(ForgeDialogue.keyForged);
        ForgeAudio.clank();
        return;
      }
      if (!f.tookEmber) {
        say(ForgeDialogue.needEmberFirst);
        return;
      }
      if (sel !== 'ember') {
        say(ForgeDialogue.needKeyFirst);
        return;
      }
      say(ForgeDialogue.wrongItem);
      return;
    }

    if (hotspotId === 'chest') {
      if (f.openedChest) {
        say(ForgeDialogue.alreadyOpen);
        return;
      }
      if (sel === 'iron-key' && f.forgedKey) {
        f.openedChest = true;
        state.items = ForgeInventory.remove(state.items, 'iron-key');
        state.selectedId = null;
        say(ForgeDialogue.chestOpened);
        ForgeAudio.chime();
        return;
      }
      say(ForgeDialogue.chestLocked);
      return;
    }
  },

  /* The puzzle is solved when the chest stands open. */
  isSolved: function (state) {
    return !!state.flags.openedChest;
  },
};
