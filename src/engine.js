export const GAME_STATES = Object.freeze({
  TITLE: "title",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameover",
  VICTORY: "victory",
});

export class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ update?: (dt: number, state: object) => void, render?: (ctx: CanvasRenderingContext2D, state: object) => void }} callbacks
   */
  constructor(canvas, { update, render } = {}) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context could not be initialized.");
    }

    this.canvas = canvas;
    this.ctx = ctx;
    this.onUpdate = update ?? (() => {});
    this.onRender = render ?? (() => {});

    this.rafId = null;
    this.lastTime = 0;

    this.state = {
      status: GAME_STATES.TITLE,
      elapsed: 0,
      score: 0,
      level: 1,
    };

    this._loop = this._loop.bind(this);
  }

  setState(nextStatus) {
    if (!Object.values(GAME_STATES).includes(nextStatus)) {
      throw new Error(`Invalid game state: ${nextStatus}`);
    }
    this.state.status = nextStatus;
  }

  reset() {
    this.state.elapsed = 0;
    this.state.score = 0;
    this.state.level = 1;
    this.state.status = GAME_STATES.TITLE;
  }

  start() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    if (this.rafId === null) return;
    cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  pause() {
    if (this.state.status === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.PAUSED);
    }
  }

  resume() {
    if (this.state.status === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
  }

  _loop(now) {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Number.isFinite(rawDt) ? Math.min(Math.max(rawDt, 0), 0.05) : 0;

    if (this.state.status !== GAME_STATES.PAUSED) {
      this.state.elapsed += dt;
      this.onUpdate(dt, this.state);
    }

    this.onRender(this.ctx, this.state);
    this.rafId = requestAnimationFrame(this._loop);
  }
}
