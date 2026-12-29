const STARS = Array.from({ length: 140 }, (_, i) => {
  const seed = Math.sin(i * 12.9898) * 43758.5453;
  const rx = seed - Math.floor(seed);
  const seed2 = Math.sin(i * 78.233 + 1.5) * 24634.6345;
  const ry = seed2 - Math.floor(seed2);
  const seed3 = Math.sin(i * 39.123 + 3.1) * 19432.1234;
  const rSize = seed3 - Math.floor(seed3);

  return {
    x: rx,
    y: ry,
    radius: 0.6 + rSize * 1.6,
    phase: rx * Math.PI * 2,
    speed: 0.8 + ry * 1.8,
  };
});

/**
 * Draws a procedural toothed brass gear.
 */
function drawGear(ctx, x, y, outerRadius, teeth, rotation, palette) {
  const innerRadius = outerRadius * 0.78;
  const holeRadius = outerRadius * 0.24;
  const step = (Math.PI * 2) / teeth;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * innerRadius;
    const p0y = Math.sin(a0) * innerRadius;
    if (i === 0) ctx.moveTo(p0x, p0y);
    else ctx.lineTo(p0x, p0y);

    ctx.lineTo(Math.cos(a1) * innerRadius, Math.sin(a1) * innerRadius);
    ctx.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    ctx.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    ctx.lineTo(Math.cos(a4) * innerRadius, Math.sin(a4) * innerRadius);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(
    -outerRadius * 0.25,
    -outerRadius * 0.25,
    outerRadius * 0.1,
    0,
    0,
    outerRadius
  );
  grad.addColorStop(0, palette.highlight);
  grad.addColorStop(0.55, palette.mid);
  grad.addColorStop(1, palette.shadow);

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = palette.edge;
  ctx.stroke();

  // Inner cutout spokes
  const spokeCount = 5;
  ctx.fillStyle = "rgba(12, 11, 18, 0.72)";
  for (let s = 0; s < spokeCount; s++) {
    const sa0 = (s * Math.PI * 2) / spokeCount + 0.14;
    const sa1 = ((s + 1) * Math.PI * 2) / spokeCount - 0.14;
    ctx.beginPath();
    ctx.arc(0, 0, innerRadius * 0.72, sa0, sa1);
    ctx.arc(0, 0, holeRadius * 1.45, sa1, sa0, true);
    ctx.closePath();
    ctx.fill();
  }

  // Center axle
  ctx.beginPath();
  ctx.arc(0, 0, holeRadius, 0, Math.PI * 2);
  ctx.fillStyle = palette.shadow;
  ctx.fill();
  ctx.strokeStyle = palette.highlight;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

function drawSpaceBackdrop(ctx, width, height, elapsed) {
  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    40,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.75
  );
  bgGrad.addColorStop(0, "#191c30");
  bgGrad.addColorStop(0.55, "#0d0f1a");
  bgGrad.addColorStop(1, "#06070c");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle nebula clouds
  const nebulae = [
    { x: width * 0.22, y: height * 0.28, r: 220, color: "rgba(92, 62, 140, 0.16)" },
    { x: width * 0.78, y: height * 0.7, r: 250, color: "rgba(40, 105, 138, 0.14)" },
    { x: width * 0.5, y: height * 0.5, r: 290, color: "rgba(184, 128, 54, 0.08)" },
  ];
  for (const n of nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
    g.addColorStop(0, n.color);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  // Twinkling stars
  for (const star of STARS) {
    const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * star.speed + star.phase));
    ctx.fillStyle = `rgba(235, 240, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPocketwatchCrown(ctx, cx, cy, outerRadius) {
  const stemWidth = 28;
  const stemHeight = 26;
  const crownTopY = cy - outerRadius - stemHeight;

  ctx.save();

  // Bow (top ring)
  ctx.beginPath();
  ctx.arc(cx, crownTopY - 14, 22, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  const bowGrad = ctx.createLinearGradient(cx - 24, crownTopY - 36, cx + 24, crownTopY + 8);
  bowGrad.addColorStop(0, "#f3d799");
  bowGrad.addColorStop(0.5, "#b38742");
  bowGrad.addColorStop(1, "#5e4119");
  ctx.strokeStyle = bowGrad;
  ctx.stroke();

  // Winding stem neck
  const stemGrad = ctx.createLinearGradient(cx - stemWidth / 2, 0, cx + stemWidth / 2, 0);
  stemGrad.addColorStop(0, "#5c3f18");
  stemGrad.addColorStop(0.35, "#e6c37a");
  stemGrad.addColorStop(0.65, "#b88a44");
  stemGrad.addColorStop(1, "#4a3212");

  ctx.fillStyle = stemGrad;
  ctx.fillRect(cx - stemWidth / 2, crownTopY, stemWidth, stemHeight + 6);
  ctx.strokeStyle = "#3a260c";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - stemWidth / 2, crownTopY, stemWidth, stemHeight + 6);

  // Knurled crown cap
  ctx.fillStyle = stemGrad;
  ctx.fillRect(cx - 20, crownTopY - 8, 40, 12);
  ctx.strokeRect(cx - 20, crownTopY - 8, 40, 12);

  ctx.restore();
}

/**
 * Renders the steampunk pocketwatch background with brass texture,
 * mechanical gears, and a space-inspired atmosphere.
 */
export function drawPocketwatchEnvironment(ctx, width, height, elapsed) {
  drawSpaceBackdrop(ctx, width, height, elapsed);

  const cx = width / 2;
  const cy = height / 2 + 12;
  const outerRadius = Math.min(width, height) * 0.41;
  const bezelInnerRadius = outerRadius * 0.87;

  drawPocketwatchCrown(ctx, cx, cy, outerRadius);

  // Outer brass case shadow
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerRadius + 6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.fill();
  ctx.restore();

  // Outer brass bezel with metallic gradient
  const bezelGrad = ctx.createLinearGradient(
    cx - outerRadius,
    cy - outerRadius,
    cx + outerRadius,
    cy + outerRadius
  );
  bezelGrad.addColorStop(0, "#f5da9c");
  bezelGrad.addColorStop(0.28, "#c29248");
  bezelGrad.addColorStop(0.6, "#785422");
  bezelGrad.addColorStop(0.85, "#cfa259");
  bezelGrad.addColorStop(1, "#4a3212");

  ctx.beginPath();
  ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
  ctx.fillStyle = bezelGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#36230a";
  ctx.stroke();

  // Bezel rivets
  const rivetCount = 12;
  for (let i = 0; i < rivetCount; i++) {
    const a = (i * Math.PI * 2) / rivetCount;
    const rx = cx + Math.cos(a) * (outerRadius * 0.935);
    const ry = cy + Math.sin(a) * (outerRadius * 0.935);
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = "#f2d694";
    ctx.fill();
    ctx.strokeStyle = "#4d3414";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Inner dial recess (cosmic dark brass)
  const dialGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, bezelInnerRadius);
  dialGrad.addColorStop(0, "#1c1a24");
  dialGrad.addColorStop(0.7, "#141219");
  dialGrad.addColorStop(1, "#0b0a0f");

  ctx.beginPath();
  ctx.arc(cx, cy, bezelInnerRadius, 0, Math.PI * 2);
  ctx.fillStyle = dialGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#5c4019";
  ctx.stroke();

  // Clip mechanical gears inside the dial
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, bezelInnerRadius - 2, 0, Math.PI * 2);
  ctx.clip();

  const brassPalette = {
    highlight: "#f0cf85",
    mid: "#b5853e",
    shadow: "#593d16",
    edge: "#36230a",
  };
  const copperPalette = {
    highlight: "#e5a67e",
    mid: "#9e5c38",
    shadow: "#4d2815",
    edge: "#2e160a",
  };

  drawGear(ctx, cx - 72, cy - 42, 58, 16, elapsed * 0.25, brassPalette);
  drawGear(ctx, cx + 68, cy - 36, 46, 12, -elapsed * 0.33, copperPalette);
  drawGear(ctx, cx + 10, cy + 68, 64, 18, elapsed * 0.22, brassPalette);
  drawGear(ctx, cx - 82, cy + 64, 34, 10, -elapsed * 0.4, copperPalette);

  ctx.restore();

  // Subtle brushed-brass tick ring
  const tickOuter = bezelInnerRadius - 8;
  const tickInner = bezelInnerRadius - 18;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI * 2) / 60;
    const isHour = i % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (isHour ? tickInner - 4 : tickInner), Math.sin(a) * (isHour ? tickInner - 4 : tickInner));
    ctx.lineTo(Math.cos(a) * tickOuter, Math.sin(a) * tickOuter);
    ctx.strokeStyle = isHour ? "#e8c882" : "rgba(201, 168, 106, 0.45)";
    ctx.lineWidth = isHour ? 2 : 1;
    ctx.stroke();
  }
  ctx.restore();
}
