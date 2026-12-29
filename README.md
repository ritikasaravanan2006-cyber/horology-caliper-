# Horology Caliper

A steampunk-inspired HTML5 Canvas precision measurement and sorting game set inside an animated cosmic pocketwatch.

## Features

- **Steampunk Pocketwatch Environment**: Deep-space nebula backdrop, twinkling starfield, metallic brass bezel with rivets, and mathematically meshed rotating gears.
- **Two-Node Adjustable Vernier Caliper**: Graduated steel beam with fixed and sliding brass jaws and live millimeter readout.
- **Two Progressive Levels**:
  - **Level 1 (Apprentice Bench)**: Beginner-friendly part speeds, `±1.5 mm` tolerance, and no active hazards.
  - **Level 2 (Master Horologist)**: Tighter `±0.7 mm` tolerance, 3-node caliper reference indicator, faster incoming parts, and slipping mainspring coil hazards.
- **Interactive Mirror Panels**: Brass-framed mirrors with toggle switches that rotate exactly `45°` per activation.
- **Audio & Visual Effects**: Web Audio API synthesized mechanical sound effects, particle bursts, and screen-flash transitions.
- **Full Game State Loop**: Start menu, active gameplay, pause, victory screen, game-over screen, and instant restart.

## Controls

| Input | Action |
| --- | --- |
| `Arrow Keys` | Move caliper across the dial |
| `Q` / `E`, `A` / `D`, `[` / `]`, `Scroll`, or `Drag` | Adjust vernier caliper jaws |
| `Shift` (held) | Faster jaw adjustment |
| `SPACE` | Measure & sort the active incoming part |
| `1` / `2` or `Click Switch` | Rotate mirror panels by `45°` |
| `Enter` | Start game from the title menu |
| `R` | Restart from Victory or Game Over screen |

## Running Locally

Because the project uses ES modules (`type="module"`), serve it over a local HTTP server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/` in your browser.
