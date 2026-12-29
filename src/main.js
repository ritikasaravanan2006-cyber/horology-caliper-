import { GameEngine, GAME_STATES } from "./engine.js";
import { drawPocketwatchEnvironment } from "./environment.js";
import { VernierCaliper } from "./caliper.js";
import { computeMeasurement, drawMeasurementHUD } from "./measurement.js";
import { PartsManager } from "./parts.js";

const canvas = document.getElementById("gameCanvas");
const caliper = new VernierCaliper(canvas.width / 2, canvas.height / 2 + 12);
caliper.attachInput(canvas);

const partsManager = new PartsManager(canvas.width, canvas.height);
partsManager.spawnPart(caliper.minOpening, caliper.maxOpening);

const feedback = {
  text: "",
  color: "#f3d794",
  timer: 0,
};

const engine = new GameEngine(canvas, {
  update(dt, state) {
    caliper.update(dt);
    partsManager.update(dt, state.elapsed);

    if (feedback.timer > 0) {
      feedback.timer = Math.max(0, feedback.timer - dt);
    }

    const activePart = partsManager.getActivePart();
    const targetPx = activePart ? activePart.widthPx : caliper.opening;
    state.measurement = computeMeasurement(caliper.opening, targetPx);
  },
  render(ctx, state) {
    const { width, height } = canvas;
    drawPocketwatchEnvironment(ctx, width, height, state.elapsed);
    partsManager.draw(ctx);
    caliper.draw(ctx);

    if (state.measurement) {
      drawMeasurementHUD(ctx, width, state.measurement);
    }

    // Score & Spacebar hint
    ctx.save();
    ctx.fillStyle = "#f3d794";
    ctx.font = "bold 16px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE: ${state.score}`, 24, 38);

    ctx.fillStyle = "#a8987a";
    ctx.font = "12px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText("SPACE: Sort Part", width - 24, 38);

    if (feedback.timer > 0 && feedback.text) {
      ctx.globalAlpha = Math.min(1, feedback.timer * 2);
      ctx.fillStyle = feedback.color;
      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(feedback.text, width / 2, 102);
    }
    ctx.restore();

    if (state.status === GAME_STATES.PAUSED) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 7, 12, 0.55)";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#f3d794";
      ctx.font = "28px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", width / 2, height / 2);
      ctx.restore();
    }
  },
});

window.addEventListener("keydown", (e) => {
  if (e.code !== "Space") return;
  e.preventDefault();

  const activePart = partsManager.getActivePart();
  if (!activePart) return;

  const result = computeMeasurement(caliper.opening, activePart.widthPx);
  if (result.isWithinTolerance) {
    activePart.status = "sorted";
    engine.state.score += 100;
    feedback.text = `SORTED! +100 (${result.absErrorMm.toFixed(1)} mm err)`;
    feedback.color = "#6bcf7f";
  } else {
    activePart.status = "rejected";
    feedback.text = `OUT OF TOLERANCE (${result.absErrorMm.toFixed(1)} mm err)`;
    feedback.color = "#f08a8a";
  }
  feedback.timer = 1.4;
});

engine.start();
