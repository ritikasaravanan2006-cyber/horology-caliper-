import { GameEngine, GAME_STATES } from "./engine.js";
import { drawPocketwatchEnvironment } from "./environment.js";
import { VernierCaliper } from "./caliper.js";
import { computeMeasurement, drawMeasurementHUD } from "./measurement.js";
import { PartsManager } from "./parts.js";
import { ScoringSystem } from "./scoring.js";
import { LEVEL_ONE_CONFIG, drawLevelOneOverlay } from "./level1.js";
import { LEVEL_TWO_CONFIG, drawLevelTwoOverlay } from "./level2.js";
import { MirrorSystem } from "./mirrors.js";
import { MainspringHazardSystem } from "./hazards.js";

const canvas = document.getElementById("gameCanvas");
const caliper = new VernierCaliper(canvas.width / 2, canvas.height / 2 + 12);
caliper.attachInput(canvas);

const partsManager = new PartsManager(canvas.width, canvas.height);
partsManager.spawnPart(caliper.minOpening, caliper.maxOpening);

const scoring = new ScoringSystem(5);
const mirrorSystem = new MirrorSystem(canvas.width, canvas.height);
mirrorSystem.attachInput(canvas);
const hazardSystem = new MainspringHazardSystem(canvas.width, canvas.height);

const engine = new GameEngine(canvas, {
  update(dt, state) {
    caliper.update(dt);
    partsManager.update(dt, state.elapsed, scoring.level);
    scoring.update(dt);
    mirrorSystem.update(dt);
    hazardSystem.update(dt, scoring.level);
    if (scoring.level >= 2 && hazardSystem.checkCaliperCollision(caliper)) {
      scoring.recordHazardHit(50);
    }
    state.score = scoring.score;
    state.level = scoring.level;

    const levelConfig = scoring.level >= 2 ? LEVEL_TWO_CONFIG : LEVEL_ONE_CONFIG;
    const activePart = partsManager.getActivePart();
    const targetPx = activePart ? activePart.widthPx : caliper.opening;
    state.measurement = computeMeasurement(
      caliper.opening,
      targetPx,
      levelConfig.toleranceMm
    );
  },
  render(ctx, state) {
    const { width, height } = canvas;
    drawPocketwatchEnvironment(ctx, width, height, state.elapsed);
    mirrorSystem.draw(ctx);
    partsManager.draw(ctx);
    hazardSystem.draw(ctx);
    caliper.draw(ctx);

    if (state.measurement) {
      drawMeasurementHUD(ctx, width, state.measurement);
    }
    scoring.drawHUD(ctx, width);
    if (scoring.level >= 2) {
      drawLevelTwoOverlay(ctx, width, height, caliper);
    } else {
      drawLevelOneOverlay(ctx, width, height);
    }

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

  const levelConfig = scoring.level >= 2 ? LEVEL_TWO_CONFIG : LEVEL_ONE_CONFIG;
  const result = computeMeasurement(
    caliper.opening,
    activePart.widthPx,
    levelConfig.toleranceMm
  );
  if (result.isWithinTolerance) {
    activePart.status = "sorted";
    scoring.recordCorrect(result.absErrorMm);
  } else {
    activePart.status = "rejected";
    scoring.recordIncorrect(result.absErrorMm);
  }
});

engine.start();
