/* sprites.js — the two characters, drawn as bold canvas silhouettes so
   each reads at a glance: the young apprentice (player) and Bram the
   blacksmith (NPC). No image files, everything is shapes. */

'use strict';

const ForgeSprites = {
  /* The player: small apprentice in a soot-brown tunic and leather apron,
     standing left of the anvil, facing the forge. */
  drawApprentice: function (ctx, x, y, t) {
    const bob = Math.sin(t / 600) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    /* legs */
    ctx.fillStyle = '#241a12';
    ctx.fillRect(-16, -58, 13, 58);
    ctx.fillRect(3, -58, 13, 58);
    /* boots */
    ctx.fillStyle = '#120c08';
    ctx.fillRect(-19, -6, 19, 7);
    ctx.fillRect(0, -6, 19, 7);
    /* tunic */
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(-24, -58); ctx.lineTo(24, -58); ctx.lineTo(18, -118); ctx.lineTo(-18, -118);
    ctx.closePath(); ctx.fill();
    /* apron */
    ctx.fillStyle = '#2e2015';
    ctx.beginPath();
    ctx.moveTo(-14, -58); ctx.lineTo(14, -58); ctx.lineTo(11, -112); ctx.lineTo(-11, -112);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-11, -96, 22, 3);
    /* arms: one raised toward the forge */
    ctx.fillStyle = '#5a3a22';
    ctx.save();
    ctx.translate(18, -110); ctx.rotate(-0.7);
    ctx.fillRect(-5, 0, 10, 44);
    ctx.restore();
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(40, -140, 7, 0, Math.PI * 2); ctx.fill();
    /* head + hair */
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(0, -136, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a0e';
    ctx.beginPath(); ctx.arc(0, -141, 17, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-17, -142, 34, 6);
    /* headband */
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-17, -146, 34, 6);
    ctx.restore();
  },

  /* Bram the blacksmith: broad, bearded, grey-streaked, hammer in hand,
     standing by the quench barrel. He is the memory of the forge. */
  drawBlacksmith: function (ctx, x, y, t, flags) {
    const bob = Math.sin(t / 700 + 2) * 1;
    ctx.save();
    ctx.translate(x, y + bob);
    /* legs */
    ctx.fillStyle = '#1d130c';
    ctx.fillRect(-24, -78, 19, 78);
    ctx.fillRect(5, -78, 19, 78);
    ctx.fillStyle = '#0f0906';
    ctx.fillRect(-27, -8, 24, 9);
    ctx.fillRect(3, -8, 24, 9);
    /* broad torso + apron */
    ctx.fillStyle = '#4a2c17';
    ctx.beginPath();
    ctx.moveTo(-36, -78); ctx.lineTo(36, -78); ctx.lineTo(28, -168); ctx.lineTo(-28, -168);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241610';
    ctx.beginPath();
    ctx.moveTo(-24, -78); ctx.lineTo(24, -78); ctx.lineTo(19, -160); ctx.lineTo(-19, -160);
    ctx.closePath(); ctx.fill();
    /* belt */
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-24, -104, 48, 5);
    /* left arm down */
    ctx.fillStyle = '#4a2c17';
    ctx.fillRect(-44, -164, 13, 66);
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(-37, -94, 8, 0, Math.PI * 2); ctx.fill();
    /* right arm holding the hammer up */
    ctx.save();
    ctx.translate(36, -160); ctx.rotate(-0.5);
    ctx.fillStyle = '#4a2c17';
    ctx.fillRect(-6, 0, 13, 58);
    ctx.restore();
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(58, -188, 8, 0, Math.PI * 2); ctx.fill();
    /* hammer */
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(58, -188); ctx.lineTo(82, -216); ctx.stroke();
    ctx.fillStyle = '#3c3c40';
    ctx.fillRect(70, -228, 30, 16);
    /* head + grey beard */
    ctx.fillStyle = '#c98d5f';
    ctx.beginPath(); ctx.arc(0, -190, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.moveTo(-22, -188); ctx.quadraticCurveTo(-20, -158, 0, -156);
    ctx.quadraticCurveTo(20, -158, 22, -188); ctx.lineTo(12, -186); ctx.lineTo(0, -172);
    ctx.lineTo(-12, -186); ctx.closePath(); ctx.fill();
    /* hair + moustache */
    ctx.fillStyle = '#6e6e6e';
    ctx.beginPath(); ctx.arc(0, -196, 22, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-22, -198, 44, 7);
    /* eyes */
    ctx.fillStyle = '#14100c';
    ctx.fillRect(-11, -194, 5, 4);
    ctx.fillRect(6, -194, 5, 4);
    /* proud smile when the chest is open */
    if (flags.openedChest) {
      ctx.strokeStyle = '#14100c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -178, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.restore();
  }
};
