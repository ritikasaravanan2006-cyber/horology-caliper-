const PALETTES = {
  brass: {
    highlight: "#f3d794",
    mid: "#ba8b42",
    shadow: "#593d16",
    edge: "#36230a",
  },
  copper: {
    highlight: "#e8aa82",
    mid: "#a15e3a",
    shadow: "#4d2815",
    edge: "#2e160a",
  },
  bronze: {
    highlight: "#d9c29c",
    mid: "#87714c",
    shadow: "#423520",
    edge: "#241c10",
  },
};

/**
 * Draws a single procedural toothed gear with spokes and axle.
 */
function drawGear(ctx, x, y, pitchRadius, teeth, rotation, palette, spokeCount = 5) {
  const addendum = pitchRadius * 0.12;
  const dedendum = pitchRadius * 0.11;
  const outerRadius = pitchRadius + addendum;
  const rootRadius = pitchRadius - dedendum;
  const holeRadius = pitchRadius * 0.22;
  const step = (Math.PI * 2) / teeth;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.8;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) ctx.moveTo(p0x, p0y);
    else ctx.lineTo(p0x, p0y);

    ctx.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    ctx.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    ctx.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    ctx.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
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
  ctx.fillStyle = "rgba(12, 11, 18, 0.72)";
  for (let s = 0; s < spokeCount; s++) {
    const sa0 = (s * Math.PI * 2) / spokeCount + 0.14;
    const sa1 = ((s + 1) * Math.PI * 2) / spokeCount - 0.14;
    ctx.beginPath();
    ctx.arc(0, 0, rootRadius * 0.74, sa0, sa1);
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

/**
 * Renders a mathematically meshed train of rotating mechanical gears.
 * Each child gear's angular velocity is derived from its parent's tooth ratio.
 */
export function drawAnimatedGears(ctx, cx, cy, elapsed) {
  const moduleSize = 3.2;
  const baseSpeed = 0.28;

  // Primary drive gear
  const g1 = {
    x: cx - 42,
    y: cy - 18,
    teeth: 18,
    radius: (18 * moduleSize) / 2,
    speed: baseSpeed,
    phase: 0,
    palette: PALETTES.brass,
    spokes: 6,
  };

  // Meshed gear 2 (upper right of g1)
  const angle12 = -0.35;
  const g2Teeth = 14;
  const g2Radius = (g2Teeth * moduleSize) / 2;
  const dist12 = g1.radius + g2Radius;
  const g2 = {
    x: g1.x + Math.cos(angle12) * dist12,
    y: g1.y + Math.sin(angle12) * dist12,
    teeth: g2Teeth,
    radius: g2Radius,
    speed: -g1.speed * (g1.teeth / g2Teeth),
    phase: Math.PI / g2Teeth,
    palette: PALETTES.copper,
    spokes: 5,
  };

  // Meshed gear 3 (lower right of g2)
  const angle23 = 1.25;
  const g3Teeth = 20;
  const g3Radius = (g3Teeth * moduleSize) / 2;
  const dist23 = g2.radius + g3Radius;
  const g3 = {
    x: g2.x + Math.cos(angle23) * dist23,
    y: g2.y + Math.sin(angle23) * dist23,
    teeth: g3Teeth,
    radius: g3Radius,
    speed: -g2.speed * (g2.teeth / g3Teeth),
    phase: Math.PI / g3Teeth,
    palette: PALETTES.brass,
    spokes: 6,
  };

  // Meshed gear 4 (lower left of g1)
  const angle14 = 2.15;
  const g4Teeth = 12;
  const g4Radius = (g4Teeth * moduleSize) / 2;
  const dist14 = g1.radius + g4Radius;
  const g4 = {
    x: g1.x + Math.cos(angle14) * dist14,
    y: g1.y + Math.sin(angle14) * dist14,
    teeth: g4Teeth,
    radius: g4Radius,
    speed: -g1.speed * (g1.teeth / g4Teeth),
    phase: Math.PI / g4Teeth,
    palette: PALETTES.bronze,
    spokes: 4,
  };

  // Meshed gear 5 (below g4)
  const angle45 = 0.65;
  const g5Teeth = 16;
  const g5Radius = (g5Teeth * moduleSize) / 2;
  const dist45 = g4.radius + g5Radius;
  const g5 = {
    x: g4.x + Math.cos(angle45) * dist45,
    y: g4.y + Math.sin(angle45) * dist45,
    teeth: g5Teeth,
    radius: g5Radius,
    speed: -g4.speed * (g4.teeth / g5Teeth),
    phase: Math.PI / g5Teeth,
    palette: PALETTES.copper,
    spokes: 5,
  };

  const gears = [g1, g2, g3, g4, g5];

  for (const g of gears) {
    const rotation = elapsed * g.speed + g.phase;
    drawGear(ctx, g.x, g.y, g.radius, g.teeth, rotation, g.palette, g.spokes);
  }
}
