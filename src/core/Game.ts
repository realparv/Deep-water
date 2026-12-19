import * as THREE from 'three';
import { SceneManager } from './SceneManager';
import { PhysicsManager } from './PhysicsManager';
import { InputManager } from './InputManager';
import { AudioManager } from './AudioManager';
import { SaveManager } from './SaveManager';
import { WaterSystem } from '../environment/WaterSystem';
import { RippleSystem } from '../environment/RippleSystem';
import { ParticleSystem } from '../environment/ParticleSystem';
import { PlatformSystem } from '../environment/PlatformSystem';
import { RunnerController } from '../player/RunnerController';
import { MonsterController } from '../player/MonsterController';
import { MonsterAI } from '../ai/MonsterAI';
import { RunnerBotAI } from '../ai/RunnerBotAI';
import { LEVELS } from '../gameplay/LevelManager';
import { UIManager } from '../ui/UIManager';
import { MobileControls } from '../ui/MobileControls';
import { CrazyGamesSDK } from '../integration/CrazyGamesSDK';
import { GameMode, LevelDef } from '../types';

type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER' | 'VICTORY';

export class Game {
  private sceneMgr: SceneManager;
  private physics = new PhysicsManager();
  private input: InputManager;
  private audio: AudioManager;
  private save = new SaveManager();
  private ui: UIManager;
  private mobile: MobileControls;
  private cg = new CrazyGamesSDK();

  private state: GameState = 'MENU';
  private mode: GameMode = 'runner';
  private isDailyRun = false;
  private currentLevel: LevelDef = LEVELS[0];
  private checkpointPos: [number, number, number] = [0, 2, 0];
  private levelTime = 0;
  private lastFrame = performance.now();

  private water: WaterSystem | null = null;
  private ripples: RippleSystem | null = null;
  private particles: ParticleSystem | null = null;
  private platforms: PlatformSystem | null = null;
  private runner: RunnerController | null = null;
  private monsterAI: MonsterAI | null = null;
  private monsterPlayer: MonsterController | null = null;
  private runnerBot: RunnerBotAI | null = null;

  private sliding = false;
  private slideT = 0;

