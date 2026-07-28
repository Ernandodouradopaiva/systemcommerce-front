export type PosSoundKind = 'success' | 'error' | 'duplicate' | 'warn';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) {
    return null;
  }
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

/** Beeps curtos via Web Audio — sem biblioteca externa. */
export function playPosSound(kind: PosSoundKind, enabled: boolean, volume = 0.35): void {
  if (!enabled) {
    return;
  }
  const ctx = getContext();
  if (!ctx) {
    return;
  }
  void ctx.resume().catch(() => undefined);

  const vol = Math.min(1, Math.max(0, volume));
  const now = ctx.currentTime;

  const beep = (freq: number, start: number, duration: number, gain = vol) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  switch (kind) {
    case 'success':
      beep(880, now, 0.07);
      beep(1175, now + 0.08, 0.08);
      break;
    case 'error':
      beep(220, now, 0.18, vol * 0.9);
      break;
    case 'duplicate':
      beep(660, now, 0.05, vol * 0.6);
      beep(660, now + 0.1, 0.05, vol * 0.6);
      break;
    case 'warn':
      beep(440, now, 0.12, vol * 0.7);
      break;
    default:
      break;
  }
}
