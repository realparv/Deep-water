import { GameMode, GameSettings, GraphicsQuality, SaveData } from '../types';
import { LEVELS } from '../gameplay/LevelManager';

export interface UIActions {
  onPlayQuick: () => void;
  onPlayDaily: () => void;
  onSelectMode: (mode: GameMode, levelId: number) => void;
  onResume: () => void;
  onRestartCheckpoint: () => void;
  onRestartLevel: () => void;
  onMainMenu: () => void;
  onNextLevel: () => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onRequestPointerLock: () => void;
}

export class UIManager {
  private root: HTMLElement;
  private hudEl: HTMLElement;
  private modalEl: HTMLElement;

  constructor(root: HTMLElement, private actions: UIActions) {
    this.root = root;
    this.hudEl = document.createElement('div');
    this.modalEl = document.createElement('div');
    this.root.appendChild(this.hudEl);
    this.root.appendChild(this.modalEl);
  }

  clearAll(): void {
    this.hudEl.innerHTML = '';
    this.modalEl.innerHTML = '';
  }

  showMainMenu(save: SaveData): void {
    this.hudEl.innerHTML = '';
    const todayKey = new Date().toISOString().slice(0, 10);
    const doneToday = save.lastDailyDate === todayKey;
    const streak = save.dailyStreak || 0;
    const dailyLabel = doneToday
      ? `Daily Complete ✓ (Streak: ${streak})`
      : `Daily Challenge (Streak: ${streak})`;
    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="game-title">DEEP WATER</div>
        <div class="game-subtitle">Indoor Pool Horror Survival</div>
        <div class="menu-buttons">
          <button class="btn btn-primary" id="btn-play">Play</button>
          <button class="btn" id="btn-daily">${dailyLabel}</button>
          <button class="btn" id="btn-modes">Select Mode</button>
          <button class="btn" id="btn-levels">Levels (${save.unlockedLevel}/${LEVELS.length})</button>
          <button class="btn" id="btn-settings">Settings</button>
        </div>
      </div>
    `;
    this.modalEl.querySelector('#btn-play')?.addEventListener('click', () => this.actions.onPlayQuick());
    this.modalEl.querySelector('#btn-daily')?.addEventListener('click', () => this.actions.onPlayDaily());
    this.modalEl.querySelector('#btn-modes')?.addEventListener('click', () => this.showModeSelect(save));
    this.modalEl.querySelector('#btn-levels')?.addEventListener('click', () => this.showLevelSelect(save, 'runner'));
    this.modalEl.querySelector('#btn-settings')?.addEventListener('click', () =>
      this.showSettings(save.settings, () => this.showMainMenu(save))
    );
  }

  showModeSelect(save: SaveData): void {
    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="modal-title">Select Game Mode</div>
        <div class="mode-grid">
          <div class="mode-card" id="mode-runner">
            <div class="mode-badge">Mode A — Survival Parkour</div>
            <div class="mode-title">RUNNER — ESCAPE</div>
            <div class="mode-desc">
              Cross unstable pool tiles, manage your stamina, avoid making splashes, and escape the underwater creature.
            </div>
          </div>
          <div class="mode-card monster-card" id="mode-monster">
            <div class="mode-badge">Mode B — Predator Hunt</div>
            <div class="mode-title">MONSTER — HUNT</div>
            <div class="mode-desc">
              Swim freely beneath the surface, use Echo pulses and Listening to track the AI runner, and dash to capture.
            </div>
          </div>
        </div>
        <button class="btn" id="btn-back">Back</button>
      </div>
    `;
    this.modalEl.querySelector('#mode-runner')?.addEventListener('click', () => this.showLevelSelect(save, 'runner'));
    this.modalEl.querySelector('#mode-monster')?.addEventListener('click', () => this.showLevelSelect(save, 'monster'));
    this.modalEl.querySelector('#btn-back')?.addEventListener('click', () => this.showMainMenu(save));
  }

