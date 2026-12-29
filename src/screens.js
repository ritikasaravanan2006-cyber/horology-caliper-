export function drawVictoryScreen(ctx, canvasWidth, canvasHeight, scoring) {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;

  ctx.save();
  ctx.fillStyle = "rgba(6, 10, 12, 0.82)";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const cardW = 460;
  const cardH = 260;
  const cardX = cx - cardW / 2;
  const cardY = cy - cardH / 2;

  ctx.fillStyle = "rgba(18, 20, 24, 0.95)";
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.strokeStyle = "#6bcf7f";
  ctx.lineWidth = 2;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.textAlign = "center";
  ctx.fillStyle = "#6bcf7f";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText("VICTORY!", cx, cardY + 56);

  ctx.fillStyle = "#f3d794";
  ctx.font = "16px Georgia, serif";
  ctx.fillText("Master Horologist Certification Achieved", cx, cardY + 86);

  ctx.fillStyle = "#e8dcc4";
  ctx.font = "15px Georgia, serif";
  ctx.fillText(`Final Score: ${scoring.score}`, cx, cardY + 128);
  ctx.fillText(`Level Reached: ${scoring.level}`, cx, cardY + 154);
  ctx.fillText(
    `Accuracy: ${scoring.accuracyPercent}%   |   Best Streak: ${scoring.bestStreak}`,
    cx,
    cardY + 180
  );

  ctx.fillStyle = "#a8987a";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("Press R to Play Again", cx, cardY + 226);

  ctx.restore();
}

export function drawGameOverScreen(ctx, canvasWidth, canvasHeight, scoring) {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;

  ctx.save();
  ctx.fillStyle = "rgba(6, 7, 12, 0.82)";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const cardW = 460;
  const cardH = 250;
  const cardX = cx - cardW / 2;
  const cardY = cy - cardH / 2;

  ctx.fillStyle = "rgba(20, 14, 18, 0.95)";
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.strokeStyle = "#f08a8a";
  ctx.lineWidth = 2;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.textAlign = "center";
  ctx.fillStyle = "#f08a8a";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText("GAME OVER", cx, cardY + 56);

  ctx.fillStyle = "#f3d794";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(`Final Score: ${scoring.score}`, cx, cardY + 106);

  ctx.fillStyle = "#e8dcc4";
  ctx.font = "14px Georgia, serif";
  ctx.fillText(
    `Level Reached: ${scoring.level}   |   Accuracy: ${scoring.accuracyPercent}%`,
    cx,
    cardY + 138
  );

  ctx.fillStyle = "#c9a86a";
  ctx.font = "bold 14px Georgia, serif";
  ctx.fillText("Press R to Restart", cx, cardY + 196);

  ctx.restore();
}