  constructor(container: HTMLElement, uiRoot: HTMLElement) {
    const settings = this.save.getSettings();
    this.sceneMgr = new SceneManager(container, settings.graphicsQuality);
    this.input = new InputManager(this.sceneMgr.renderer.domElement);
    this.input.sensitivity = settings.mouseSensitivity;
    this.audio = new AudioManager(settings);
    this.mobile = new MobileControls(uiRoot, this.input);

    this.ui = new UIManager(uiRoot, {
      onPlayQuick: () => {
        this.isDailyRun = false;
        this.startLevel('runner', this.save.getData().unlockedLevel);
      },
      onPlayDaily: () => {
        this.isDailyRun = true;
        const dayIndex = Math.floor(Date.now() / 86400000);
        const dailyLevelId = (dayIndex % LEVELS.length) + 1;
        this.startLevel('runner', dailyLevelId);
      },
      onSelectMode: (mode, id) => {
        this.isDailyRun = false;
        this.startLevel(mode, id);
      },
      onResume: () => this.resumeGame(),
      onRestartCheckpoint: () => this.restartCheckpoint(),
      onRestartLevel: () => this.startLevel(this.mode, this.currentLevel.id),
      onMainMenu: () => this.returnToMenu(),
      onNextLevel: () => this.startLevel(this.mode, Math.min(LEVELS.length, this.currentLevel.id + 1)),
      onUpdateSettings: (partial) => {
        this.save.updateSettings(partial);
        const s = this.save.getSettings();
        this.audio.updateSettings(s);
        this.input.sensitivity = s.mouseSensitivity;
        this.sceneMgr.applyQuality(s.graphicsQuality);
      },
      onRequestPointerLock: () => this.input.requestPointerLock()
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'PLAYING') {
        this.pauseGame();
      }
    });
  }

  async init(): Promise<void> {
    this.cg.loadingStart();
    await this.cg.init();
    await this.physics.init();
    this.cg.loadingStop();

    this.buildMenuBackground();
    this.ui.showMainMenu(this.save.getData());
    requestAnimationFrame(this.loop);
  }

  private buildMenuBackground(): void {
    this.sceneMgr.clearScene();
    this.sceneMgr.scene.fog = new THREE.FogExp2(0x06131f, 0.025);
    const amb = new THREE.AmbientLight(0x1f4e68, 1.4);
    const dir = new THREE.DirectionalLight(0x9be7ff, 1.2);
    dir.position.set(5, 14, 8);
    this.sceneMgr.scene.add(amb, dir);

    this.water = new WaterSystem(this.sceneMgr.scene, 60, 60, 0);
    this.ripples = new RippleSystem(this.sceneMgr.scene, 0);
    this.sceneMgr.camera.position.set(0, 2.5, 12);
    this.sceneMgr.camera.lookAt(0, 0.2, 0);
  }

  private startLevel(mode: GameMode, levelId: number): void {
    this.audio.init();
    this.mode = mode;
    this.currentLevel = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    this.checkpointPos = [...this.currentLevel.spawnPosition];
    this.levelTime = 0;
    this.sliding = false;
    this.slideT = 0;

    this.sceneMgr.clearScene();
    this.physics.resetWorld();
    this.sceneMgr.scene.fog = new THREE.FogExp2(0x06131f, this.currentLevel.fogDensity);

    this.water = new WaterSystem(
      this.sceneMgr.scene,
      this.currentLevel.poolSize[0],
      this.currentLevel.poolSize[1],
      this.currentLevel.waterLevel,
      this.save.getSettings().graphicsQuality
    );
    this.ripples = new RippleSystem(this.sceneMgr.scene, this.currentLevel.waterLevel);
    this.particles = new ParticleSystem(this.sceneMgr.scene);
    this.platforms = new PlatformSystem(
      this.sceneMgr.scene,
      this.physics,
      this.currentLevel,
      this.save.getData().collectibles
    );

    if (mode === 'runner') {
      this.monsterPlayer = null;
      this.runnerBot = null;
      this.monsterAI = new MonsterAI(
        this.sceneMgr.scene,
        this.physics,
        this.audio,
        this.ripples,
        this.currentLevel.waterLevel,
        this.currentLevel.monsterSpawn,
        this.currentLevel.monsterSpeed,
        this.currentLevel.monsterDetectionRange
      );
      this.runner = new RunnerController(
        this.physics,
        this.input,
        this.audio,
        this.ripples,
        this.currentLevel.waterLevel,
        this.currentLevel.spawnPosition,
        (ev) => this.monsterAI?.onSoundHeard(ev)
      );
    } else {
      this.runner = null;
      this.monsterAI = null;
      this.monsterPlayer = new MonsterController(
        this.sceneMgr.scene,
        this.input,
        this.audio,
        this.ripples,
        this.currentLevel.waterLevel,
        this.currentLevel.monsterSpawn
      );
      this.runnerBot = new RunnerBotAI(
        this.sceneMgr.scene,
        this.audio,
        this.ripples,
        this.currentLevel.waterLevel,
        this.currentLevel.spawnPosition,
        this.currentLevel.platforms,
        this.currentLevel.exitPosition
      );
    }

    this.state = 'PLAYING';
    this.ui.showHUD(mode, this.currentLevel.id, this.currentLevel.name);
    this.mobile.show(mode, () => this.pauseGame());
    this.input.requestPointerLock();
    this.cg.gameplayStart();
  }

  private pauseGame(): void {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.input.exitPointerLock();
    this.mobile.hide();
    this.ui.showPauseMenu(this.save.getSettings());
    this.cg.gameplayStop();
  }

  private resumeGame(): void {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    this.ui.showHUD(this.mode, this.currentLevel.id, this.currentLevel.name);
    this.mobile.show(this.mode, () => this.pauseGame());
    this.cg.gameplayStart();
  }

  private restartCheckpoint(): void {
    if (this.mode === 'runner' && this.runner) {
      this.runner.teleport(this.checkpointPos);
      this.state = 'PLAYING';
      this.ui.showHUD(this.mode, this.currentLevel.id, this.currentLevel.name);
      this.mobile.show(this.mode, () => this.pauseGame());
      this.input.requestPointerLock();
      this.cg.gameplayStart();
    } else {
      this.startLevel(this.mode, this.currentLevel.id);
    }
  }

  private returnToMenu(): void {
    this.state = 'MENU';
    this.input.exitPointerLock();
    this.mobile.hide();
    this.audio.setUnderwater(false);
    this.audio.setListening(false);
    this.cg.gameplayStop();
    this.buildMenuBackground();
    this.ui.showMainMenu(this.save.getData());
  }

  private triggerGameOver(reason: string): void {
    if (this.state !== 'PLAYING') return;
    this.state = 'GAMEOVER';
    this.input.exitPointerLock();
    this.mobile.hide();
    this.cg.gameplayStop();
    this.ui.showGameOver(reason);
  }

  private triggerVictory(): void {
    if (this.state !== 'PLAYING') return;
    this.state = 'VICTORY';
    this.input.exitPointerLock();
    this.mobile.hide();
    this.cg.gameplayStop();
    if (this.mode === 'runner') {
      this.save.completeLevel(this.currentLevel.id, this.levelTime);
      if (this.isDailyRun) {
        this.save.completeDailyChallenge();
        this.cg.happytime();
      }
    }
    this.ui.showVictory(this.currentLevel.id, this.levelTime, this.mode);
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (this.state === 'MENU') {
      this.water?.update(dt);
      this.ripples?.update(dt);
      const t = now * 0.00025;
      this.sceneMgr.camera.position.set(Math.sin(t) * 8, 2.6, Math.cos(t) * 10);
      this.sceneMgr.camera.lookAt(0, 0.2, 0);
    } else if (this.state === 'PLAYING') {
      if (this.input.wasJustPressed('Escape') || this.input.wasJustPressed('KeyP')) {
        this.pauseGame();
      } else {
        this.updateGameplay(dt);
      }
    }

    this.sceneMgr.render();
    this.input.endFrame();
    requestAnimationFrame(this.loop);
  };

  private updateGameplay(dt: number): void {
    this.levelTime += dt;
    this.physics.step(dt);
    this.water?.update(dt);
    this.ripples?.update(dt);
    this.particles?.update(dt);

    if (this.mode === 'runner' && this.runner && this.monsterAI && this.platforms) {
      const slideCurve = this.platforms.getSlideCurve();
      const pos = this.runner.getPosition();

      if (!this.sliding && slideCurve && this.platforms.isNearSlideEntry(pos)) {
        this.sliding = true;
        this.slideT = 0;
        this.audio.playSplash(0.8, 0);
      }

      if (this.sliding && slideCurve) {
        this.slideT += dt * 0.28;
        if (this.slideT >= 1) {
          this.sliding = false;
        } else {
          const pt = slideCurve.getPointAt(this.slideT);
          this.runner.teleport([pt.x, pt.y + 0.8, pt.z]);
        }
      } else {
        this.runner.update(dt, this.sceneMgr.camera);
      }

      this.platforms.update(
        dt,
        pos,
        (cp) => {
          this.checkpointPos = cp;
        },
        (id) => {
          if (this.save.addCollectible(id)) {
            this.audio.playCollect();
          }
        }
      );

      const monsterDist = pos.distanceTo(this.monsterAI.position);
      this.audio.setMonsterProximity(monsterDist);

      this.monsterAI.update(dt, pos, this.runner.isSwimming, () => {
        this.audio.playJumpscareSting();
        this.triggerGameOver('The underwater creature caught you.');
      });

      const exitPos = new THREE.Vector3(...this.currentLevel.exitPosition);
      if (pos.distanceTo(exitPos) < 2.6) {
        this.triggerVictory();
      }

      this.ui.updateRunnerHUD(
        this.runner.stamina.current,
        this.runner.stamina.exhausted,
        pos.y + 0.55 < this.currentLevel.waterLevel,
        pos.distanceTo(this.monsterAI.position),
        this.runner.canClimb,
        this.runner.speedBoostCd,
        this.runner.silentStepCd,
        this.runner.recoveryCd
      );
    } else if (this.mode === 'monster' && this.monsterPlayer && this.runnerBot && this.platforms) {
      this.monsterPlayer.update(dt, this.sceneMgr.camera, this.runnerBot.position, () => {
        this.triggerVictory();
      });

      this.runnerBot.update(dt, this.monsterPlayer.echoRevealTimer > 0, () => {
        this.triggerGameOver('The runner reached the exit before you.');
      });

      this.platforms.update(dt, this.runnerBot.position, () => {}, () => {});

      this.ui.updateMonsterHUD(
        this.monsterPlayer.position.y < this.currentLevel.waterLevel - 0.1,
        this.monsterPlayer.echoCd,
        this.monsterPlayer.dashCd,
        this.monsterPlayer.isListening,
        this.monsterPlayer.echoRevealTimer > 0,
        this.monsterPlayer.position.distanceTo(this.runnerBot.position)
      );
    }
  }
}
