import { GameEngine, GAME_STATES } from "./engine.js";
import { drawPocketwatchEnvironment } from "./environment.js";
import { VernierCaliper } from "./caliper.js";
import { computeMeasurement } from "./measurement.js";
import { drawGameHUD } from "./hud.js";
import { StartMenu } from "./menu.js";
import { drawVictoryScreen } from "./screens.js";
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

let startMenu = null;

const engine = new GameEngine(canvas, {
  update(dt, state) {
    if (state.status !== GAME_STATES.PLAYING) return;

    caliper.update(dt);
    partsManager.update(dt, state.elapsed, scoring.level);
    scoring.update(dt);
    mirrorSystem.update(dt);
    hazardSystem.update(dt, scoring.level);
    if (scoring.level >= 2 && hazardSystem.checkCaliperCollision(caliper)) {
      const gameOver = scoring.recordHazardHit(50);
      if (gameOver) {
        engine.setState(GAME_STATES.GAME_OVER);
      }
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

    if (state.status === GAME_STATES.TITLE) {
      startMenu.draw(ctx);
      return;
    }

    mirrorSystem.draw(ctx);
    partsManager.draw(ctx);
    hazardSystem.draw(ctx);
    caliper.draw(ctx);

    drawGameHUD(ctx, width, scoring, state.measurement);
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
    } else if (state.status === GAME_STATES.VICTORY) {
      drawVictoryScreen(ctx, width, height, scoring);
    } else if (state.status === GAME_STATES.GAME_OVER) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 7, 12, 0.78)";
      ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center";

      ctx.fillStyle = "#f08a8a";
      ctx.font = "bold 34px Georgia, serif";
      ctx.fillText("GAME OVER", width / 2, height / 2 - 36);

      ctx.fillStyle = "#f3d794";
      ctx.font = "18px Georgia, serif";
      ctx.fillText(
        `Final Score: ${scoring.score}  |  Level: ${scoring.level}  |  Accuracy: ${scoring.accuracyPercent}%`,
        width / 2,
        height / 2 + 4
      );

      ctx.fillStyle = "#a8987a";
      ctx.font = "14px Georgia, serif";
      ctx.fillText("Press R to Restart", width / 2, height / 2 + 42);
      ctx.restore();
    }
  },
});

window.addEventListener("keydown", (e) => {
  if (e.key === "r" || e.key === "R") {
    if (engine.state.status === GAME_STATES.GAME_OVER) {
      scoring.reset();
      partsManager.parts = [];
      partsManager.spawnPart(caliper.minOpening, caliper.maxOpening, 1);
      hazardSystem.coils = [];
      engine.setState(GAME_STATES.PLAYING);
    }
    return;
  }

  if (e.code !== "Space" || engine.state.status !== GAME_STATES.PLAYING) return;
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
    if (scoring.level > 2) {
      scoring.level = 2;
      engine.setState(GAME_STATES.VICTORY);
    }
  } else {
    activePart.status = "rejected";
    scoring.recordIncorrect(result.absErrorMm);
  }
});

startMenu = new StartMenu(canvas.width, canvas.height, () => {
  engine.setState(GAME_STATES.PLAYING);
});
startMenu.attachInput(canvas, () => engine.state.status === GAME_STATES.TITLE);

engine.start();
