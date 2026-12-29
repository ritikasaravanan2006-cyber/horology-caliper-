import { GameEngine, GAME_STATES } from "./engine.js";
import { drawPocketwatchEnvironment } from "./environment.js";
import { VernierCaliper } from "./caliper.js";
import { computeMeasurement, drawMeasurementHUD } from "./measurement.js";
import { PartsManager } from "./parts.js";
import { ScoringSystem } from "./scoring.js";

const canvas = document.getElementById("gameCanvas");
const caliper = new VernierCaliper(canvas.width / 2, canvas.height / 2 + 12);
caliper.attachInput(canvas);

const partsManager = new PartsManager(canvas.width, canvas.height);
partsManager.spawnPart(caliper.minOpening, caliper.maxOpening);

const scoring = new ScoringSystem(5);

const engine = new GameEngine(canvas, {
  update(dt, state) {
    caliper.update(dt);
    partsManager.update(dt, state.elapsed);
    scoring.update(dt);
    state.score = scoring.score;
    state.level = scoring.level;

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
    scoring.drawHUD(ctx, width);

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
    scoring.recordCorrect(result.absErrorMm);
  } else {
    activePart.status = "rejected";
    scoring.recordIncorrect(result.absErrorMm);
  }
});

engine.start();
