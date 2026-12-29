import { GameEngine, GAME_STATES } from "./engine.js";
import { drawPocketwatchEnvironment } from "./environment.js";

const canvas = document.getElementById("gameCanvas");

const engine = new GameEngine(canvas, {
  update(dt, state) {
    // Future gameplay update logic will run here when state.status === GAME_STATES.PLAYING
    void dt;
    void state;
  },
  render(ctx, state) {
    const { width, height } = canvas;
    drawPocketwatchEnvironment(ctx, width, height, state.elapsed);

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
