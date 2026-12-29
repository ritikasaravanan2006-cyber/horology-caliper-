function drawPanel(ctx, x, y, w, h, borderColor = "#8a6d3b") {
  ctx.fillStyle = "rgba(14, 13, 20, 0.88)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
}

/**
 * Renders the unified polished steampunk HUD displaying score, lives,
 * level, target measurement, actual measurement, and sorting progress.
 */
export function drawGameHUD(ctx, canvasWidth, scoring, measurement) {
  ctx.save();

  // 1. Left Panel: Score, Level, Streak, Lives
  drawPanel(ctx, 14, 12, 220, 68);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f3d794";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`SCORE: ${scoring.score}`, 26, 33);

  ctx.fillStyle = "#a8987a";
  ctx.font = "11px Georgia, serif";
  ctx.fillText(`LEVEL ${scoring.level}   |   STREAK ${scoring.streak}`, 26, 50);

  for (let i = 0; i < scoring.maxLives; i++) {
    const lx = 32 + i * 18;
    const ly = 66;
    ctx.beginPath();
    ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i < scoring.lives ? "#e06c75" : "rgba(90, 75, 65, 0.35)";
    ctx.fill();
    ctx.strokeStyle = i < scoring.lives ? "#f5da9c" : "#593d16";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // 2. Center Panel: Target Measurement & Actual Measurement
  if (measurement) {
    const cw = 320;
    const cx = (canvasWidth - cw) / 2;
    const border = measurement.isWithinTolerance ? "#6bcf7f" : "#b38742";
    drawPanel(ctx, cx, 12, cw, 60, border);

    ctx.textAlign = "left";
    ctx.fillStyle = "#a8987a";
    ctx.font = "10px Georgia, serif";
    ctx.fillText("TARGET", cx + 16, 29);
    ctx.fillStyle = "#f3d794";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText(`${measurement.targetMm.toFixed(1)} mm`, cx + 16, 53);

    ctx.textAlign = "right";
    ctx.fillStyle = "#a8987a";
    ctx.font = "10px Georgia, serif";
    ctx.fillText("ACTUAL", cx + cw - 16, 29);
    ctx.fillStyle = measurement.isWithinTolerance ? "#6bcf7f" : "#e8dcc4";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText(`${measurement.actualMm.toFixed(1)} mm`, cx + cw - 16, 53);

    ctx.textAlign = "center";
    const sign = measurement.errorMm > 0 ? "+" : "";
    ctx.fillStyle = measurement.isWithinTolerance ? "#6bcf7f" : "#c9a86a";
    ctx.font = "12px Georgia, serif";
    ctx.fillText(`${sign}${measurement.errorMm.toFixed(1)} mm`, cx + cw / 2, 46);
  }

  // 3. Right Panel: Sorting Progress & Accuracy
  const rw = 220;
  const rx = canvasWidth - rw - 14;
  drawPanel(ctx, rx, 12, rw, 68);

  ctx.textAlign = "right";
  ctx.fillStyle = "#f3d794";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(
    `SORTED: ${scoring.levelProgress} / ${scoring.partsPerLevel}`,
    canvasWidth - 26,
    32
  );

  ctx.fillStyle = "#a8987a";
  ctx.font = "11px Georgia, serif";
  ctx.fillText(`ACCURACY: ${scoring.accuracyPercent}%`, canvasWidth - 26, 48);

  const barW = rw - 24;
  const barH = 9;
  const barX = rx + 12;
  const barY = 58;
  const ratio = scoring.levelProgress / scoring.partsPerLevel;

  ctx.fillStyle = "rgba(8, 8, 12, 0.9)";
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = "#c9a86a";
  ctx.fillRect(barX, barY, barW * ratio, barH);
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);

  // 4. Feedback Banner
  if (scoring.feedback.timer > 0 && scoring.feedback.text) {
    ctx.globalAlpha = Math.min(1, scoring.feedback.timer * 2);
    ctx.textAlign = "center";
    ctx.fillStyle = scoring.feedback.color;
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(scoring.feedback.text, canvasWidth / 2, 108);

    if (scoring.feedback.subtext) {
      ctx.fillStyle = "#e8dcc4";
      ctx.font = "12px Georgia, serif";
      ctx.fillText(scoring.feedback.subtext, canvasWidth / 2, 126);
    }
  }

  ctx.restore();
}
