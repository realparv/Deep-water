import * as THREE from 'three';
import { PhysicsManager } from '../core/PhysicsManager';
import { AudioManager } from '../core/AudioManager';
import { RippleSystem } from '../environment/RippleSystem';
import { SoundEvent } from '../types';
import { MonsterModel, MonsterAnimState } from './MonsterModel';

export type MonsterState =
  | 'PATROL'
  | 'STALK_STILL'
  | 'INVESTIGATE'
  | 'SEARCH'
  | 'CHASE'
  | 'ATTACK'
  | 'RETREAT'
  | 'RETURN_TO_PATROL';

export class MonsterAI {
  public group: THREE.Group;
  public position: THREE.Vector3;
  public state: MonsterState = 'PATROL';
  private velocity = new THREE.Vector3();
  private targetPos = new THREE.Vector3();
  private lastKnownPos: THREE.Vector3 | null = null;
  private searchTimer = 0;
  private attackCooldown = 0;
  private patrolAngle = 0;
  private animTime = 0;
  private growlTimer = 2.0;
  private rippleTimer = 0;
  private model: MonsterModel;
  private stillnessTimer = 0;
  private retreatTimer = 0;
  private dashTimer = 0;

  constructor(
    scene: THREE.Scene,
    private physics: PhysicsManager,
    private audio: AudioManager,
    private ripples: RippleSystem,
    private waterLevel: number,
    spawnPos: [number, number, number],
    private baseSpeed: number,
    private detectionRange: number
  ) {
    this.position = new THREE.Vector3(...spawnPos);
    this.targetPos.copy(this.position);

    this.group = new THREE.Group();
    this.model = new MonsterModel();
    this.group.add(this.model.root);

    this.group.position.copy(this.position);
    scene.add(this.group);
  }

  onSoundHeard(ev: SoundEvent): void {
    const soundPos = new THREE.Vector3(...ev.position);
    const dist = this.position.distanceTo(soundPos);
    const effectiveRange = this.detectionRange * (0.4 + ev.strength * 0.9);
    if (dist <= effectiveRange && this.state !== 'CHASE' && this.state !== 'ATTACK') {
      this.lastKnownPos = soundPos.clone();
      this.targetPos.copy(soundPos);
      this.state = 'INVESTIGATE';
      this.searchTimer = 5.5;
    }
  }

  update(dt: number, playerPos: THREE.Vector3, playerInWater: boolean, onCatchPlayer: () => void): void {
    this.animTime += dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.dashTimer > 0) this.dashTimer -= dt;

    const distToPlayer = this.position.distanceTo(playerPos);
    const canSee = this.checkLineOfSight(playerPos, playerInWater, distToPlayer);

    if (canSee) {
      this.lastKnownPos = playerPos.clone();
      this.targetPos.copy(playerPos);
      if (distToPlayer < 2.3 && this.attackCooldown <= 0) {
        this.state = 'ATTACK';
        this.attackCooldown = 1.5;
        this.model.setState('capture');
        this.model.update(dt, playerPos);
        this.audio.playSplash(1.0, distToPlayer);
        this.audio.playMonsterGrowl(distToPlayer);
        onCatchPlayer();
        return;
      } else {
        if (this.state !== 'CHASE' && distToPlayer < 12 && Math.random() < 0.35) {
          this.dashTimer = 0.65;
        }
        this.state = 'CHASE';
      }
    } else if (this.state === 'CHASE') {
      this.state = Math.random() < 0.25 ? 'RETREAT' : 'SEARCH';
      this.searchTimer = 6.0;
      this.retreatTimer = 3.5;
    }

    // State machine movement
    let speed = this.baseSpeed;
    let animState: MonsterAnimState = 'slow_swim';

