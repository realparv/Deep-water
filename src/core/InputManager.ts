export class InputManager {
  private keys = new Set<string>();
  private justPressed = new Set<string>();
  public mouseDeltaX = 0;
  public mouseDeltaY = 0;
  public isPointerLocked = false;
  public sensitivity = 1.0;

  // Mobile virtual inputs
  public mobileMoveX = 0;
  public mobileMoveY = 0;
  public mobileSprint = false;
  public mobileListen = false;

  constructor(private domElement: HTMLElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (!this.isPointerLocked) return;
    this.mouseDeltaX += e.movementX * 0.0022 * this.sensitivity;
    this.mouseDeltaY += e.movementY * 0.0022 * this.sensitivity;
  };

  private onPointerLockChange = (): void => {
    this.isPointerLocked = document.pointerLockElement === this.domElement;
  };

  requestPointerLock(): void {
    if (this.isTouchDevice()) return;
    this.domElement.requestPointerLock?.();
  }

  exitPointerLock(): void {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  isTouchDevice(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  isDown(code: string): boolean {
    return this.keys.has(code);
  }

  wasJustPressed(code: string): boolean {
    return this.justPressed.has(code);
  }

  triggerVirtualKey(code: string): void {
    this.justPressed.add(code);
  }

  addTouchLook(dx: number, dy: number): void {
    this.mouseDeltaX += dx * 0.0045 * this.sensitivity;
    this.mouseDeltaY += dy * 0.0045 * this.sensitivity;
  }

  getMoveAxes(): { x: number; z: number } {
    let x = this.mobileMoveX;
    let z = this.mobileMoveY;
    if (this.isDown('KeyW') || this.isDown('ArrowUp')) z -= 1;
    if (this.isDown('KeyS') || this.isDown('ArrowDown')) z += 1;
    if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
    if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;
    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    return { x, z };
  }

  isSprinting(): boolean {
    return this.isDown('ShiftLeft') || this.isDown('ShiftRight') || this.mobileSprint;
  }

  endFrame(): void {
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.justPressed.clear();
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
  }
}
