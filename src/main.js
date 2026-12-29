import { drawPocketwatchEnvironment } from "./environment.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

if (!ctx) {
  throw new Error("2D canvas context could not be initialized.");
}

const state = {
  lastTime: 0,
  elapsed: 0,
};

function render(time) {
  const dt = (time - state.lastTime) / 1000;
  state.lastTime = time;
  if (Number.isFinite(dt)) {
    state.elapsed += dt;
  }

  const { width, height } = canvas;

  drawPocketwatchEnvironment(ctx, width, height, state.elapsed);

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
