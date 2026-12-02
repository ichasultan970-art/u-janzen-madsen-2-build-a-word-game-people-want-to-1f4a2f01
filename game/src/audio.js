// Procedural Web Audio woodwork & brass chime synthesizer for DOVETAIL (100% offline).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0, endFreq = null) {
    const ac = ensureContext();
    if (!ac) return;
    try {
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio scheduling errors in restricted contexts.
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (!muted) playTone(520, 0.08, 'sine', 0.06);
      return muted;
    },
    click() {
      playTone(320, 0.055, 'triangle', 0.05, 0, 210);
    },
    key(step = 1) {
      playTone(260 + Math.min(8, step) * 28, 0.045, 'triangle', 0.05, 0, 170);
    },
    seam(len = 2) {
      playTone(392, 0.08, 'sine', 0.06);
      if (len >= 2) playTone(494, 0.09, 'sine', 0.06, 0.05);
    },
    lock(overlap = 1) {
      const chord = overlap >= 3 ? [330, 415, 494, 659] : overlap === 2 ? [294, 370, 440] : [262, 330];
      for (let i = 0; i < chord.length; i += 1) {
        playTone(chord[i], 0.16, 'triangle', 0.065, i * 0.045);
      }
    },
    stamp() {
      playTone(587, 0.11, 'sine', 0.075, 0);
      playTone(880, 0.18, 'sine', 0.08, 0.07);
    },
    clasp() {
      const fanfare = [392, 494, 587, 784, 988];
      for (let i = 0; i < fanfare.length; i += 1) {
        playTone(fanfare[i], 0.24, 'triangle', 0.08, i * 0.065);
      }
    },
    error() {
      playTone(170, 0.09, 'sawtooth', 0.05, 0, 120);
      playTone(138, 0.11, 'sawtooth', 0.045, 0.07, 105);
    },
  };
}
