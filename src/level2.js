export const LEVEL_TWO_CONFIG = Object.freeze({
  id: 2,
  name: "LEVEL 2: MASTER HOROLOGIST",
  toleranceMm: 0.7,
  multiNodeCount: 3,
  hazardsEnabled: true,
});

/**
 * Draws the Level 2 title badge, multi-node reference indicator,
 * and advanced control instructions.
 */
export function drawLevelTwoOverlay(ctx, canvasWidth, canvasHeight, caliper) {
  ctx.save();

  // Level 2 badge
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8aa82";
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText(LEVEL_TWO_CONFIG.name, canvasWidth / 2, 86);

  // Auxiliary third reference node on the caliper beam
  if (caliper) {
    const midNodeX = (caliper.fixedX + caliper.slidingX) / 2;
    const nodeY = caliper.centerY;

    ctx.beginPath();
    ctx.arc(midNodeX, nodeY, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#e8aa82";
    ctx.fill();
    ctx.strokeStyle = "#2b1c08";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "rgba(232, 170, 130, 0.85)";
    ctx.font = "10px Georgia, serif";
    ctx.fillText("CENTER NODE", midNodeX, nodeY - 16);
  }

  // Bottom instruction bar
  const barW = 640;
  const barH = 34;
  const barX = (canvasWidth - barW) / 2;
  const barY = canvasHeight - barH - 12;

  ctx.fillStyle = "rgba(20, 12, 16, 0.88)";
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = "#a15e3a";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(barX, barY, barW, barH);

  ctx.fillStyle = "#f0cf85";
  ctx.font = "12px Georgia, serif";
  ctx.fillText(
    "Tight Tolerance (±0.7 mm)  |  3-Node Caliper Active  |  Sort Part: SPACE",
    canvasWidth / 2,
    barY + 21
  );

  ctx.restore();
}
