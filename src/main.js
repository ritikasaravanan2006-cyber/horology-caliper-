import { GameEngine, GAME_STATES } from "./engine.js";
import { drawPocketwatchEnvironment } from "./environment.js";
import { VernierCaliper } from "./caliper.js";
import {
  computeMeasurement,
  drawMeasurementHUD,
  generateTargetWidth,
} from "./measurement.js";

const canvas = document.getElementById("gameCanvas");
const caliper = new VernierCaliper(canvas.width / 2, canvas.height / 2 + 12);
caliper.attachInput(canvas);

let targetWidthPx = generateTargetWidth(caliper.minOpening, caliper.maxOpening);

const engine = new GameEngine(canvas, {
  update(dt, state) {
    caliper.update(dt);
    state.measurement = computeMeasurement(caliper.opening, targetWidthPx);
  },
  render(ctx, state) {
    const { width, height } = canvas;
    drawPocketwatchEnvironment(ctx, width, height, state.elapsed);
    caliper.draw(ctx);

    if (state.measurement) {
      drawMeasurementHUD(ctx, width, state.measurement);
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

engine.start();
