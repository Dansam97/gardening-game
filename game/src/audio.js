// Sunnyrow Acres — tiny synthesised sounds via WebAudio. No audio files, no network.
// Every call is guarded: silence is fine, a crash is not.
let audioContext = null;

function context() {
  if (audioContext) return audioContext;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

/** Play one short tone: frequency in Hz, seconds long, triangle wave. */
export function blip(frequency, seconds = 0.12, type = 'triangle') {
  try {
    const ctx = context();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish; never let it break the game.
  }
}

export const soundPlant = () => blip(330, 0.1);
export const soundWater = () => { blip(520, 0.08); setTimeout(() => blip(660, 0.1), 70); };
export const soundHarvest = () => { blip(523, 0.09); setTimeout(() => blip(784, 0.12), 80); };
export const soundCoin = () => { blip(880, 0.08); setTimeout(() => blip(1175, 0.14), 70); };
export const soundError = () => blip(160, 0.15, 'sawtooth');
export const soundDay = () => { blip(392, 0.1); setTimeout(() => blip(523, 0.12), 90); };
