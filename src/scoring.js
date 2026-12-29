export class ScoringSystem {
  constructor(partsPerLevel = 5, maxLives = 3) {
    this.partsPerLevel = partsPerLevel;
    this.maxLives = maxLives;
    this.reset();
  }

  reset() {
    this.score = 0;
    this.sortedCount = 0;
    this.rejectedCount = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.level = 1;
    this.lives = this.maxLives;
    this.feedback = {
      text: "",
      subtext: "",
      color: "#f3d794",
      timer: 0,
    };
  }

  get totalAttempts() {
    return this.sortedCount + this.rejectedCount;
  }

  get accuracyPercent() {
    if (this.totalAttempts === 0) return 100;
    return Math.round((this.sortedCount / this.totalAttempts) * 100);
  }

  get levelProgress() {
    return this.sortedCount % this.partsPerLevel;
  }

  get isGameOver() {
    return this.lives <= 0;
  }

  recordCorrect(absErrorMm) {
    this.sortedCount += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) {
      this.bestStreak = this.streak;
    }

    const precisionBonus = Math.max(0, Math.round((1 - absErrorMm) * 50));
    const streakBonus = (this.streak - 1) * 15;
    const points = 100 + precisionBonus + streakBonus;
    this.score += points;

    const newLevel = Math.floor(this.sortedCount / this.partsPerLevel) + 1;
    const leveledUp = newLevel > this.level;
    this.level = newLevel;

    this.feedback = {
      text: leveledUp ? `LEVEL ${this.level}! +${points}` : `CORRECT! +${points}`,
      subtext: `Error: ${absErrorMm.toFixed(1)} mm  |  Streak: ${this.streak}`,
      color: "#6bcf7f",
      timer: 1.6,
    };

    return points;
  }

  recordIncorrect(absErrorMm) {
    this.rejectedCount += 1;
    this.streak = 0;

    this.feedback = {
      text: "OUT OF TOLERANCE",
      subtext: `Error: ${absErrorMm.toFixed(1)} mm  |  Streak reset`,
      color: "#f08a8a",
      timer: 1.6,
    };
  }

  recordHazardHit(penalty = 50) {
    this.score = Math.max(0, this.score - penalty);
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);

    this.feedback = {
      text: this.lives <= 0 ? "ALL LIVES LOST!" : `MAINSPRING HIT! -${penalty}`,
      subtext: this.lives <= 0 ? "Game Over" : `${this.lives} ${this.lives === 1 ? "life" : "lives"} remaining`,
      color: "#f08a8a",
      timer: 1.5,
    };

    return this.isGameOver;
  }

  update(dt) {
    if (this.feedback.timer > 0) {
      this.feedback.timer = Math.max(0, this.feedback.timer - dt);
    }
  }

  drawHUD(ctx, canvasWidth) {
    ctx.save();

    // Left: Score, Level, Streak
    ctx.textAlign = "left";
    ctx.fillStyle = "#f3d794";
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(`SCORE: ${this.score}`, 22, 34);

    ctx.fillStyle = "#a8987a";
    ctx.font = "12px Georgia, serif";
    ctx.fillText(`LVL ${this.level}  |  STREAK: ${this.streak}`, 22, 54);

    // Lives indicator
    for (let i = 0; i < this.maxLives; i++) {
      const lx = 28 + i * 20;
      const ly = 72;
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0, Math.PI * 2);
      ctx.fillStyle = i < this.lives ? "#e06c75" : "rgba(90, 75, 65, 0.4)";
      ctx.fill();
      ctx.strokeStyle = i < this.lives ? "#f5da9c" : "#593d16";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Right: Sorting Progress Bar & Accuracy
    const barW = 140;
    const barH = 10;
    const barX = canvasWidth - barW - 22;
    const barY = 40;
    const progressRatio = this.levelProgress / this.partsPerLevel;

    ctx.textAlign = "right";
    ctx.fillStyle = "#a8987a";
    ctx.font = "12px Georgia, serif";
    ctx.fillText(
      `PROGRESS ${this.levelProgress}/${this.partsPerLevel}  (${this.accuracyPercent}%)`,
      canvasWidth - 22,
      32
    );

    ctx.fillStyle = "rgba(14, 13, 20, 0.85)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = "#c9a86a";
    ctx.fillRect(barX, barY, barW * progressRatio, barH);
    ctx.strokeStyle = "#8a6d3b";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(barX, barY, barW, barH);

    // Feedback banner
    if (this.feedback.timer > 0 && this.feedback.text) {
      ctx.globalAlpha = Math.min(1, this.feedback.timer * 2);
      ctx.textAlign = "center";
      ctx.fillStyle = this.feedback.color;
      ctx.font = "bold 20px Georgia, serif";
      ctx.fillText(this.feedback.text, canvasWidth / 2, 102);

      if (this.feedback.subtext) {
        ctx.fillStyle = "#e8dcc4";
        ctx.font = "12px Georgia, serif";
        ctx.fillText(this.feedback.subtext, canvasWidth / 2, 120);
      }
    }

    ctx.restore();
  }
}
