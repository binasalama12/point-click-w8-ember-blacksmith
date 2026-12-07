/* art.js — paints the forge scene procedurally on the canvas.
   Palette: charcoal stone, ember red/orange, brass. No images, no network.
   Every random-looking speck comes from a seeded generator so a shot
   with &seed=1 always paints the same wall. */

'use strict';

/* Small seeded generator (mulberry32). Same seed -> same speckles. */
function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Ember glow that breathes slowly with time, but stays the same shape. */
function glowPulse(t) {
  return 0.82 + 0.18 * Math.sin(t / 450);
}

const ForgeArt = {
  /* Full backdrop: stone wall, arched furnace mouth, floor, beams,
     hanging tools, quench barrel, coal heap. Drawn once per frame. */
  paintBackdrop: function (ctx, W, H, t, seed, flags) {
    const rng = makeRng(seed * 7919 + 13);

    /* --- wall: dark charcoal gradient, warm near the furnace --- */
    const wall = ctx.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, '#241612');
    wall.addColorStop(0.55, '#2e1a13');
    wall.addColorStop(1, '#1c100c');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, 560);

    /* stone courses */
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    for (let y = 46; y < 540; y += 62) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let row = 0; row < 9; row++) {
      const off = (row % 2) * 90;
      for (let x = off; x < W; x += 180) {
        ctx.beginPath(); ctx.moveTo(x, row * 62 + 16); ctx.lineTo(x, row * 62 + 62); ctx.stroke();
      }
    }
    /* wall speckles */
    for (let i = 0; i < 260; i++) {
      const x = rng() * W, y = rng() * 540;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,120,40,0.05)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(x, y, 2 + rng() * 3, 2 + rng() * 3);
    }

    /* --- roof beams --- */
    ctx.fillStyle = '#160d09';
    ctx.fillRect(0, 0, W, 26);
    ctx.fillStyle = '#3a2417';
    ctx.fillRect(0, 26, W, 10);
    for (const bx of [180, 640, 1100]) {
      ctx.fillStyle = '#2c1a10';
      ctx.fillRect(bx, 0, 34, 120);
      ctx.fillStyle = 'rgba(255,140,50,0.10)';
      ctx.fillRect(bx, 0, 6, 120);
    }

    /* --- furnace: big stone arch on the left, mouth full of fire --- */
    const pulse = glowPulse(t);
    ctx.fillStyle = '#120a07';
    ctx.beginPath();
    ctx.moveTo(30, 540); ctx.lineTo(30, 260);
    ctx.quadraticCurveTo(30, 130, 200, 130);
    ctx.quadraticCurveTo(370, 130, 370, 260);
    ctx.lineTo(370, 540); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 6; ctx.stroke();
    /* fire mouth */
    const fire = ctx.createRadialGradient(200, 420, 10, 200, 420, 150);
    fire.addColorStop(0, 'rgba(255,236,160,' + (0.95 * pulse) + ')');
    fire.addColorStop(0.4, 'rgba(255,140,30,' + (0.9 * pulse) + ')');
    fire.addColorStop(0.8, 'rgba(200,50,10,' + (0.75 * pulse) + ')');
    fire.addColorStop(1, 'rgba(120,20,5,0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.moveTo(80, 520); ctx.lineTo(80, 330);
    ctx.quadraticCurveTo(200, 230, 320, 330);
    ctx.lineTo(320, 520); ctx.closePath(); ctx.fill();
    /* flame tongues */
    for (let i = 0; i < 7; i++) {
      const fx = 110 + i * 30 + Math.sin(t / 300 + i * 1.7) * 6;
      const fh = 90 + 46 * Math.abs(Math.sin(t / 260 + i));
      ctx.fillStyle = i % 2 ? 'rgba(255,190,60,0.85)' : 'rgba(255,90,20,0.8)';
      ctx.beginPath();
      ctx.moveTo(fx - 14, 520); ctx.quadraticCurveTo(fx, 520 - fh, fx + 14, 520);
      ctx.closePath(); ctx.fill();
    }
    /* furnace glow spilling on the floor */
    const spill = ctx.createRadialGradient(200, 540, 10, 200, 540, 260);
    spill.addColorStop(0, 'rgba(255,110,25,' + (0.34 * pulse) + ')');
    spill.addColorStop(1, 'rgba(255,110,25,0)');
    ctx.fillStyle = spill;
    ctx.fillRect(0, 470, 560, 90);

    /* --- coal heap at the furnace foot (hotspot: embers) --- */
    for (let i = 0; i < 26; i++) {
      const cx = 70 + rng() * 240, cy = 500 + rng() * 34;
      const r = 9 + rng() * 12;
      ctx.fillStyle = rng() > 0.35 ? '#0d0a09' : '#241a15';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      if (rng() > 0.55) {
        ctx.fillStyle = 'rgba(255,' + Math.floor(90 + rng() * 90) + ',20,0.9)';
        ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.32, 0, Math.PI * 2); ctx.fill();
      }
    }

    /* --- quench barrel, right of the anvil --- */
    ctx.fillStyle = '#1f130c';
    ctx.fillRect(880, 400, 74, 140);
    ctx.fillStyle = '#2c1d12';
    ctx.beginPath(); ctx.ellipse(917, 402, 37, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e2a33';
    ctx.beginPath(); ctx.ellipse(917, 402, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(880, 440); ctx.lineTo(954, 440); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(880, 500); ctx.lineTo(954, 500); ctx.stroke();

    /* --- hanging tools on the back wall --- */
    const tools = [[420, 'hammer'], [470, 'tongs'], [1010, 'hammer'], [1060, 'tongs']];
    for (const [tx, kind] of tools) {
      ctx.strokeStyle = '#0f0906'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tx, 60); ctx.lineTo(tx, 120); ctx.stroke();
      ctx.fillStyle = '#7a5a34';
      if (kind === 'hammer') {
        ctx.fillRect(tx - 4, 120, 8, 52);
        ctx.fillStyle = '#3c3c40'; ctx.fillRect(tx - 22, 112, 44, 18);
      } else {
        ctx.fillRect(tx - 3, 120, 6, 56);
        ctx.fillStyle = '#8a8f96';
        ctx.beginPath(); ctx.moveTo(tx - 3, 176); ctx.lineTo(tx + 12, 200); ctx.lineTo(tx + 3, 176); ctx.closePath(); ctx.fill();
      }
    }

    /* --- window slit with night sky, far right --- */
    ctx.fillStyle = '#0a0d1c';
    ctx.fillRect(1140, 90, 110, 170);
    ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 6; ctx.strokeRect(1140, 90, 110, 170);
    ctx.fillStyle = '#e8ecff';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(1152 + rng() * 86, 100 + rng() * 140, 2, 2);
    }
    ctx.fillStyle = '#f5d76e';
    ctx.beginPath(); ctx.arc(1222, 116, 12, 0, Math.PI * 2); ctx.fill();

    /* --- floor: dark planks with ember light --- */
    const floor = ctx.createLinearGradient(0, 540, 0, 560);
    floor.addColorStop(0, '#241610');
    floor.addColorStop(1, '#170e0a');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 540, W, 20);

    /* --- rising sparks, seeded positions, drifting with time --- */
    const srng = makeRng(seed * 31 + 7);
    for (let i = 0; i < 34; i++) {
      const sx = 60 + srng() * 320;
      const rise = ((t / 22 + srng() * 400) % 400);
      const sy = 500 - rise * 0.9;
      const a = Math.max(0, 0.9 - rise / 420);
      ctx.fillStyle = 'rgba(255,' + Math.floor(140 + srng() * 80) + ',30,' + a.toFixed(2) + ')';
      ctx.fillRect(sx + Math.sin(t / 500 + i) * 8, sy, 3, 3);
    }

    /* --- solved: golden light bursting from the open chest --- */
    if (flags.openedChest) {
      const gold = ctx.createRadialGradient(1090, 430, 8, 1090, 430, 260);
      gold.addColorStop(0, 'rgba(255,215,110,0.85)');
      gold.addColorStop(0.5, 'rgba(255,170,40,0.35)');
      gold.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = gold;
      ctx.fillRect(830, 180, 450, 380);
    }
  },

  /* The anvil: iron block on a stump, centre stage. Glows while forging. */
  paintAnvil: function (ctx, t, flags) {
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(600, 470, 110, 70);
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(592, 462, 126, 12);
    ctx.fillStyle = '#1c1c20';
    ctx.beginPath();
    ctx.moveTo(545, 420); ctx.lineTo(765, 420); ctx.lineTo(745, 462); ctx.lineTo(565, 462);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e2e33';
    ctx.fillRect(545, 408, 220, 16);
    ctx.fillStyle = '#43434a';
    ctx.fillRect(545, 408, 220, 5);
    if (flags.forging || flags.forgedKey) {
      const g = ctx.createRadialGradient(655, 410, 4, 655, 410, 90);
      g.addColorStop(0, 'rgba(255,180,60,0.9)');
      g.addColorStop(1, 'rgba(255,120,20,0)');
      ctx.fillStyle = g;
      ctx.fillRect(565, 320, 180, 110);
    }
    /* iron bar resting on the anvil until it is forged into the key */
    if (!flags.forgedKey && !flags.openedChest) {
      ctx.fillStyle = '#9aa0ab';
      ctx.fillRect(600, 396, 110, 10);
      ctx.fillStyle = '#c8ccd4';
      ctx.fillRect(600, 396, 110, 3);
    }
    if (flags.forgedKey && !flags.openedChest) {
      /* the fresh-forged key, still hot on the anvil */
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(630, 396, 60, 8);
      ctx.fillStyle = '#ffd76e';
      ctx.beginPath(); ctx.arc(690, 400, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8b64c';
      ctx.fillRect(694, 394, 8, 4); ctx.fillRect(694, 402, 8, 4);
    }
  },

  /* The iron chest, far right. Closed and padlocked; open and glowing when solved. */
  paintChest: function (ctx, t, flags) {
    const x = 1000, y = 430, w = 190, h = 110;
    ctx.fillStyle = '#101014';
    ctx.fillRect(x - 8, y + h - 6, w + 16, 10);
    if (!flags.openedChest) {
      ctx.fillStyle = '#2b2b31';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#3a3a42';
      ctx.fillRect(x, y, w, 14);
      ctx.strokeStyle = '#17171b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y + 36); ctx.lineTo(x + w, y + 36); ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x + w / 2 - 14, y + 22, 28, 34);
      ctx.beginPath(); ctx.arc(x + w / 2, y + 22, 12, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#1a1a1e';
      ctx.beginPath(); ctx.arc(x + w / 2, y + 40, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      /* open lid, swung back */
      ctx.fillStyle = '#3a3a42';
      ctx.beginPath();
      ctx.moveTo(x, y + 30); ctx.lineTo(x + 14, y - 52); ctx.lineTo(x + w - 14, y - 52); ctx.lineTo(x + w, y + 30);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#241f16';
      ctx.fillRect(x, y + 30, w, h - 30);
      /* gold inside */
      const gold = ctx.createRadialGradient(x + w / 2, y + 30, 4, x + w / 2, y + 30, 120);
      gold.addColorStop(0, 'rgba(255,230,140,0.95)');
      gold.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + 28, 84, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd76e';
      for (let i = 0; i < 9; i++) {
        const gx = x + 24 + i * 16;
        ctx.beginPath(); ctx.arc(gx, y + 22 + (i % 3) * 5, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff2b0';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ THE HEIRLOOM ★', x + w / 2, y - 66);
    }
  }
};
