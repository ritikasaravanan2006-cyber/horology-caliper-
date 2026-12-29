export class GameEffects {
  constructor() {
    this.audioCtx = null;
    this.particles = [];
    this.flash = { color: "#ffffff", alpha: 0 };
  }

  _ensureAudio() {
    if (!this.audioCtx && typeof window !== "undefined") {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  _playTone(freq, duration, type = "triangle", gainPeak = 0.12, endFreq = freq) {
    const ctx = this._ensureAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSortSuccess() {
    this._playTone(520, 0.08, "triangle", 0.1);
    setTimeout(() => this._playTone(780, 0.14, "sine", 0.11), 55);
  }

  playSortFail() {
    this._playTone(180, 0.16, "sawtooth", 0.08, 110);
  }

  playSwitchClick() {
    this._playTone(920, 0.045, "square", 0.06, 620);
  }

  playHazardHit() {
    this._playTone(140, 0.24, "sawtooth", 0.12, 65);
  }

  spawnParticles(x, y, color = "#f3d794", count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 45 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.8 + Math.random() * 2.4,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  triggerFlash(color = "#f3d794", alpha = 0.22) {
    this.flash = { color, alpha };
  }

  update(dt) {
    if (this.flash.alpha > 0) {
      this.flash.alpha = Math.max(0, this.flash.alpha - dt * 1.4);
    }

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
    }

    this.particles = this.particles.filter((p) => p.life > 0);
  }

  draw(ctx, canvasWidth, canvasHeight) {
    ctx.save();

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.flash.alpha > 0) {
      ctx.globalAlpha = this.flash.alpha;
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    ctx.restore();
  }
}
