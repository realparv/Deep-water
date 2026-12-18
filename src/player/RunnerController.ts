import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { PhysicsManager } from '../core/PhysicsManager';
import { InputManager } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { StaminaSystem } from './StaminaSystem';
import { RippleSystem } from '../environment/RippleSystem';
import { SoundEvent } from '../types';

export class RunnerController {
  public body: RAPIER.RigidBody;
  public yaw = 0;
  public pitch = 0;
  public stamina = new StaminaSystem();
  public isGrounded = false;
  public isSwimming = false;
  public canClimb = false;

  // Boost cooldowns & timers
  public speedBoostTimer = 0;
  public speedBoostCd = 0;
  public silentStepTimer = 0;
  public silentStepCd = 0;
  public recoveryCd = 0;

  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private footstepTimer = 0;
  private swimRippleTimer = 0;
  private wasInWater = false;
  private wasGrounded = false;
  private bobTimer = 0;
  private landingDip = 0;

  constructor(
    private physics: PhysicsManager,
    private input: InputManager,
    private audio: AudioManager,
    private ripples: RippleSystem,
    private waterLevel: number,
    spawnPos: [number, number, number],
    private onSoundEmit: (ev: SoundEvent) => void
  ) {
    const { body } = this.physics.createPlayerCapsule(spawnPos[0], spawnPos[1], spawnPos[2], 0.38, 0.55);
    this.body = body;
  }

