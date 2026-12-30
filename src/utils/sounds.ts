/** Lightweight Web Audio synth sounds – no external assets needed */

let audioCtx: AudioContext | null = null;
const FEEDBACK_SETTING_KEY = "beatline-result-feedback";

export function isResultFeedbackEnabled(): boolean {
  try {
    return localStorage.getItem(FEEDBACK_SETTING_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setResultFeedbackEnabled(enabled: boolean) {
  try {
    localStorage.setItem(FEEDBACK_SETTING_KEY, enabled ? "on" : "off");
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function tone(
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.12
) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function vibrate(pattern: number | number[]) {
  try {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    // Vibration is optional and unsupported on some devices.
  }
}

/** Bright ascending chime for a correct placement */
export function playSuccessSound() {
  if (!isResultFeedbackEnabled()) return;
  try {
    const ctx = getCtx();
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      tone(f, t + i * 0.08, 0.28, "triangle", 0.14);
      tone(f * 2, t + i * 0.08, 0.18, "sine", 0.04);
    });
    tone(1318.5, t + 0.35, 0.45, "sine", 0.06);
  } catch {
    // Ignore autoplay restrictions.
  }
  vibrate([45, 35, 70]);
}

/** Soft negative thud for wrong answer */
export function playWrongSound() {
  if (!isResultFeedbackEnabled()) return;
  try {
    const ctx = getCtx();
    const t = ctx.currentTime;
    tone(180, t, 0.25, "sawtooth", 0.08);
    tone(120, t + 0.08, 0.35, "triangle", 0.1);
    tone(90, t + 0.18, 0.4, "sine", 0.08);
  } catch {
    // Ignore autoplay restrictions.
  }
  vibrate([180, 80, 180]);
}

/** Short click for UI */
export function playClickSound() {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime;
    tone(880, t, 0.05, "square", 0.04);
  } catch {
    // Ignore autoplay restrictions.
  }
}

/** Fanfare for banking / winning */
export function playBankSound() {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime;
    const notes = [392, 493.88, 587.33, 784];
    notes.forEach((f, i) => {
      tone(f, t + i * 0.1, 0.35, "triangle", 0.12);
    });
  } catch {
    // Ignore autoplay restrictions.
  }
}

export function playWinSound() {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    melody.forEach((f, i) => {
      tone(f, t + i * 0.12, 0.4, "triangle", 0.13);
      tone(f / 2, t + i * 0.12, 0.35, "sine", 0.05);
    });
  } catch {
    // Ignore autoplay restrictions.
  }
}
// Separate from the end-of-turn chimes. Use a short noise envelope so
// the key, scale and stylus sounds don't mask a song playing in Spotify.
export function vinylSoundEnabled() {
  try { return localStorage.getItem("beatline.vinyl.sound") !== "off"; }
  catch { return true; }
}

let vinylSound = vinylSoundEnabled();
export function setVinylSound(value: boolean) {
  vinylSound = value;
  try { localStorage.setItem("beatline.vinyl.sound", value ? "on" : "off"); }
  catch { /* The in-memory setting still applies. */ }
}

export function playMechanicalSound(kind: "key" | "stylus" | "tick") {
  if (!vinylSound || (kind === "stylus" && !audioCtx)) return;
  try {
    const ctx = getCtx();
    const tick = kind === "tick", drop = kind === "stylus";
    const length = drop ? 0.33 : tick ? 0.021 : 0.065;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate;
      const envelope = drop
        ? 0.18 * Math.exp(-t * 95) + 0.029 * Math.exp(-t * 8) * (Math.random() > 0.996 ? 6 : 1)
        : tick ? 0.08 * Math.exp(-t * 170)
        : 0.26 * Math.exp(-t * 124) + (t > 0.026 ? 0.13 * Math.exp(-(t - 0.026) * 110) : 0);
      samples[i] = (2 * Math.random() - 1) * envelope;
    }
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = tick ? 3100 : drop ? 2000 : 1300;
    source.connect(filter).connect(ctx.destination);
    source.start();
  } catch { /* Optional on browsers without Web Audio. */ }
}