    if (this.state === 'STALK_STILL') {
      this.stillnessTimer -= dt;
      speed = 0;
      animState = distToPlayer < 22 ? 'look_at_player' : 'vertical_float';
      if (this.stillnessTimer <= 0) {
        this.state = 'PATROL';
      }
    } else if (this.state === 'RETREAT') {
      this.retreatTimer -= dt;
      const away = new THREE.Vector3().subVectors(this.position, playerPos).normalize();
      this.targetPos.copy(this.position).addScaledVector(away, 12);
      speed = this.baseSpeed * 0.9;
      animState = 'disappear';
      if (this.retreatTimer <= 0) {
        this.state = 'PATROL';
      }
    } else if (this.state === 'PATROL' || this.state === 'RETURN_TO_PATROL') {
      this.patrolAngle += dt * 0.35;
      this.targetPos.set(
        Math.cos(this.patrolAngle) * 14,
        this.waterLevel - 0.85,
        Math.sin(this.patrolAngle * 0.8) * 14
      );
      speed = this.baseSpeed * 0.65;
      animState = Math.sin(this.animTime * 0.5) > 0.85 ? 'head_turn' : 'slow_swim';
      if (this.state === 'PATROL' && Math.random() < dt * 0.08) {
        this.state = 'STALK_STILL';
        this.stillnessTimer = 2.5 + Math.random() * 2.5;
      }
    } else if (this.state === 'INVESTIGATE' || this.state === 'SEARCH') {
      speed = this.baseSpeed * 0.88;
      animState = this.state === 'INVESTIGATE' ? 'echo_detect' : 'search';
      this.searchTimer -= dt;
      if (this.position.distanceTo(this.targetPos) < 2.0 || this.searchTimer <= 0) {
        this.state = 'RETURN_TO_PATROL';
      }
    } else if (this.state === 'CHASE') {
      speed = this.baseSpeed * (playerInWater ? 1.28 : 1.05);
      if (this.dashTimer > 0) {
        speed *= 1.55;
        animState = 'dash';
      } else {
        animState = distToPlayer < 5.5 ? 'attack' : 'fast_swim';
      }
    }

    const dir = new THREE.Vector3().subVectors(this.targetPos, this.position);
    dir.y = THREE.MathUtils.clamp(
      (playerInWater && this.state === 'CHASE' ? playerPos.y : this.waterLevel - 0.75) - this.position.y,
      -1.5,
      1.5
    );
    if (speed > 0 && dir.lengthSq() > 0.01) {
      dir.normalize();
      this.velocity.lerp(dir.multiplyScalar(speed), Math.min(1, 5.0 * dt));
      this.position.addScaledVector(this.velocity, dt);
    } else {
      this.velocity.multiplyScalar(Math.max(0, 1 - 6 * dt));
    }

    // Keep monster in pool bounds
    this.position.y = Math.min(this.waterLevel + 0.15, this.position.y);

    // Orient towards movement or player when stalking
    if (this.state === 'STALK_STILL') {
      this.group.lookAt(playerPos.x, this.position.y, playerPos.z);
    } else if (this.velocity.lengthSq() > 0.1) {
      const lookTarget = this.position.clone().add(this.velocity);
      this.group.lookAt(lookTarget.x, this.position.y, lookTarget.z);
    }

    this.group.position.copy(this.position);

    // Update articulated SCP-087-B monster model
    this.model.setState(animState);
    this.model.update(dt, playerPos);

    // Ripples & growls
    this.rippleTimer -= dt;
    if (this.rippleTimer <= 0 && this.position.y > this.waterLevel - 1.2) {
      this.rippleTimer = this.state === 'CHASE' ? 0.35 : 0.75;
      this.ripples.spawn(this.position.x, this.position.z, 0.75, 4.5);
    }

    this.growlTimer -= dt;
    if (this.growlTimer <= 0 && distToPlayer < 24) {
      this.growlTimer = this.state === 'CHASE' ? 2.5 : 5.5;
      this.audio.playMonsterGrowl(distToPlayer);
    }
  }

  private checkLineOfSight(playerPos: THREE.Vector3, playerInWater: boolean, dist: number): boolean {
    const maxSight = playerInWater ? this.detectionRange * 1.25 : this.detectionRange * 0.75;
    if (dist > maxSight) return false;
    const dir = new THREE.Vector3().subVectors(playerPos, this.position).normalize();
    const hit = this.physics.raycast(
      { x: this.position.x, y: this.position.y + 0.4, z: this.position.z },
      { x: dir.x, y: dir.y, z: dir.z },
      dist - 0.5
    );
    return hit === null;
  }
}
