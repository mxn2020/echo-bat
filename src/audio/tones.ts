let ctx: AudioContext | null = null;

export function unlock(): void {
  if (!ctx) {
    ctx = new AudioContext();
  }
  void ctx.resume();
}

export function blip(freq: number, ms: number): void {
  if (!ctx || ctx.state !== "running") {
    return;
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + ms / 1000);
  osc.start(now);
  osc.stop(now + ms / 1000);
}
