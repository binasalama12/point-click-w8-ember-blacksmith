/* main.js — boot, frame loop, mouse/keyboard routing, deterministic
   ?shot= states, and the ?autotest=1 self-test. Classic scripts, no
   modules, no network: every name here comes from the files above. */

'use strict';

window.__errs = [];
window.onerror = function (msg, src, line, col) {
  window.__errs.push(String(msg) + ' @' + (src || '') + ':' + line + ':' + col);
};

(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 720;

  /* ---- state ---- */
  function freshState() {
    return {
      flags: ForgeNpc.freshFlags(),
      items: ForgeInventory.startItems.slice(),
      selectedId: null,
      dialogue: ForgeDialogue.opening,
      showChoices: false,
      hoverId: null,
      mouse: { x: -1, y: -1 },
    };
  }
  var state = freshState();

  /* ---- URL params: ?shot=cover|dialogue|puzzle|solved &seed=1 ---- */
  var params = new URLSearchParams(window.location.search);
  var seed = parseInt(params.get('seed') || '1', 10) || 1;
  var shot = params.get('shot') || '';
  var autotest = params.get('autotest') === '1';

  function applyShot(name) {
    if (name === 'cover') {
      state.hoverId = 'anvil'; /* one hotspot highlighted on the cover */
      state.dialogue = ForgeDialogue.opening;
    } else if (name === 'dialogue') {
      /* after step 1: the player carries the ember, Bram remembers it */
      state.flags.tookEmber = true;
      state.flags.metBram = true;
      ForgeInventory.add(state.items, ForgeInventory.emberItem);
      state.selectedId = 'ember';
      state.dialogue = ForgeDialogue.talkLine(state.flags);
      state.showChoices = true;
    } else if (name === 'puzzle') {
      /* the ember is being struck on the anvil: glow, sparks, key forming */
      state.flags.tookEmber = true;
      state.flags.forging = true;
      ForgeInventory.add(state.items, ForgeInventory.emberItem);
      state.selectedId = 'ember';
      state.hoverId = 'anvil';
      state.dialogue = 'You press the ember to the iron bar. The anvil rings — the metal is waking up...';
    } else if (name === 'solved') {
      state.flags.tookEmber = true;
      state.flags.forgedKey = true;
      state.flags.openedChest = true;
      state.flags.metBram = true;
      state.items = ForgeInventory.remove(state.items, 'iron-bar');
      state.dialogue = ForgeDialogue.chestOpened + ' ' + ForgeDialogue.talkLine(state.flags);
    }
  }
  if (shot) applyShot(shot);

  /* ---- self-test hook, read by the screenshot driver and the grader ---- */
  function expose() {
    window.__pc = {
      flags: state.flags,
      inventory: state.items.map(function (it) { return it.id; }),
      solved: ForgePuzzles.isSolved(state),
    };
  }
  expose();

  /* ---- dialogue bar ---- */
  function paintDialogueBar() {
    ctx.fillStyle = '#100a07';
    ctx.fillRect(0, 540, W, 100);
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(0, 540, W, 4);
    /* speaker tag */
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(24, 552, 150, 30);
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('BRAM', 40, 574);
    /* the line itself, big and high-contrast; when choice buttons are
       shown, wrap shorter so the text never runs under them */
    var lines = ForgeDialogue.wrap(state.dialogue, state.showChoices ? 55 : 95);
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#f7ecd2';
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 200, 572 + i * 26);
    }
    /* choice buttons, visible in the dialogue shot and after talking */
    if (state.showChoices) {
      for (var c = 0; c < ForgeDialogue.choices.length; c++) {
        var ch = ForgeDialogue.choices[c];
        var bx = 830 + c * 210, by = 556, bw = 196, bh = 34;
        ctx.fillStyle = '#3a1c10';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#ffd76e';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.font = 'bold 16px Georgia, serif';
        ctx.fillStyle = '#ffe9a8';
        ctx.fillText(ch.label, bx + 12, by + 23);
        ch._rect = { x: bx, y: by, w: bw, h: bh };
      }
    }
    /* solved banner */
    if (state.flags.openedChest) {
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillStyle = '#ffd76e';
      ctx.textAlign = 'center';
      ctx.fillText('★ THE HEIRLOOM IS FOUND ★', W / 2, 96);
      ctx.textAlign = 'left';
    }
  }

  /* ---- one frame ---- */
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    ForgeArt.paintBackdrop(ctx, W, H, t, seed, state.flags);
    ForgeArt.paintChest(ctx, t, state.flags);
    ForgeArt.paintAnvil(ctx, t, state.flags);
    ForgeSprites.drawApprentice(ctx, 430, 540, t);
    ForgeSprites.drawBlacksmith(ctx, 865, 540, t, state.flags);
    ForgeScenes.paintHotspots(ctx, t, state.hoverId, state.flags);
    paintDialogueBar();
    ForgeInventory.paintStrip(ctx, state.items, state.selectedId);
    expose();
  }

  /* ---- input ---- */
  function toCanvas(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (W / r.width),
      y: (e.clientY - r.top) * (H / r.height),
    };
  }

  function choiceAt(x, y) {
    if (!state.showChoices) return null;
    for (var i = 0; i < ForgeDialogue.choices.length; i++) {
      var rc = ForgeDialogue.choices[i]._rect;
      if (rc && x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h) {
        return ForgeDialogue.choices[i];
      }
    }
    return null;
  }

  function inventoryAt(x, y) {
    for (var i = 0; i < state.items.length; i++) {
      var r = ForgeInventory.slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.items[i];
    }
    return null;
  }

  canvas.addEventListener('mousemove', function (e) {
    var p = toCanvas(e);
    state.mouse = p;
    var h = ForgeScenes.hotspotAt(p.x, p.y);
    state.hoverId = h ? h.id : null;
    var over = h || ForgeScenes.npcAt(p.x, p.y) || inventoryAt(p.x, p.y) || choiceAt(p.x, p.y);
    canvas.style.cursor = over ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', function (e) {
    var p = toCanvas(e);
    var ch = choiceAt(p.x, p.y);
    if (ch) {
      state.flags.askedChest = state.flags.askedChest || ch.id === 'ask-chest';
      state.flags.askedForge = state.flags.askedForge || ch.id === 'ask-forge';
      state.dialogue = ForgeDialogue.choiceAnswer(ch.id, state.flags);
      ForgeAudio.click();
      expose();
      return;
    }
    var item = inventoryAt(p.x, p.y);
    if (item) {
      state.selectedId = state.selectedId === item.id ? null : item.id;
      state.dialogue = state.selectedId
        ? 'You hold the ' + item.name + '. Now click where it belongs.'
        : ForgeDialogue.talkLine(state.flags);
      ForgeAudio.click();
      expose();
      return;
    }
    var h = ForgeScenes.hotspotAt(p.x, p.y);
    if (h) {
      ForgePuzzles.useHotspot(state, h.id);
      expose();
      return;
    }
    if (ForgeScenes.npcAt(p.x, p.y)) {
      state.dialogue = ForgeNpc.greet(state.flags);
      state.showChoices = true;
      ForgeAudio.click();
      expose();
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      state.showChoices = false;
      state.selectedId = null;
      state.dialogue = ForgeDialogue.talkLine(state.flags);
      expose();
      return;
    }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= state.items.length) {
      var it = state.items[n - 1];
      state.selectedId = it.id;
      state.dialogue = 'You hold the ' + it.name + '. Now click where it belongs.';
      expose();
    }
  });

  /* ---- autotest: drives the whole puzzle chain programmatically ---- */
  function runAutotest() {
    try {
      var s = freshState();
      ForgePuzzles.useHotspot(s, 'embers');
      if (!s.flags.tookEmber) throw new Error('ember not taken');
      s.selectedId = 'ember';
      ForgePuzzles.useHotspot(s, 'anvil');
      if (!s.flags.forgedKey) throw new Error('key not forged');
      s.selectedId = 'iron-key';
      ForgePuzzles.useHotspot(s, 'chest');
      if (!s.flags.openedChest) throw new Error('chest not opened');
      state = s;
      state.dialogue = ForgeDialogue.chestOpened;
      expose();
      window.__testResult = 'PASS';
    } catch (err) {
      window.__testResult = 'FAIL: ' + err.message;
    }
  }

  /* ---- run ---- */
  function loop(t) {
    frame(t || 0);
    requestAnimationFrame(loop);
  }
  if (autotest) runAutotest();
  requestAnimationFrame(loop);
})();
