// Lazily-created Web Audio context for simple detector beeps / dig / win
// tones. Browsers require it to start from a user gesture, so call
// `unlockAudio()` from a click/tap handler (the start screen's Play button).
let ctx: AudioContext | null = null;

export function unlockAudio(): void {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    void ctx.resume();
  } catch {
    // No Web Audio support — the game still works via vibration/visuals.
  }
}

export function playTone(freqHz: number, durationS = 0.08, delayS = 0, volume = 0.16): void {
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = ctx.currentTime + delayS;
    osc.frequency.value = freqHz;
    osc.type = 'triangle';
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + durationS);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + durationS);
  } catch {
    // Ignore — audio is a nice-to-have, never a hard dependency.
  }
}
