let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContext();
  }

  void audioContext.resume();
  return audioContext;
}

export function warmupPlinkoAudio(): void {
  getAudioContext();
}

function playTone(
  frequency: number,
  durationMs: number,
  options?: { type?: OscillatorType; volume?: number; attack?: number; decay?: number },
): void {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const volume = options?.volume ?? 0.08;
  const attack = options?.attack ?? 0.01;
  const decay = options?.decay ?? durationMs / 1000;

  oscillator.type = options?.type ?? "sine";
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decay);

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + decay + 0.05);
}

export function playPlinkoRelease(): void {
  playTone(520, 120, { type: "triangle", volume: 0.1, decay: 0.12 });
  window.setTimeout(() => playTone(380, 100, { type: "sine", volume: 0.06, decay: 0.1 }), 40);
}

export function playPlinkoBounce(depth = 0): void {
  const pitch = 680 + depth * 40 + Math.random() * 60;
  playTone(pitch, 55, { type: "sine", volume: 0.07, decay: 0.06 });
}

export function playPlinkoLand(won: boolean): void {
  if (won) {
    playTone(523, 140, { type: "triangle", volume: 0.1, decay: 0.14 });
    window.setTimeout(() => playTone(659, 160, { type: "triangle", volume: 0.09, decay: 0.16 }), 90);
    window.setTimeout(() => playTone(784, 200, { type: "sine", volume: 0.08, decay: 0.2 }), 180);
    return;
  }

  playTone(220, 180, { type: "sawtooth", volume: 0.06, decay: 0.18 });
  window.setTimeout(() => playTone(160, 220, { type: "triangle", volume: 0.05, decay: 0.22 }), 100);
}
