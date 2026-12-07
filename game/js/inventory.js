/* inventory.js — the strip at the bottom of the screen: what the player
   carries, which slot is selected, and how items are added or spent. */

'use strict';

const ForgeInventory = {
  /* The two starting objects, visible on the cover. */
  startItems: [
    { id: 'iron-bar', name: 'Iron Bar', icon: 'bar' },
    { id: 'gloves', name: 'Leather Gloves', icon: 'gloves' },
  ],

  /* Extra items the puzzle grants. */
  emberItem: { id: 'ember', name: 'Glowing Ember', icon: 'ember' },
  keyItem: { id: 'iron-key', name: 'Iron Key', icon: 'key' },

  /* Slot boxes, laid out left to right in the inventory strip. */
  slotRect: function (i) {
    return { x: 24 + i * 160, y: 648, w: 148, h: 60 };
  },

  has: function (items, id) {
    return items.some(function (it) { return it.id === id; });
  },

  add: function (items, item) {
    if (!this.has(items, item.id)) items.push(item);
    return items;
  },

  remove: function (items, id) {
    return items.filter(function (it) { return it.id !== id; });
  },

  /* Draws one item's little icon inside its slot. */
  paintIcon: function (ctx, icon, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    if (icon === 'bar') {
      ctx.fillStyle = '#9aa0ab';
      ctx.fillRect(-26, -6, 52, 12);
      ctx.fillStyle = '#c8ccd4';
      ctx.fillRect(-26, -6, 52, 4);
    } else if (icon === 'gloves') {
      ctx.fillStyle = '#8a5a2e';
      ctx.beginPath(); ctx.arc(-8, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6e4520';
      ctx.fillRect(-19, 4, 38, 8);
    } else if (icon === 'ember') {
      ctx.fillStyle = '#ff5a14';
      ctx.beginPath(); ctx.arc(0, 2, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd76e';
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'key') {
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(-24, -4, 34, 8);
      ctx.beginPath(); ctx.arc(14, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(20, -2, 8, 4); ctx.fillRect(20, 4, 8, 4);
    }
    ctx.restore();
  },

  /* The whole strip: label, slots, names, selected highlight. */
  paintStrip: function (ctx, items, selectedId) {
    ctx.fillStyle = '#160d08';
    ctx.fillRect(0, 640, 1280, 80);
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(0, 640, 1280, 4);
    /* Label sits to the right of the slots, clear of them. */
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillStyle = '#f5d76e';
    ctx.fillText('INVENTORY', 700, 672);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = '#b09a6a';
    ctx.fillText('click an item, then click a hotspot  (keys 1–4 select)', 700, 694);
    for (let i = 0; i < items.length; i++) {
      const r = this.slotRect(i);
      const sel = items[i].id === selectedId;
      ctx.fillStyle = sel ? '#4a2c12' : '#241610';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.lineWidth = sel ? 4 : 2;
      ctx.strokeStyle = sel ? '#ffd76e' : '#8a6a3a';
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      this.paintIcon(ctx, items[i].icon, r.x + 26, r.y + 30);
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillStyle = sel ? '#ffe9a8' : '#e8d8a8';
      ctx.fillText(items[i].name, r.x + 52, r.y + 26);
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#b09a6a';
      ctx.fillText('[' + (i + 1) + ']', r.x + 56, r.y + 46);
    }
    /* hint on the right */
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = '#b09a6a';
    ctx.fillText('Esc closes a dialogue', 1080, 682);
  },
};
