let audioContext: AudioContext | null = null;
let audioUnlocked = false;
let spinNoise: OscillatorNode | null = null;
let spinGain: GainNode | null = null;
let ballNoise: OscillatorNode | null = null;
let ballGain: GainNode | null = null;
let woodFilter: BiquadFilterNode | null = null;
let lastPhysicsTick = 0;
let lastBallSegment = -1;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !audioUnlocked || !audioContext) {
    return null;
  }
  return audioContext;
}

/** Call from a user gesture (click/tap) before playing sounds. */
export async function warmupRouletteAudio(): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  if (!audioContext) {
    audioContext = new AudioContext();
  }

  if (audioContext.state === "running") {
    audioUnlocked = true;
    return;
  }

  try {
    await audioContext.resume();
    audioUnlocked = true;
  } catch {
    audioUnlocked = false;
  }
}

function playTone(
  frequency: number,
  durationMs: number,
  options?: {
    type?: OscillatorType;
    volume?: number;
    attack?: number;
    decay?: number;
    destination?: AudioNode;
  },
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const volume = options?.volume ?? 0.08;
  const attack = options?.attack ?? 0.006;
  const decay = options?.decay ?? durationMs / 1000;

  oscillator.type = options?.type ?? "sine";
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decay);

  oscillator.connect(gain);
  gain.connect(options?.destination ?? ctx.destination);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + decay + 0.04);
}

/** Deep wooden table resonance */
function playWoodThump(volume = 0.055): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(72 + Math.random() * 18, 110, {
    type: "sine",
    volume,
    decay: 0.14,
    destination: woodFilter ?? undefined,
  });
  playTone(38 + Math.random() * 12, 140, {
    type: "triangle",
    volume: volume * 0.7,
    decay: 0.18,
    destination: woodFilter ?? undefined,
  });
}

/** Iron ball striking a metal fret / divider */
function playIronBallClack(speed: number): void {
  const pitch = 1180 + Math.random() * 900 + speed * 400;
  playTone(pitch, 28, { type: "triangle", volume: 0.022 + speed * 0.028, decay: 0.035 });
  window.setTimeout(
    () => playTone(pitch * 0.62, 45, { type: "sine", volume: 0.018 + speed * 0.02, decay: 0.05 }),
    12,
  );
}

/** Soft iron ball rolling rumble on wood */
function updateSpinAmbience(speed: number): void {
  const ctx = getAudioContext();
  if (!ctx || !spinNoise || !spinGain || !ballNoise || !ballGain) return;

  const now = ctx.currentTime;
  const woodFreq = 42 + speed * 28;
  const ironFreq = 280 + speed * 220;

  spinNoise.frequency.setValueAtTime(woodFreq, now);
  ballNoise.frequency.setValueAtTime(ironFreq, now);

  spinGain.gain.setValueAtTime(0.008 + speed * 0.016, now);
  ballGain.gain.setValueAtTime(0.003 + speed * 0.012, now);
}

function startSpinAmbience(): void {
  const ctx = getAudioContext();
  if (!ctx || spinNoise) return;

  woodFilter = ctx.createBiquadFilter();
  woodFilter.type = "lowpass";
  woodFilter.frequency.setValueAtTime(220, ctx.currentTime);
  woodFilter.Q.setValueAtTime(0.7, ctx.currentTime);

  spinNoise = ctx.createOscillator();
  spinGain = ctx.createGain();
  ballNoise = ctx.createOscillator();
  ballGain = ctx.createGain();

  spinNoise.type = "triangle";
  spinNoise.frequency.setValueAtTime(55, ctx.currentTime);

  ballNoise.type = "sine";
  ballNoise.frequency.setValueAtTime(420, ctx.currentTime);

  spinGain.gain.setValueAtTime(0, ctx.currentTime);
  ballGain.gain.setValueAtTime(0, ctx.currentTime);

  spinNoise.connect(spinGain);
  spinGain.connect(woodFilter);
  woodFilter.connect(ctx.destination);

  ballNoise.connect(ballGain);
  ballGain.connect(ctx.destination);

  spinNoise.start(ctx.currentTime);
  ballNoise.start(ctx.currentTime);
  updateSpinAmbience(0.85);
}

