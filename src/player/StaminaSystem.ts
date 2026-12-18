export class StaminaSystem {
  public current = 100;
  public max = 100;
  public exhausted = false;
  private regenDelay = 0;

  update(dt: number, isSprinting: boolean, isMoving: boolean): void {
    if (isSprinting && isMoving && !this.exhausted) {
      this.current -= 26 * dt;
      if (this.current <= 0) {
        this.current = 0;
        this.exhausted = true;
        this.regenDelay = 1.6;
      }
    } else {
      if (this.regenDelay > 0) {
        this.regenDelay -= dt;
      } else {
        const rate = isMoving ? 14 : 22;
        this.current = Math.min(this.max, this.current + rate * dt);
        if (this.exhausted && this.current >= 28) {
          this.exhausted = false;
        }
      }
    }
  }

  canSprint(): boolean {
    return !this.exhausted && this.current > 2;
  }

  boostRecover(amount = 45): void {
    this.current = Math.min(this.max, this.current + amount);
    this.exhausted = false;
    this.regenDelay = 0;
  }
}
