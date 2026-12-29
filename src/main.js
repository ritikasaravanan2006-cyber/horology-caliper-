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

  // Background
  ctx.fillStyle = "#1b1815";
  ctx.fillRect(0, 0, width, height);

  // Subtle brass border inset
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, width - 32, height - 32);

  // Center dial motif
  const cx = width / 2;
  const cy = height / 2;
  const radius = 90;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating second hand
  const angle = state.elapsed * 0.8;
  ctx.rotate(angle);
  ctx.strokeStyle = "#e8dcc4";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -radius + 12);
  ctx.stroke();
  ctx.restore();

  // Title text
  ctx.fillStyle = "#e8dcc4";
  ctx.font = "28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("HOROLOGY CALIPER", cx, cy - radius - 32);

  ctx.fillStyle = "#a8987a";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("Canvas Initialized", cx, cy + radius + 36);

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
