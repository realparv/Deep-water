import { InputManager } from '../core/InputManager';
import { GameMode } from '../types';

export class MobileControls {
  private container: HTMLElement;
  private lookTouchId: number | null = null;
  private lastLookX = 0;
  private lastLookY = 0;
  private joyTouchId: number | null = null;

  constructor(private parent: HTMLElement, private input: InputManager) {
    this.container = document.createElement('div');
    this.container.className = 'mobile-controls hidden';
    this.parent.appendChild(this.container);
  }

  show(mode: GameMode, onPause: () => void): void {
    if (!this.input.isTouchDevice()) return;
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="joystick-zone" id="mob-joy">
        <div class="joystick-knob" id="mob-knob"></div>
      </div>
      <button class="mobile-pause" id="mob-pause">II</button>
      <div class="mobile-actions">
        ${
          mode === 'runner'
            ? `
          <button class="mobile-btn" id="mob-sprint">Sprint</button>
          <button class="mobile-btn" id="mob-jump">Jump</button>
          <button class="mobile-btn" id="mob-q">Speed</button>
          <button class="mobile-btn" id="mob-e">Silent</button>
        `
            : `
          <button class="mobile-btn" id="mob-listen">Listen</button>
          <button class="mobile-btn" id="mob-dash">Dash</button>
          <button class="mobile-btn" id="mob-echo">Echo</button>
          <button class="mobile-btn" id="mob-sprint">Fast</button>
        `
        }
      </div>
    `;

    this.bindJoystick();
    this.bindLook();
    this.container.querySelector('#mob-pause')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      onPause();
    });

    if (mode === 'runner') {
      this.bindTap('#mob-jump', () => this.input.triggerVirtualKey('Space'));
      this.bindTap('#mob-q', () => this.input.triggerVirtualKey('KeyQ'));
      this.bindTap('#mob-e', () => this.input.triggerVirtualKey('KeyE'));
      this.bindHold('#mob-sprint', (v) => (this.input.mobileSprint = v));
    } else {
      this.bindTap('#mob-dash', () => this.input.triggerVirtualKey('Space'));
      this.bindTap('#mob-echo', () => this.input.triggerVirtualKey('KeyQ'));
      this.bindHold('#mob-listen', (v) => (this.input.mobileListen = v));
      this.bindHold('#mob-sprint', (v) => (this.input.mobileSprint = v));
    }
  }

  hide(): void {
    this.container.classList.add('hidden');
  }

  private bindTap(selector: string, fn: () => void): void {
    this.container.querySelector(selector)?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      fn();
    });
  }

  private bindHold(selector: string, fn: (active: boolean) => void): void {
    const el = this.container.querySelector(selector);
    el?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      fn(true);
    });
    el?.addEventListener('touchend', (e) => {
      e.preventDefault();
      fn(false);
    });
  }

  private bindJoystick(): void {
    const zone = this.container.querySelector('#mob-joy') as HTMLElement;
    const knob = this.container.querySelector('#mob-knob') as HTMLElement;
    if (!zone || !knob) return;

    const updateJoy = (t: Touch) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = t.clientX - cx;
      let dy = t.clientY - cy;
      const maxR = rect.width * 0.4;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.input.mobileMoveX = dx / maxR;
      this.input.mobileMoveY = dy / maxR;
    };

    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.joyTouchId === null) {
        const t = e.changedTouches[0];
        this.joyTouchId = t.identifier;
        updateJoy(t);
      }
    });

    zone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === this.joyTouchId) updateJoy(t);
      }
    });

    const reset = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === this.joyTouchId) {
          this.joyTouchId = null;
          knob.style.transform = 'translate(0px, 0px)';
          this.input.mobileMoveX = 0;
          this.input.mobileMoveY = 0;
        }
      }
    };
    zone.addEventListener('touchend', reset);
    zone.addEventListener('touchcancel', reset);
  }

  private bindLook(): void {
    window.addEventListener('touchstart', (e) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.clientX > window.innerWidth * 0.4 && this.lookTouchId === null) {
          const target = t.target as HTMLElement;
          if (!target.closest('.mobile-actions') && !target.closest('.mobile-pause')) {
            this.lookTouchId = t.identifier;
            this.lastLookX = t.clientX;
            this.lastLookY = t.clientY;
          }
        }
      }
    });

    window.addEventListener('touchmove', (e) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === this.lookTouchId) {
          this.input.addTouchLook(t.clientX - this.lastLookX, t.clientY - this.lastLookY);
          this.lastLookX = t.clientX;
          this.lastLookY = t.clientY;
        }
      }
    });

    const endLook = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === this.lookTouchId) this.lookTouchId = null;
      }
    };
    window.addEventListener('touchend', endLook);
    window.addEventListener('touchcancel', endLook);
  }
}