function stopSpinAmbience(): void {
  const ctx = audioContext;
  if (!ctx) return;

  const fade = (node: OscillatorNode | null, gain: GainNode | null) => {
    if (!node || !gain) return;
    try {
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      node.stop(ctx.currentTime + 0.4);
    } catch {
      // already stopped
    }
  };

  fade(spinNoise, spinGain);
  fade(ballNoise, ballGain);

  spinNoise = null;
  spinGain = null;
  ballNoise = null;
  ballGain = null;
  woodFilter = null;
}

function playSpinTick(speed: number): void {
  if (!audioUnlocked) return;
  playWoodThump(0.028 + speed * 0.03);
  if (speed > 0.2) {
    playIronBallClack(speed);
  }
}

export function playRouletteSpinLaunch(): void {
  if (!audioUnlocked) return;
  playWoodThump(0.07);
  window.setTimeout(() => playIronBallClack(0.9), 40);
  startSpinAmbience();
}

export function playRouletteBallDrop(): void {
  if (!audioUnlocked) return;
  playIronBallClack(0.55);
  window.setTimeout(() => playWoodThump(0.08), 80);
  window.setTimeout(() => playTone(920, 60, { type: "triangle", volume: 0.04, decay: 0.07 }), 120);
}

export function playRouletteLand(won: boolean): void {
  if (!audioUnlocked) return;
  stopSpinAmbience();
  playWoodThump(0.1);
  playIronBallClack(0.25);
  window.setTimeout(() => playTone(55, 160, { type: "sine", volume: 0.05, decay: 0.2 }), 60);

  if (won) {
    window.setTimeout(() => playTone(523, 140, { type: "triangle", volume: 0.07, decay: 0.14 }), 160);
    window.setTimeout(() => playTone(659, 160, { type: "triangle", volume: 0.06, decay: 0.16 }), 250);
    return;
  }

  window.setTimeout(() => playTone(160, 180, { type: "sine", volume: 0.03, decay: 0.17 }), 160);
}

export function syncRouletteSpinAudio(
  normalizedSpeed: number,
  phase: "cruise" | "decel" | "settle",
  ballOrbitDeg?: number,
): void {
  if (!audioUnlocked) return;

  if (!spinNoise) startSpinAmbience();

  const speed = Math.max(0, Math.min(1, normalizedSpeed));
  updateSpinAmbience(speed);

  const now = performance.now();
  const baseInterval =
    phase === "cruise" ? 55 : phase === "decel" ? 55 + (1 - speed) * 420 : 600;
  if (now - lastPhysicsTick < baseInterval) return;

  if (ballOrbitDeg !== undefined) {
    const segment = Math.floor(Math.abs(ballOrbitDeg) / (360 / 37));
    if (segment !== lastBallSegment) {
      lastBallSegment = segment;
      lastPhysicsTick = now;
      playSpinTick(speed);
      return;
    }
  }

  if (phase === "decel" && speed < 0.35) {
    lastPhysicsTick = now;
    playSpinTick(speed);
  } else if (phase === "cruise") {
    lastPhysicsTick = now;
    playSpinTick(speed);
  }
}

export function notifyRouletteBallDrop(): void {
  playRouletteBallDrop();
}

export function notifyRouletteLand(won: boolean): void {
  stopRouletteSpinAudio();
  playRouletteLand(won);
}

export function startRouletteWaitSpin(): void {
  if (!audioUnlocked) return;
  lastPhysicsTick = 0;
  lastBallSegment = -1;
  stopRouletteSpinAudio();
  playRouletteSpinLaunch();
}

export function stopRouletteSpinAudio(): void {
  stopSpinAmbience();
  lastBallSegment = -1;
}

export function playRouletteSpinStart(): void {
  startRouletteWaitSpin();
}

export function startRouletteTickLoop(_mode: "spin" | "settle"): void {
  // no-op
}

export function stopRouletteTickLoop(): void {
  // no-op
}

export function beginRouletteSettle(_won: boolean): void {
  // legacy — audio driven by syncRouletteSpinAudio
}
