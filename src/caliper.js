export class VernierCaliper {
  /**
   * @param {number} centerX
   * @param {number} centerY
   */
  constructor(centerX, centerY) {
    this.centerX = centerX;
    this.centerY = centerY;

    this.beamLength = 340;
    this.beamHeight = 20;
    this.minOpening = 20;
    this.maxOpening = 240;

    // Fixed node (left jaw) X position
    this.fixedX = centerX - this.beamLength * 0.42;
    this.moveSpeed = 220;
    this.bounds = {
      minX: centerX - 185,
      maxX: centerX + 185,
      minY: centerY - 140,
      maxY: centerY + 140,
    };
    this.keys = new Set();

    // Movable vernier node (right jaw) opening in pixels
    this.opening = 110;
    this.targetOpening = 110;
    this.jawAdjustSpeed = 140;

    this.draggingNode = null; // "fixed" | "sliding" | null
    this.dragOffsetX = 0;
  }

  get slidingX() {
    return this.fixedX + this.opening;
  }

  get measurementMm() {
    // 2 px = 1 mm
    return (this.opening / 2).toFixed(1);
  }

  _canvasPoint(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  attachInput(canvas) {
    canvas.addEventListener("pointerdown", (e) => {
      const pt = this._canvasPoint(canvas, e.clientX, e.clientY);
      const nearY = Math.abs(pt.y - this.centerY) < 95;
      if (!nearY) return;

      const distFixed = Math.abs(pt.x - this.fixedX);
      const distSliding = Math.abs(pt.x - this.slidingX);

      if (distSliding <= 28) {
        this.draggingNode = "sliding";
        this.dragOffsetX = pt.x - this.slidingX;
        canvas.setPointerCapture(e.pointerId);
      } else if (distFixed <= 28) {
        this.draggingNode = "fixed";
        this.dragOffsetX = pt.x - this.fixedX;
        canvas.setPointerCapture(e.pointerId);
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!this.draggingNode) return;
      const pt = this._canvasPoint(canvas, e.clientX, e.clientY);

      if (this.draggingNode === "sliding") {
        const nextOpening = pt.x - this.dragOffsetX - this.fixedX;
        this.targetOpening = Math.min(this.maxOpening, Math.max(this.minOpening, nextOpening));
      } else if (this.draggingNode === "fixed") {
        const minX = this.centerX - this.beamLength * 0.48;
        const maxX = this.centerX + this.beamLength * 0.15;
        this.fixedX = Math.min(maxX, Math.max(minX, pt.x - this.dragOffsetX));
      }
    });

    const stopDrag = () => {
      this.draggingNode = null;
    };
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    window.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        this.keys.add(e.key);
      } else if (["q", "Q", "e", "E", "a", "A", "d", "D", "[", "]", "-", "=", "+"].includes(e.key)) {
        this.keys.add(e.key.toLowerCase());
      }
      if (e.key === "Shift") {
        this.keys.add("Shift");
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key);
      this.keys.delete(e.key.toLowerCase());
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const delta = Math.sign(e.deltaY) * -6;
        this.targetOpening = Math.min(this.maxOpening, Math.max(this.minOpening, this.targetOpening + delta));
      },
      { passive: false }
    );
  }

  update(dt) {
    // Smooth jaw adjustment controls (Q/A/[/- to close, E/D/]/+ to open)
    let jawDir = 0;
    if (this.keys.has("q") || this.keys.has("a") || this.keys.has("[") || this.keys.has("-")) {
      jawDir -= 1;
    }
    if (this.keys.has("e") || this.keys.has("d") || this.keys.has("]") || this.keys.has("=") || this.keys.has("+")) {
      jawDir += 1;
    }
    if (jawDir !== 0) {
      const speedMultiplier = this.keys.has("Shift") ? 1.8 : 1;
      this.targetOpening = Math.min(
        this.maxOpening,
        Math.max(this.minOpening, this.targetOpening + jawDir * this.jawAdjustSpeed * speedMultiplier * dt)
      );
    }

    // Arrow key movement with dial boundaries
    let dx = 0;
    let dy = 0;
    if (this.keys.has("ArrowLeft")) dx -= 1;
    if (this.keys.has("ArrowRight")) dx += 1;
    if (this.keys.has("ArrowUp")) dy -= 1;
    if (this.keys.has("ArrowDown")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      this.fixedX += (dx / len) * this.moveSpeed * dt;
      this.centerY += (dy / len) * this.moveSpeed * dt;
    }

    // Clamp caliper position within movement boundaries
    const maxFixedX = this.bounds.maxX - this.opening;
    this.fixedX = Math.min(Math.max(this.fixedX, this.bounds.minX), maxFixedX);
    this.centerY = Math.min(Math.max(this.centerY, this.bounds.minY), this.bounds.maxY);

    // Smooth interpolation toward targetOpening
    const lerpFactor = 1 - Math.exp(-18 * dt);
    this.opening += (this.targetOpening - this.opening) * lerpFactor;
  }

  draw(ctx) {
    const y = this.centerY;
    const beamX = this.fixedX - 18;
    const beamY = y - this.beamHeight / 2;

    ctx.save();

    // Main graduated scale beam
    const beamGrad = ctx.createLinearGradient(0, beamY, 0, beamY + this.beamHeight);
    beamGrad.addColorStop(0, "#d8dee8");
    beamGrad.addColorStop(0.5, "#9aa3b2");
    beamGrad.addColorStop(1, "#5c6473");

    ctx.fillStyle = beamGrad;
    ctx.fillRect(beamX, beamY, this.beamLength, this.beamHeight);
    ctx.strokeStyle = "#22262e";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(beamX, beamY, this.beamLength, this.beamHeight);

    // Millimeter tick marks along the beam
    ctx.strokeStyle = "#1b1f26";
    ctx.lineWidth = 1;
    const tickStart = this.fixedX;
    const tickEnd = beamX + this.beamLength - 12;
    for (let tx = tickStart; tx <= tickEnd; tx += 6) {
      const index = Math.round((tx - tickStart) / 6);
      const isMajor = index % 5 === 0;
      ctx.beginPath();
      ctx.moveTo(tx, beamY + this.beamHeight);
      ctx.lineTo(tx, beamY + this.beamHeight - (isMajor ? 9 : 5));
      ctx.stroke();
    }

    // Fixed Jaw (Left Node)
    this._drawJaw(ctx, this.fixedX, y, "left");

    // Sliding Vernier Jaw (Right Node)
    this._drawJaw(ctx, this.slidingX, y, "right");

    // Measurement gap indicator & readout
    const midX = (this.fixedX + this.slidingX) / 2;
    const gapY = y + 48;
    ctx.strokeStyle = "rgba(243, 215, 148, 0.75)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(this.fixedX, gapY);
    ctx.lineTo(this.slidingX, gapY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#f3d794";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`${this.measurementMm} mm`, midX, gapY + 18);

    ctx.restore();
  }

  _drawJaw(ctx, x, y, side) {
    const dir = side === "left" ? -1 : 1;
    const bodyWidth = 22;
    const jawLength = 74;

    const brassGrad = ctx.createLinearGradient(x - 14, y - 40, x + 14, y + 60);
    brassGrad.addColorStop(0, "#f5da9c");
    brassGrad.addColorStop(0.5, "#c29248");
    brassGrad.addColorStop(1, "#66461a");

    ctx.save();
    ctx.fillStyle = brassGrad;
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 1.5;

    // Lower external measurement jaw (sharp inner edge at x)
    ctx.beginPath();
    ctx.moveTo(x, y + this.beamHeight / 2);
    ctx.lineTo(x, y + jawLength);
    ctx.lineTo(x + dir * 10, y + jawLength - 18);
    ctx.lineTo(x + dir * bodyWidth, y + this.beamHeight / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper internal measurement jaw
    ctx.beginPath();
    ctx.moveTo(x, y - this.beamHeight / 2);
    ctx.lineTo(x, y - 42);
    ctx.lineTo(x + dir * 12, y - 28);
    ctx.lineTo(x + dir * bodyWidth, y - this.beamHeight / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Carriage collar around the beam
    const collarX = side === "left" ? x - bodyWidth : x;
    ctx.fillRect(collarX, y - this.beamHeight / 2 - 4, bodyWidth, this.beamHeight + 8);
    ctx.strokeRect(collarX, y - this.beamHeight / 2 - 4, bodyWidth, this.beamHeight + 8);

    // Node handle / thumbscrew
    const nodeX = side === "left" ? x - bodyWidth / 2 : x + bodyWidth / 2;
    ctx.beginPath();
    ctx.arc(nodeX, y, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#f7e2ad";
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
