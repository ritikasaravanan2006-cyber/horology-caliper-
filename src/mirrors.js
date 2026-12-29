export class MirrorSystem {
  constructor(canvasWidth, canvasHeight) {
    const cx = canvasWidth / 2;
    const cy = canvasHeight / 2 + 12;

    this.mirrors = [
      {
        id: 1,
        x: cx - 155,
        y: cy - 95,
        length: 68,
        angleDeg: 45,
        targetAngleDeg: 45,
        switchX: cx - 195,
        switchY: cy - 135,
        switchRadius: 12,
      },
      {
        id: 2,
        x: cx + 155,
        y: cy + 95,
        length: 68,
        angleDeg: 135,
        targetAngleDeg: 135,
        switchX: cx + 195,
        switchY: cy + 135,
        switchRadius: 12,
      },
    ];
  }

  activateSwitch(index) {
    const mirror = this.mirrors[index];
    if (!mirror) return;
    mirror.targetAngleDeg += 45;
  }

  attachInput(canvas) {
    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
      const y = ((e.clientY - rect.top) * canvas.height) / rect.height;

      for (let i = 0; i < this.mirrors.length; i++) {
        const m = this.mirrors[i];
        const dist = Math.hypot(x - m.switchX, y - m.switchY);
        if (dist <= m.switchRadius + 6) {
          this.activateSwitch(i);
          break;
        }
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "1") this.activateSwitch(0);
      else if (e.key === "2") this.activateSwitch(1);
    });
  }

  update(dt) {
    const lerpFactor = 1 - Math.exp(-16 * dt);
    for (const m of this.mirrors) {
      m.angleDeg += (m.targetAngleDeg - m.angleDeg) * lerpFactor;
    }
  }

  draw(ctx) {
    for (const m of this.mirrors) {
      // Draw mirror panel
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate((m.angleDeg * Math.PI) / 180);

      const halfL = m.length / 2;
      // Brass backing
      ctx.fillStyle = "#8a6d3b";
      ctx.fillRect(-halfL, -5, m.length, 10);
      ctx.strokeStyle = "#2b1c08";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-halfL, -5, m.length, 10);

      // Reflective glass face
      const glassGrad = ctx.createLinearGradient(-halfL, -3, halfL, 3);
      glassGrad.addColorStop(0, "#8ad8ff");
      glassGrad.addColorStop(0.5, "#e6f7ff");
      glassGrad.addColorStop(1, "#5fb3e0");
      ctx.fillStyle = glassGrad;
      ctx.fillRect(-halfL + 3, -3, m.length - 6, 4);

      ctx.restore();

      // Draw interactive switch
      ctx.save();
      ctx.beginPath();
      ctx.arc(m.switchX, m.switchY, m.switchRadius, 0, Math.PI * 2);
      ctx.fillStyle = "#c29248";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#f5da9c";
      ctx.stroke();

      ctx.fillStyle = "#1b1815";
      ctx.font = "bold 10px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(m.id), m.switchX, m.switchY + 0.5);

      // Angle label
      ctx.fillStyle = "#a8987a";
      ctx.font = "10px Georgia, serif";
      ctx.fillText(`${Math.round(m.targetAngleDeg % 360)}°`, m.switchX, m.switchY + 20);
      ctx.restore();
    }
  }
}
