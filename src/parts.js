import { generateTargetWidth, pixelsToMm } from "./measurement.js";

const PART_TYPES = ["gear", "barrel", "pinion", "balance"];

export class PartsManager {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.parts = [];
    this.spawnTimer = 0;
    this.spawnInterval = 3.2;
    this.nextId = 1;
  }

  spawnPart(minWidthPx = 36, maxWidthPx = 200) {
    const widthPx = generateTargetWidth(minWidthPx, maxWidthPx);
    const type = PART_TYPES[Math.floor(Math.random() * PART_TYPES.length)];
    const laneY = this.canvasHeight / 2 + 12 + (Math.random() * 110 - 55);

    this.parts.push({
      id: this.nextId++,
      type,
      widthPx,
      widthMm: pixelsToMm(widthPx),
      x: -widthPx / 2 - 20,
      y: laneY,
      baseY: laneY,
      speed: 58 + Math.random() * 24,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.6),
      bobPhase: Math.random() * Math.PI * 2,
      status: "active", // "active" | "sorted" | "rejected"
      alpha: 1,
    });
  }

  getActivePart() {
    return this.parts.find((p) => p.status === "active") ?? null;
  }

  update(dt, elapsed) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.parts.filter((p) => p.status === "active").length < 2) {
      this.spawnPart();
      this.spawnTimer = this.spawnInterval;
    }

    for (const part of this.parts) {
      part.x += part.speed * dt;
      part.rotation += part.rotSpeed * dt;
      part.y = part.baseY + Math.sin(elapsed * 2.2 + part.bobPhase) * 5;

      if (part.status !== "active") {
        part.alpha = Math.max(0, part.alpha - dt * 2.4);
      }
    }

    this.parts = this.parts.filter(
      (p) => p.x - p.widthPx / 2 < this.canvasWidth + 60 && p.alpha > 0.02
    );
  }

  draw(ctx) {
    for (const part of this.parts) {
      ctx.save();
      ctx.globalAlpha = part.alpha;
      ctx.translate(part.x, part.y);

      const halfW = part.widthPx / 2;
      const bodyH = 28;

      // Part body
      const grad = ctx.createLinearGradient(-halfW, -bodyH / 2, halfW, bodyH / 2);
      if (part.status === "sorted") {
        grad.addColorStop(0, "#8ee89f");
        grad.addColorStop(1, "#2f7d41");
      } else if (part.status === "rejected") {
        grad.addColorStop(0, "#f08a8a");
        grad.addColorStop(1, "#872929");
      } else {
        grad.addColorStop(0, "#f5da9c");
        grad.addColorStop(0.5, "#c29248");
        grad.addColorStop(1, "#6b4a1b");
      }

      ctx.fillStyle = grad;
      ctx.strokeStyle = "#2b1c08";
      ctx.lineWidth = 1.5;

      if (part.type === "gear" || part.type === "balance") {
        ctx.beginPath();
        ctx.roundRect(-halfW, -bodyH / 2, part.widthPx, bodyH, 6);
        ctx.fill();
        ctx.stroke();

        // Decorative center dial
        ctx.save();
        ctx.rotate(part.rotation);
        ctx.strokeStyle = "rgba(43, 28, 8, 0.7)";
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.moveTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 8);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillRect(-halfW, -bodyH / 2 + 4, part.widthPx, bodyH - 8);
        ctx.strokeRect(-halfW, -bodyH / 2 + 4, part.widthPx, bodyH - 8);
      }

      // Edge caliper-alignment ticks
      ctx.strokeStyle = "#f7e2ad";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-halfW, -bodyH / 2 - 4);
      ctx.lineTo(-halfW, bodyH / 2 + 4);
      ctx.moveTo(halfW, -bodyH / 2 - 4);
      ctx.lineTo(halfW, bodyH / 2 + 4);
      ctx.stroke();

      ctx.restore();
    }
  }
}
