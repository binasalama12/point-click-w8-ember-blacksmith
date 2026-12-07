/* audio.js — tiny synthesized sounds, no audio files: a hammer clank
   and a soft chime, made with WebAudio on first use. Silent if the
   browser blocks audio; the game never depends on it. */

'use strict';

const ForgeAudio = {
  _ctx: null,

  _ensure: function () {
    if (this._ctx) return this._ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this._ctx = new AC();
    } catch (e) {
      this._ctx = null;
    }
    return this._ctx;
  },

  _tone: function (freq, dur, type, gain) {
    const ctx = this._ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {
      /* audio is decoration; never break the game for it */
    }
  },

  /* Hammer strike on the anvil: two quick metallic pings. */
  clank: function () {
    this._tone(1180, 0.12, 'square', 0.05);
    const self = this;
    setTimeout(function () { self._tone(740, 0.18, 'triangle', 0.06); }, 70);
  },

  /* The chest opening: a rising little chime. */
  chime: function () {
    const self = this;
    [523, 659, 784].forEach(function (f, i) {
      setTimeout(function () { self._tone(f, 0.3, 'sine', 0.07); }, i * 110);
    });
  },

  /* Soft click for UI taps. */
  click: function () {
    this._tone(880, 0.05, 'sine', 0.03);
  },
};
