/* scenes.js — the forge as one scene: its three visible hotspots, the NPC
   talk zone, and the painted labels that make each hotspot readable. */

'use strict';

/* Hotspot rectangles in canvas pixels (1280 x 720 playfield). */
const ForgeScenes = {
  W: 1280,
  H: 720,

  hotspots: [
    {
      id: 'embers',
      name: 'Glowing Embers',
      rect: { x: 52, y: 300, w: 300, h: 224 },
      hint: 'Coals still breathing fire',
    },
    {
      id: 'anvil',
      name: 'The Anvil',
      rect: { x: 520, y: 330, w: 270, h: 200 },
      hint: 'Where iron becomes something',
    },
    {
      id: 'chest',
      name: 'Locked Chest',
      rect: { x: 990, y: 340, w: 220, h: 200 },
      hint: 'Iron-bound. It needs a key.',
    },
  ],

  /* Bram himself is clickable for talk, but he is a character, not a
     numbered hotspot — the three labelled zones above are the puzzle. */
  npcZone: { x: 800, y: 280, w: 130, h: 260 },

  hotspotAt: function (x, y) {
    for (const h of this.hotspots) {
      const r = h.rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
    }
    return null;
  },

  npcAt: function (x, y) {
    const z = this.npcZone;
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  },

  /* Draws the hotspot frames and their big labels. `hoverId` gets the
     bright highlight; `cover` forces the anvil highlighted for the shot. */
  paintHotspots: function (ctx, t, hoverId, flags) {
    for (const h of this.hotspots) {
      const r = h.rect;
      const active = h.id === hoverId;
      const solvedOut = h.id === 'chest' && flags.openedChest;
      /* frame */
      ctx.lineWidth = active ? 5 : 3;
      ctx.strokeStyle = active
        ? 'rgba(255,200,80,0.95)'
        : 'rgba(255,170,90,0.55)';
      ctx.setLineDash(active ? [] : [10, 7]);
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.setLineDash([]);
      if (active) {
        ctx.fillStyle = 'rgba(255,180,60,0.10)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
      /* label plate */
      const label = solvedOut ? 'Open Chest' : h.name;
      ctx.font = 'bold 26px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = r.x + (r.w - tw) / 2 - 12;
      const ly = r.y - 14;
      ctx.fillStyle = active ? 'rgba(60,20,5,0.92)' : 'rgba(20,10,6,0.85)';
      ctx.fillRect(lx, ly - 26, tw + 24, 36);
      ctx.strokeStyle = active ? '#ffd76e' : '#c9a227';
      ctx.lineWidth = 2;
      ctx.strokeRect(lx, ly - 26, tw + 24, 36);
      ctx.fillStyle = active ? '#ffe9a8' : '#f5d76e';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(label, lx + 12, ly + 2);
      /* hint line inside the bottom of the hotspot frame */
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillStyle = 'rgba(245,215,110,0.85)';
      ctx.fillText(h.hint, r.x + 4, r.y + r.h - 10);
      /* pulsing marker on the highlighted hotspot */
      if (active) {
        const p = 0.6 + 0.4 * Math.sin(t / 280);
        ctx.fillStyle = 'rgba(255,220,120,' + p.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, r.y - 34, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    /* small "talk" tag above Bram */
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillStyle = 'rgba(245,215,110,0.9)';
    ctx.textAlign = 'center';
    ctx.fillText('BRAM — click to talk', 865, 268);
    ctx.textAlign = 'left';
  },
};
