export const LEVEL_ONE_CONFIG = Object.freeze({
  id: 1,
  name: "LEVEL 1: APPRENTICE BENCH",
  toleranceMm: 1.5,
  hazardsEnabled: false,
  partSpeed: 48,
});

/**
 * Draws the Level 1 title badge and beginner control instructions.
 */
export function drawLevelOneOverlay(ctx, canvasWidth, canvasHeight) {
  ctx.save();

  // Level badge
  ctx.textAlign = "center";
  ctx.fillStyle = "#c9a86a";
  ctx.font = "11px Georgia, serif";
  ctx.fillText(LEVEL_ONE_CONFIG.name, canvasWidth / 2, 86);

  // Bottom instruction bar
  const barW = 640;
  const barH = 34;
  const barX = (canvasWidth - barW) / 2;
  const barY = canvasHeight - barH - 12;

  ctx.fillStyle = "rgba(14, 13, 20, 0.85)";
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(barX, barY, barW, barH);

  ctx.fillStyle = "#e8dcc4";
  ctx.font = "12px Georgia, serif";
  ctx.fillText(
    "Move Caliper: Arrow Keys   |   Adjust Jaws: Q / E, Scroll, or Drag   |   Sort Part: SPACE",
    canvasWidth / 2,
    barY + 21
  );

  ctx.restore();
}