  showLevelSelect(save: SaveData, mode: GameMode): void {
    const cards = LEVELS.map((lvl) => {
      const locked = mode === 'runner' && lvl.id > save.unlockedLevel;
      const best = save.bestTimes[lvl.id];
      return `
        <div class="level-card ${locked ? 'locked' : ''}" data-level="${lvl.id}">
          <div class="level-num">LEVEL ${lvl.id}</div>
          <div class="level-name">${lvl.name}</div>
          <div class="level-meta">${locked ? 'Locked' : best ? `Best: ${best.toFixed(1)}s` : 'Ready'}</div>
        </div>
      `;
    }).join('');

    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="modal-title">${mode === 'runner' ? 'Runner — Select Level' : 'Monster — Select Pool'}</div>
        <div class="level-grid">${cards}</div>
        <button class="btn" id="btn-back">Back</button>
      </div>
    `;

    this.modalEl.querySelectorAll('.level-card:not(.locked)').forEach((el) => {
      el.addEventListener('click', () => {
        const id = Number((el as HTMLElement).dataset.level);
        this.actions.onSelectMode(mode, id);
      });
    });
    this.modalEl.querySelector('#btn-back')?.addEventListener('click', () => this.showMainMenu(save));
  }

  showHUD(mode: GameMode, levelId: number, levelName: string): void {
    this.modalEl.innerHTML = '';
    this.hudEl.innerHTML = `
      <div class="warning-vignette" id="hud-vignette"></div>
      <div class="underwater-tint" id="hud-underwater"></div>
      <div class="crosshair"></div>
      <div class="hud-overlay">
        <div class="hud-top">
          <div class="hud-box">
            <div class="hud-label">Level ${levelId}</div>
            <div class="hud-value">${levelName}</div>
          </div>
          <div class="hud-box">
            <div class="hud-label">Objective</div>
            <div class="hud-value" id="hud-objective">${
              mode === 'runner' ? 'Reach the illuminated exit' : 'Hunt and capture the runner'
            }</div>
          </div>
        </div>
        <div class="prompt-banner hidden" id="hud-prompt"></div>
        <div class="hud-bottom">
          ${
            mode === 'runner'
              ? `
            <div class="hud-box stamina-container">
              <div class="hud-label">Stamina</div>
              <div class="stamina-bar-bg"><div class="stamina-bar-fill" id="hud-stamina"></div></div>
            </div>
            <div class="abilities-row">
              <div class="ability-slot ready" id="ab-q">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                <div class="ability-key">Q</div><div class="ability-name">Speed</div><div class="ability-cd hidden"></div>
              </div>
              <div class="ability-slot ready" id="ab-e">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                <div class="ability-key">E</div><div class="ability-name">Silent</div><div class="ability-cd hidden"></div>
              </div>
              <div class="ability-slot ready" id="ab-r">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                <div class="ability-key">R</div><div class="ability-name">Recover</div><div class="ability-cd hidden"></div>
              </div>
            </div>
          `
              : `
            <div class="hud-box">
              <div class="hud-label">Runner Status</div>
              <div class="hud-value" id="hud-runner-dist">Tracking...</div>
            </div>
            <div class="abilities-row">
              <div class="ability-slot ready" id="ab-q"><div class="ability-key">Q</div><div class="ability-name">Echo</div><div class="ability-cd hidden"></div></div>
              <div class="ability-slot ready" id="ab-e"><div class="ability-key">E</div><div class="ability-name">Listen</div><div class="ability-cd hidden"></div></div>
              <div class="ability-slot ready" id="ab-space"><div class="ability-key">SPC</div><div class="ability-name">Dash</div><div class="ability-cd hidden"></div></div>
            </div>
          `
          }
        </div>
      </div>
    `;
  }

  updateRunnerHUD(
    stamina: number,
    exhausted: boolean,
    underwater: boolean,
    monsterDist: number,
    canClimb: boolean,
    qCd: number,
    eCd: number,
    rCd: number
  ): void {
    const bar = this.hudEl.querySelector('#hud-stamina') as HTMLElement | null;
    if (bar) {
      bar.style.width = `${Math.max(0, Math.min(100, stamina))}%`;
      bar.classList.toggle('exhausted', exhausted);
    }
    const uw = this.hudEl.querySelector('#hud-underwater') as HTMLElement | null;
    if (uw) uw.style.opacity = underwater ? '1' : '0';

    const vig = this.hudEl.querySelector('#hud-vignette') as HTMLElement | null;
    if (vig) {
      const danger = Math.max(0, Math.min(1, 1 - (monsterDist - 3) / 14));
      vig.style.boxShadow = `inset 0 0 120px rgba(230, 57, 70, ${danger * 0.75})`;
    }

    const prompt = this.hudEl.querySelector('#hud-prompt') as HTMLElement | null;
    if (prompt) {
      if (canClimb) {
        prompt.textContent = 'Press SPACE to Climb Out';
        prompt.classList.remove('hidden');
      } else {
        prompt.classList.add('hidden');
      }
    }

    this.updateCooldown('#ab-q', qCd);
    this.updateCooldown('#ab-e', eCd);
    this.updateCooldown('#ab-r', rCd);
  }

  updateMonsterHUD(
    underwater: boolean,
    echoCd: number,
    dashCd: number,
    listening: boolean,
    echoRevealed: boolean,
    runnerDist: number
  ): void {
    const uw = this.hudEl.querySelector('#hud-underwater') as HTMLElement | null;
    if (uw) uw.style.opacity = underwater ? '0.8' : '0';

    const distEl = this.hudEl.querySelector('#hud-runner-dist');
    if (distEl) {
      if (echoRevealed) {
        distEl.textContent = `REVEALED (${runnerDist.toFixed(1)}m)`;
      } else if (listening) {
        distEl.textContent = `Listening... (${runnerDist.toFixed(0)}m)`;
      } else {
        distEl.textContent = 'Use Echo (Q) or Listen (E)';
      }
    }

    this.updateCooldown('#ab-q', echoCd);
    this.updateCooldown('#ab-space', dashCd);
  }

  private updateCooldown(selector: string, cd: number): void {
    const slot = this.hudEl.querySelector(selector);
    if (!slot) return;
    const cdEl = slot.querySelector('.ability-cd') as HTMLElement;
    if (cd > 0.05) {
      cdEl.classList.remove('hidden');
      cdEl.textContent = Math.ceil(cd).toString();
      slot.classList.remove('ready');
    } else {
      cdEl.classList.add('hidden');
      slot.classList.add('ready');
    }
  }

  showPauseMenu(settings: GameSettings): void {
    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="modal-panel">
          <div class="modal-title">Paused</div>
          <div class="menu-buttons" style="width: 100%;">
            <button class="btn btn-primary" id="btn-resume">Resume</button>
            <button class="btn" id="btn-cp">Restart Checkpoint</button>
            <button class="btn" id="btn-restart">Restart Level</button>
            <button class="btn" id="btn-settings">Settings</button>
            <button class="btn btn-danger" id="btn-menu">Main Menu</button>
          </div>
        </div>
      </div>
    `;
    this.modalEl.querySelector('#btn-resume')?.addEventListener('click', () => {
      this.actions.onRequestPointerLock();
      this.actions.onResume();
    });
    this.modalEl.querySelector('#btn-cp')?.addEventListener('click', () => this.actions.onRestartCheckpoint());
    this.modalEl.querySelector('#btn-restart')?.addEventListener('click', () => this.actions.onRestartLevel());
    this.modalEl.querySelector('#btn-settings')?.addEventListener('click', () =>
      this.showSettings(settings, () => this.showPauseMenu(settings))
    );
    this.modalEl.querySelector('#btn-menu')?.addEventListener('click', () => this.actions.onMainMenu());
  }

