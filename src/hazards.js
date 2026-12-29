export class MainspringHazardSystem {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.coils = [];
    this.spawnTimer = 1.5;
    this.spawnInterval = 4.2;
  }

  spawnCoil() {
    const fromTop = Math.random() > 0.5;
    const x = this.canvasWidth * 0.28 + Math.random() * (this.canvasWidth * 0.44);
    const y = fromTop ? -30 : this.canvasHeight + 30;
    const vy = fromTop ? 95 + Math.random() * 45 : -(95 + Math.random() * 45);
    const vx = (Math.random() - 0.5) * 45;

    this.coils.push({
      x,
      y,
      vx,
      vy,
      radius: 20 + Math.random() * 8,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (3.5 + Math.random() * 2.5),
      hitCooldown: 0,
    });
  }

  update(dt, level) {
    if (level < 2) {
      this.coils = [];
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.coils.length < 3) {
      this.spawnCoil();
      this.spawnTimer = this.spawnInterval;
    }

    for (const coil of this.coils) {
      coil.x += coil.vx * dt;
      coil.y += coil.vy * dt;
      coil.rotation += coil.rotSpeed * dt;
      if (coil.hitCooldown > 0) {
        coil.hitCooldown = Math.max(0, coil.hitCooldown - dt);
      }
    }

    this.coils = this.coils.filter(
      (c) => c.y > -60 && c.y < this.canvasHeight + 60
    );
  }

  checkCaliperCollision(caliper) {
    const minX = caliper.fixedX - 22;
    const maxX = caliper.slidingX + 22;
    const minY = caliper.centerY - 42;
    const maxY = caliper.centerY + 74;

    for (const coil of this.coils) {
      if (coil.hitCooldown > 0) continue;

      const closestX = Math.max(minX, Math.min(coil.x, maxX));
      const closestY = Math.max(minY, Math.min(coil.y, maxY));
      const dist = Math.hypot(coil.x - closestX, coil.y - closestY);

      if (dist <= coil.radius) {
        coil.hitCooldown = 1.2;
        return coil;
      }
    }
    return null;
  }

  draw(ctx) {
    for (const coil of this.coils) {
      ctx.save();
      ctx.translate(coil.x, coil.y);
      ctx.rotate(coil.rotation);

      // Subtle danger aura
      ctx.beginPath();
      ctx.arc(0, 0, coil.radius + 5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(240, 100, 80, 0.14)";
      ctx.fill();

      // Archimedean spiral mainspring coil
      ctx.beginPath();
      const turns = 3.2;
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = t * turns * Math.PI * 2;
        const r = 3 + t * (coil.radius - 3);
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.strokeStyle = "#e8aa82";
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.strokeStyle = "#593d16";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.restore();
    }
  }
}
