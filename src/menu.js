export class StartMenu {
  constructor(canvasWidth, canvasHeight, onPlay) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.onPlay = onPlay;
    this.isHovered = false;

    this.button = {
      x: canvasWidth / 2 - 95,
      y: canvasHeight / 2 + 12,
      w: 190,
      h: 46,
    };
  }

  _canvasPoint(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) * canvas.width) / rect.width,
      y: ((clientY - rect.top) * canvas.height) / rect.height,
    };
  }

  _inButton(pt) {
    const b = this.button;
    return pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h;
  }

  attachInput(canvas, isTitleState) {
    canvas.addEventListener("pointermove", (e) => {
      if (!isTitleState()) {
        this.isHovered = false;
        return;
      }
      const pt = this._canvasPoint(canvas, e.clientX, e.clientY);
      this.isHovered = this._inButton(pt);
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (!isTitleState()) return;
      const pt = this._canvasPoint(canvas, e.clientX, e.clientY);
      if (this._inButton(pt)) {
        this.onPlay();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (!isTitleState()) return;
      if (e.key === "Enter") {
        e.preventDefault();
        this.onPlay();
      }
    });
  }

  draw(ctx) {
    const cx = this.canvasWidth / 2;
    const cy = this.canvasHeight / 2;

    ctx.save();

    // Backdrop dim
    ctx.fillStyle = "rgba(8, 9, 15, 0.72)";
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    // Main menu card
    const cardW = 540;
    const cardH = 380;
    const cardX = cx - cardW / 2;
    const cardY = cy - cardH / 2;

    ctx.fillStyle = "rgba(18, 16, 24, 0.94)";
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    // Inner filigree border
    ctx.strokeStyle = "rgba(201, 168, 106, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(cardX + 8, cardY + 8, cardW - 16, cardH - 16);

    // Title & subtitle
    ctx.textAlign = "center";
    ctx.fillStyle = "#f5da9c";
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillText("HOROLOGY CALIPER", cx, cardY + 62);

    ctx.fillStyle = "#a8987a";
    ctx.font = "italic 14px Georgia, serif";
    ctx.fillText("Precision Chronometer & Vernier Sorting", cx, cardY + 88);

    // Instructions & Controls
    ctx.fillStyle = "#e8dcc4";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillText("CONTROLS & INSTRUCTIONS", cx, cardY + 126);

    const lines = [
      "Arrow Keys : Move Caliper across the dial",
      "Q / E, Scroll, or Drag : Adjust Vernier Jaws",
      "SPACE : Measure & Sort incoming part",
      "1 / 2 or Click Switch : Rotate Mirror Panels (45°)",
      "Level 2 : Avoid slipping mainspring coils!",
    ];

    ctx.fillStyle = "#c9bca3";
    ctx.font = "12px Georgia, serif";
    lines.forEach((line, idx) => {
      ctx.fillText(line, cx, cardY + 150 + idx * 20);
    });

    // Play Button
    const b = this.button;
    const btnGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    if (this.isHovered) {
      btnGrad.addColorStop(0, "#fae4ae");
      btnGrad.addColorStop(1, "#c99748");
    } else {
      btnGrad.addColorStop(0, "#e8c882");
      btnGrad.addColorStop(1, "#9a7030");
    }

    ctx.fillStyle = btnGrad;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = "#f7e2ad";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    ctx.fillStyle = "#1b1815";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText("PLAY", cx, b.y + 29);

    ctx.fillStyle = "#a8987a";
    ctx.font = "11px Georgia, serif";
    ctx.fillText("Click PLAY or press ENTER to begin", cx, b.y + b.h + 22);

    ctx.restore();
  }
}