  showSettings(settings: GameSettings, onBack: () => void): void {
    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="modal-panel">
          <div class="modal-title">Settings</div>
          <div class="setting-row">
            <label>Master Volume</label>
            <input type="range" id="set-master" min="0" max="1" step="0.05" value="${settings.masterVolume}" />
          </div>
          <div class="setting-row">
            <label>Music Volume</label>
            <input type="range" id="set-music" min="0" max="1" step="0.05" value="${settings.musicVolume}" />
          </div>
          <div class="setting-row">
            <label>SFX Volume</label>
            <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${settings.sfxVolume}" />
          </div>
          <div class="setting-row">
            <label>Mouse Sensitivity</label>
            <input type="range" id="set-sens" min="0.3" max="2.5" step="0.1" value="${settings.mouseSensitivity}" />
          </div>
          <div class="setting-row">
            <label>Graphics Quality</label>
            <select id="set-qual">
              <option value="LOW" ${settings.graphicsQuality === 'LOW' ? 'selected' : ''}>LOW</option>
              <option value="MEDIUM" ${settings.graphicsQuality === 'MEDIUM' ? 'selected' : ''}>MEDIUM</option>
              <option value="HIGH" ${settings.graphicsQuality === 'HIGH' ? 'selected' : ''}>HIGH</option>
            </select>
          </div>
          <button class="btn btn-primary" style="width: 100%; margin-top: 12px;" id="btn-back">Back</button>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#set-master')?.addEventListener('input', (e) => {
      this.actions.onUpdateSettings({ masterVolume: Number((e.target as HTMLInputElement).value) });
    });
    this.modalEl.querySelector('#set-music')?.addEventListener('input', (e) => {
      this.actions.onUpdateSettings({ musicVolume: Number((e.target as HTMLInputElement).value) });
    });
    this.modalEl.querySelector('#set-sfx')?.addEventListener('input', (e) => {
      this.actions.onUpdateSettings({ sfxVolume: Number((e.target as HTMLInputElement).value) });
    });
    this.modalEl.querySelector('#set-sens')?.addEventListener('input', (e) => {
      this.actions.onUpdateSettings({ mouseSensitivity: Number((e.target as HTMLInputElement).value) });
    });
    this.modalEl.querySelector('#set-qual')?.addEventListener('change', (e) => {
      this.actions.onUpdateSettings({ graphicsQuality: (e.target as HTMLSelectElement).value as GraphicsQuality });
    });
    this.modalEl.querySelector('#btn-back')?.addEventListener('click', onBack);
  }

  showGameOver(reason: string): void {
    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="modal-panel">
          <div class="modal-title" style="color: var(--accent-red);">Captured</div>
          <p style="text-align:center; color: var(--text-muted); margin-bottom: 20px;">${reason}</p>
          <div class="menu-buttons" style="width: 100%;">
            <button class="btn btn-primary" id="btn-cp">Restart Checkpoint</button>
            <button class="btn" id="btn-retry">Restart Level</button>
            <button class="btn btn-danger" id="btn-menu">Main Menu</button>
          </div>
        </div>
      </div>
    `;
    this.modalEl.querySelector('#btn-cp')?.addEventListener('click', () => this.actions.onRestartCheckpoint());
    this.modalEl.querySelector('#btn-retry')?.addEventListener('click', () => this.actions.onRestartLevel());
    this.modalEl.querySelector('#btn-menu')?.addEventListener('click', () => this.actions.onMainMenu());
  }

  showVictory(levelId: number, timeSec: number, mode: GameMode): void {
    const hasNext = levelId < LEVELS.length;
    this.modalEl.innerHTML = `
      <div class="menu-screen ui-interactive">
        <div class="modal-panel">
          <div class="modal-title" style="color: var(--accent-cyan);">${
            mode === 'runner' ? 'Escaped' : 'Runner Captured'
          }</div>
          <p style="text-align:center; color: var(--text-muted); margin-bottom: 20px;">
            Level ${levelId} completed in ${timeSec.toFixed(1)}s
          </p>
          <div class="menu-buttons" style="width: 100%;">
            ${hasNext ? `<button class="btn btn-primary" id="btn-next">Next Level</button>` : ''}
            <button class="btn" id="btn-replay">Replay</button>
            <button class="btn" id="btn-menu">Main Menu</button>
          </div>
        </div>
      </div>
    `;
    this.modalEl.querySelector('#btn-next')?.addEventListener('click', () => this.actions.onNextLevel());
    this.modalEl.querySelector('#btn-replay')?.addEventListener('click', () => this.actions.onRestartLevel());
    this.modalEl.querySelector('#btn-menu')?.addEventListener('click', () => this.actions.onMainMenu());
  }
}