  teleport(pos: [number, number, number]): void {
    this.body.setTranslation({ x: pos[0], y: pos[1], z: pos[2] }, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  }

  getPosition(): THREE.Vector3 {
    const t = this.body.translation();
    return new THREE.Vector3(t.x, t.y, t.z);
  }

  update(dt: number, camera: THREE.PerspectiveCamera): void {
    // Camera look
    this.yaw -= this.input.mouseDeltaX;
    this.pitch -= this.input.mouseDeltaY;
    this.pitch = Math.max(-Math.PI * 0.46, Math.min(Math.PI * 0.46, this.pitch));

    const pos = this.body.translation();
    const vel = this.body.linvel();

    // Update boost timers
    if (this.speedBoostTimer > 0) this.speedBoostTimer -= dt;
    if (this.speedBoostCd > 0) this.speedBoostCd = Math.max(0, this.speedBoostCd - dt);
    if (this.silentStepTimer > 0) this.silentStepTimer -= dt;
    if (this.silentStepCd > 0) this.silentStepCd = Math.max(0, this.silentStepCd - dt);
    if (this.recoveryCd > 0) this.recoveryCd = Math.max(0, this.recoveryCd - dt);

    // Activate boosts
    if (this.input.wasJustPressed('KeyQ') && this.speedBoostCd <= 0) {
      this.speedBoostTimer = 4.0;
      this.speedBoostCd = 14.0;
    }
    if (this.input.wasJustPressed('KeyE') && this.silentStepCd <= 0) {
      this.silentStepTimer = 6.0;
      this.silentStepCd = 16.0;
    }
    if (this.input.wasJustPressed('KeyR') && this.recoveryCd <= 0) {
      this.stamina.boostRecover(60);
      if (this.isSwimming) {
        this.body.setLinvel({ x: vel.x * 1.4, y: 8.5, z: vel.z * 1.4 }, true);
      }
      this.recoveryCd = 18.0;
    }

    // Ground check via raycast
    const hit = this.physics.raycast(
      { x: pos.x, y: pos.y - 0.5, z: pos.z },
      { x: 0, y: -1, z: 0 },
      0.58,
      this.body
    );
    this.isGrounded = hit !== null && vel.y <= 2.5;
    if (this.isGrounded) {
      this.coyoteTimer = 0.14;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.input.wasJustPressed('Space')) {
      this.jumpBufferTimer = 0.14;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Water & swimming state
    this.isSwimming = pos.y < this.waterLevel + 0.15;
    this.audio.setUnderwater(pos.y + 0.55 < this.waterLevel);

    if (this.isSwimming && !this.wasInWater) {
      this.audio.playSplash(0.95, 0);
      this.ripples.spawn(pos.x, pos.z, 1.4, 7.5);
      this.onSoundEmit({
        position: [pos.x, this.waterLevel, pos.z],
        strength: 0.95,
        source: 'runner',
        timestamp: performance.now()
      });
    }
    this.wasInWater = this.isSwimming;

    // Movement axes
    const axes = this.input.getMoveAxes();
    const isMoving = Math.abs(axes.x) > 0.05 || Math.abs(axes.z) > 0.05;
    const wantsSprint = this.input.isSprinting();
    const isSprinting = wantsSprint && this.stamina.canSprint() && !this.isSwimming;
    this.stamina.update(dt, isSprinting, isMoving);

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const moveDir = new THREE.Vector3()
      .addScaledVector(forward, -axes.z)
      .addScaledVector(right, axes.x);
    if (moveDir.lengthSq() > 0) moveDir.normalize();

    let targetSpeed = this.isSwimming ? 4.8 : isSprinting ? 9.4 : 6.0;
    if (this.speedBoostTimer > 0) targetSpeed *= 1.38;

    const accel = this.isGrounded ? 18 : this.isSwimming ? 8 : 7;
    const nextVx = THREE.MathUtils.lerp(vel.x, moveDir.x * targetSpeed, Math.min(1, accel * dt));
    const nextVz = THREE.MathUtils.lerp(vel.z, moveDir.z * targetSpeed, Math.min(1, accel * dt));
    let nextVy = vel.y;

    // Swimming buoyancy & climb check
    this.canClimb = false;
    if (this.isSwimming) {
      const depth = this.waterLevel - pos.y;
      nextVy += (depth * 16.0 - vel.y * 3.5) * dt;

      // Active swim up when holding Jump / Space
      if (this.input.isDown('Space')) {
        nextVy = Math.max(nextVy, 5.5);
      }
      if (isMoving) {
        this.swimRippleTimer -= dt;
        if (this.swimRippleTimer <= 0) {
          this.swimRippleTimer = 0.45;
          this.ripples.spawn(pos.x, pos.z, 0.7, 4.5);
          this.onSoundEmit({
            position: [pos.x, this.waterLevel, pos.z],
            strength: this.silentStepTimer > 0 ? 0.25 : 0.6,
            source: 'runner',
            timestamp: performance.now()
          });
        }
      }

      // Check if near climbable ledge
      const ledgeHit = this.physics.raycast(
        { x: pos.x, y: pos.y + 0.3, z: pos.z },
        { x: forward.x, y: 0, z: forward.z },
        1.1,
        this.body
      );
      if (ledgeHit) {
        this.canClimb = true;
        if (this.jumpBufferTimer > 0) {
          nextVy = 10.5;
          this.jumpBufferTimer = 0;
          this.audio.playSplash(0.6, 0);
          this.onSoundEmit({
            position: [pos.x, this.waterLevel, pos.z],
            strength: 0.85,
            source: 'runner',
            timestamp: performance.now()
          });
        }
      }
    } else if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      nextVy = 9.4;
      this.jumpBufferTimer = 0;
      this.coyoteTimer = 0;
      this.audio.playJump();
      this.onSoundEmit({
        position: [pos.x, pos.y, pos.z],
        strength: this.silentStepTimer > 0 ? 0.2 : 0.55,
        source: 'runner',
        timestamp: performance.now()
      });
    }

    this.body.setLinvel({ x: nextVx, y: nextVy, z: nextVz }, true);

    // Footsteps
    if (this.isGrounded && isMoving && !this.isSwimming) {
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.footstepTimer = isSprinting ? 0.32 : 0.48;
        this.audio.playFootstep(isSprinting);
        const strength = (isSprinting ? 0.55 : 0.25) * (this.silentStepTimer > 0 ? 0.25 : 1.0);
        this.onSoundEmit({
          position: [pos.x, pos.y, pos.z],
          strength,
          source: 'runner',
          timestamp: performance.now()
        });
      }
    }

    // Update camera with subtle head-bob & landing dip
    if (this.isGrounded && !this.wasGrounded) {
      this.landingDip = 0.14;
    }
    this.wasGrounded = this.isGrounded;
    this.landingDip = THREE.MathUtils.lerp(this.landingDip, 0, Math.min(1, 12 * dt));

    let bobY = 0;
    if (this.isGrounded && isMoving && !this.isSwimming) {
      this.bobTimer += dt * (isSprinting ? 13 : 8.5);
      bobY = Math.sin(this.bobTimer) * (isSprinting ? 0.055 : 0.032);
    } else if (this.isSwimming) {
      this.bobTimer += dt * 3.5;
      bobY = Math.sin(this.bobTimer) * 0.04;
    }

    camera.position.set(pos.x, pos.y + 0.65 + bobY - this.landingDip, pos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = this.yaw;
    camera.rotation.x = this.pitch;
  }
}
