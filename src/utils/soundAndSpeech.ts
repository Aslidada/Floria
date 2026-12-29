/**
 * Calm, zero-dependency Web Audio API pentatonic chimes & Web Speech API narrator.
 * Both remain silent unless explicitly enabled by the user.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay resume rejection until next gesture
    });
  }
  return sharedAudioCtx;
}

// Gentle C-major pentatonic frequencies across 7 taxonomic depths (Life -> Species)
const STAGE_PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

function playSoftTone(freqHz: number, durationSec: number, gainPeak: number, delaySec = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startAt = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + durationSec + 0.02);
  } catch {
    // Gracefully ignore audio errors in restricted sandboxes
  }
}

/**
 * Plays a gentle ascending chime as the explorer dot arrives at each taxonomic stage.
 */
export function playStageChime(depth: number): void {
  const idx = Math.max(0, Math.min(STAGE_PENTATONIC_HZ.length - 1, depth));
  const freq = STAGE_PENTATONIC_HZ[idx];
  playSoftTone(freq, 0.38, 0.055);
  // Add a delicate warm octave shimmer
  playSoftTone(freq * 2, 0.28, 0.018, 0.03);
}

/**
 * Plays a warm two-note harmonic bloom when a Build card locks into its matching family branch.
 */
export function playBranchSuccessChime(): void {
  playSoftTone(392.0, 0.35, 0.055, 0);
  playSoftTone(523.25, 0.45, 0.06, 0.09);
  playSoftTone(659.25, 0.55, 0.045, 0.18);
}

/**
 * Plays a very soft wooden single pulse when a branch doesn't match yet (never a harsh buzzer).
 */
export function playGentleNudgeChime(): void {
  playSoftTone(246.94, 0.22, 0.035, 0);
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech cancellation errors
  }
}

export function speakText(text: string): void {
  if (!isSpeechSupported()) return;
  const cleaned = text.trim();
  if (!cleaned) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = 0.96;
    utterance.pitch = 1.02;
    utterance.volume = 0.95;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors in restricted environments
  }
}
