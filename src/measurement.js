export const PX_PER_MM = 2;
export const DEFAULT_TOLERANCE_MM = 1.0;

/**
 * Converts pixel distance to millimeters rounded to 0.1 mm.
 */
export function pixelsToMm(px) {
  return Math.round((px / PX_PER_MM) * 10) / 10;
}

/**
 * Generates a target width in pixels, snapped to 0.5 mm increments.
 */
export function generateTargetWidth(minPx = 30, maxPx = 220) {
  const minMm = Math.ceil(minPx / PX_PER_MM);
  const maxMm = Math.floor(maxPx / PX_PER_MM);
  const randomHalfMm = Math.floor(Math.random() * ((maxMm - minMm) * 2 + 1)) / 2 + minMm;
  return randomHalfMm * PX_PER_MM;
}

/**
 * Computes accurate measurement metrics between actual and target widths.
 */
export function computeMeasurement(actualPx, targetPx, toleranceMm = DEFAULT_TOLERANCE_MM) {
  const actualMm = pixelsToMm(actualPx);
  const targetMm = pixelsToMm(targetPx);
  const errorMm = Math.round((actualMm - targetMm) * 10) / 10;
  const absErrorMm = Math.abs(errorMm);
  const accuracyPct = Math.max(0, Math.round((1 - absErrorMm / Math.max(targetMm, 1)) * 100));
  const isWithinTolerance = absErrorMm <= toleranceMm;

  return {
    actualMm,
    targetMm,
    errorMm,
    absErrorMm,
    accuracyPct,
    isWithinTolerance,
  };
}

/**
 * Renders the Target Width and Actual Width readout on screen.
 */
export function drawMeasurementHUD(ctx, canvasWidth, measurement) {
  const panelWidth = 360;
  const panelHeight = 56;
  const x = (canvasWidth - panelWidth) / 2;
  const y = 16;

  ctx.save();

  // Panel background
  ctx.fillStyle = "rgba(14, 13, 20, 0.86)";
  ctx.fillRect(x, y, panelWidth, panelHeight);
  ctx.strokeStyle = measurement.isWithinTolerance ? "#6bcf7f" : "#b38742";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x, y, panelWidth, panelHeight);

  // Target Width
  ctx.textAlign = "left";
  ctx.fillStyle = "#a8987a";
  ctx.font = "11px Georgia, serif";
  ctx.fillText("TARGET WIDTH", x + 16, y + 20);
  ctx.fillStyle = "#f3d794";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText(`${measurement.targetMm.toFixed(1)} mm`, x + 16, y + 43);

  // Actual Width
  ctx.textAlign = "right";
  ctx.fillStyle = "#a8987a";
  ctx.font = "11px Georgia, serif";
  ctx.fillText("ACTUAL WIDTH", x + panelWidth - 16, y + 20);
  ctx.fillStyle = measurement.isWithinTolerance ? "#6bcf7f" : "#e8dcc4";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText(`${measurement.actualMm.toFixed(1)} mm`, x + panelWidth - 16, y + 43);

  // Center delta indicator
  ctx.textAlign = "center";
  const sign = measurement.errorMm > 0 ? "+" : "";
  ctx.fillStyle = measurement.isWithinTolerance ? "#6bcf7f" : "#c9a86a";
  ctx.font = "12px Georgia, serif";
  ctx.fillText(`${sign}${measurement.errorMm.toFixed(1)} mm`, x + panelWidth / 2, y + 34);

  ctx.restore();
}
