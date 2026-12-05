let ctx: AudioContext | null = null;

export function unlock(): void {
  if (!ctx) {
    ctx = new AudioContext();
  }
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
}

export function blip(ok: boolean, mute: boolean): void {
  if (mute) {
    return;
  }
  if (!ctx) {
    ctx = new AudioContext();
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = ok ? 660 : 196;
  gain.gain.value = 0.05;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  const stopAt = ctx.currentTime + (ok ? 0.12 : 0.2);
  gain.gain.exponentialRampToValueAtTime(0.001, stopAt);
  osc.stop(stopAt);
}
