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

export function warmupBombAudio(): void {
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
  const volume = options?.volume ?? 0.09;
  const attack = options?.attack ?? 0.008;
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

export function playBombStart(): void {
  playTone(440, 90, { type: "triangle", volume: 0.08, decay: 0.1 });
  window.setTimeout(() => playTone(554, 110, { type: "sine", volume: 0.07, decay: 0.12 }), 60);
}

export function playBombRevealSafe(step: number): void {
  const pitch = 520 + step * 55;
  playTone(pitch, 70, { type: "sine", volume: 0.085, decay: 0.08 });
  window.setTimeout(() => playTone(pitch + 120, 90, { type: "triangle", volume: 0.06, decay: 0.1 }), 50);
}

export function playBombExplode(): void {
  playTone(110, 220, { type: "sawtooth", volume: 0.1, decay: 0.22 });
  window.setTimeout(() => playTone(70, 280, { type: "square", volume: 0.06, decay: 0.28 }), 80);
  window.setTimeout(() => playTone(45, 320, { type: "triangle", volume: 0.05, decay: 0.32 }), 160);
}

export function playBombCashout(): void {
  playTone(587, 120, { type: "triangle", volume: 0.1, decay: 0.14 });
  window.setTimeout(() => playTone(740, 140, { type: "sine", volume: 0.09, decay: 0.16 }), 80);
  window.setTimeout(() => playTone(880, 180, { type: "triangle", volume: 0.08, decay: 0.2 }), 160);
}

export function playBombTargetTap(): void {
  playTone(640, 50, { type: "sine", volume: 0.05, decay: 0.06 });
}
