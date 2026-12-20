/**
 * Music-box sounds synthesised with the Web Audio API – no audio files, so the
 * app stays small and works offline.
 */

/** C-major pentatonic: any sequence of these notes sounds pleasant. */
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];
const NOTE = { C5: 523.25, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5 } as const;

/** Partials of a music-box tine: [frequency ratio, relative loudness]. */
const PARTIALS: readonly [number, number][] = [
  [1, 1],
  [2.76, 0.22],
  [5.4, 0.07],
];

let context: AudioContext | null = null;
let output: AudioNode | null = null;

/** Lazily creates the audio graph: master volume → soft echo → speakers. */
function audio(): { ctx: AudioContext; out: AudioNode } | null {
  try {
    if (!context) {
      context = new AudioContext();
      const master = context.createGain();
      master.gain.value = 0.55;

      // A short, filtered echo gives the tones a little room.
      const delay = context.createDelay();
      delay.delayTime.value = 0.16;
      const feedback = context.createGain();
      feedback.gain.value = 0.22;
      const tone = context.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 2600;

      master.connect(context.destination);
      master.connect(delay);
      delay.connect(tone).connect(feedback).connect(delay);
      tone.connect(context.destination);
      output = master;
    }
    // Mobile browsers start audio suspended until a user gesture.
    if (context.state === 'suspended') void context.resume();
    return { ctx: context, out: output! };
  } catch {
    return null; // No Web Audio – stay silent.
  }
}

function bell(freq: number, delay = 0, volume = 0.2, length = 1.1): void {
  const a = audio();
  if (!a) return;
  const start = a.ctx.currentTime + delay;
  for (const [ratio, loudness] of PARTIALS) {
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio;
    // Higher partials fade faster, like a real tine.
    const decay = length / Math.sqrt(ratio);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume * loudness, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    osc.connect(gain).connect(a.out);
    osc.start(start);
    osc.stop(start + decay + 0.05);
  }
}

/** A task was checked: each step climbs one note higher. */
export function playCheck(step: number): void {
  const index = Math.min(Math.max(step - 1, 0), PENTATONIC.length - 1);
  bell(PENTATONIC[index]!);
  bell(PENTATONIC[Math.min(index + 2, PENTATONIC.length - 1)]! * 2, 0.07, 0.05, 0.4);
}

/** A task was unchecked: a soft step down. */
export function playUncheck(): void {
  bell(NOTE.E5, 0, 0.1, 0.4);
  bell(NOTE.C5, 0.09, 0.1, 0.6);
}

/** Every task done: the opening of “Tuiki tuiki tähtönen”, then a warm chord. */
export function playLullaby(): void {
  const melody = [NOTE.C5, NOTE.C5, NOTE.G5, NOTE.G5, NOTE.A5, NOTE.A5, NOTE.G5];
  const beat = 0.24;
  melody.forEach((note, i) => bell(note, 0.15 + i * beat, 0.22, i === melody.length - 1 ? 1.8 : 0.9));
  const chordAt = 0.15 + melody.length * beat + 0.15;
  [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((note, i) => bell(note, chordAt + i * 0.03, 0.09, 2.6));
}

/** Subtle tick for UI taps. */
export function playTap(): void {
  bell(NOTE.C6 * 2, 0, 0.04, 0.15);
}
