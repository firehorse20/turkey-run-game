// Synthesised sound, no audio files: every effect is a few oscillators through one gain node,
// so the game ships no media and loads nothing over the network. The context is created on the
// first user gesture; every call before that is a silent no-op.
export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx !== null) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, when, slideTo) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    /** The turkey's gobble: three fast descending clucks. */
    gobble() {
      tone(520, 0.09, 'square', 0, 380);
      tone(480, 0.09, 'square', 0.1, 340);
      tone(560, 0.12, 'square', 0.2, 300);
    },
    jump() {
      tone(300, 0.14, 'sine', 0, 620);
    },
    corn() {
      tone(880, 0.08, 'sine', 0);
      tone(1320, 0.1, 'sine', 0.07);
    },
    feather() {
      tone(660, 0.1, 'triangle', 0, 990);
      tone(990, 0.12, 'triangle', 0.09, 1320);
    },
    /** Two-tone alarm when the farmer spots the turkey. */
    spotted() {
      tone(740, 0.12, 'square', 0);
      tone(560, 0.16, 'square', 0.13);
    },
    hit() {
      tone(160, 0.22, 'sawtooth', 0, 70);
    },
    stageClear() {
      tone(523, 0.12, 'triangle', 0);
      tone(659, 0.12, 'triangle', 0.11);
      tone(784, 0.2, 'triangle', 0.22);
    },
    caught() {
      tone(392, 0.2, 'sawtooth', 0, 370);
      tone(311, 0.2, 'sawtooth', 0.2, 294);
      tone(233, 0.4, 'sawtooth', 0.4, 180);
    },
    escaped() {
      tone(523, 0.14, 'triangle', 0);
      tone(659, 0.14, 'triangle', 0.13);
      tone(784, 0.14, 'triangle', 0.26);
      tone(1047, 0.3, 'triangle', 0.39);
    },
  };
}
