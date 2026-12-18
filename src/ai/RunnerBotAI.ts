import * as THREE from 'three';
import { AudioManager } from '../core/AudioManager';
import { RippleSystem } from '../environment/RippleSystem';
import { PlatformDef } from '../types';

export class RunnerBotAI {
  public group: THREE.Group;
  public position: THREE.Vector3;
  private waypoints: THREE.Vector3[] = [];
  private currentWaypoint = 0;
  private stepTimer = 0;
  private jumpProgress = 0;
  private isJumping = false;
  private jumpStart = new THREE.Vector3();
  private jumpEnd = new THREE.Vector3();
  private beaconMesh: THREE.Mesh;

  constructor(
    scene: THREE.Scene,
    private audio: AudioManager,
    private ripples: RippleSystem,
    private waterLevel: number,
    spawnPos: [number, number, number],
    platforms: PlatformDef[],
    exitPos: [number, number, number]
  ) {
    this.position = new THREE.Vector3(...spawnPos);

    // Build waypoint path from platforms
    const sorted = [...platforms].sort((a, b) => a.position[2] - b.position[2]);
    for (const p of sorted) {
      this.waypoints.push(new THREE.Vector3(p.position[0], p.position[1] + p.size[1] * 0.5 + 0.9, p.position[2]));
    }
    this.waypoints.push(new THREE.Vector3(exitPos[0], exitPos[1] + 1.0, exitPos[2]));

    // Original humanoid runner silhouette
    this.group = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0xd9e2ec, roughness: 0.6 });
    const visorMat = new THREE.MeshBasicMaterial({ color: 0x5ce1e6 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 6, 10), suitMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), suitMat);
    head.position.y = 0.8;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.12), visorMat);
    visor.position.set(0, 0.82, 0.2);

    // Echo reveal beacon
    this.beaconMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x5ce1e6, wireframe: true, transparent: true, opacity: 0.55 })
    );
    this.beaconMesh.visible = false;

    this.group.add(body, head, visor, this.beaconMesh);
    this.group.position.copy(this.position);
    scene.add(this.group);
  }

  update(dt: number, echoRevealed: boolean, onReachExit: () => void): void {
    this.beaconMesh.visible = echoRevealed;
    if (this.currentWaypoint >= this.waypoints.length) {
      onReachExit();
      return;
    }

    const target = this.waypoints[this.currentWaypoint];
    const dist = this.position.distanceTo(target);

    if (this.isJumping) {
      this.jumpProgress += dt * 1.45;
      if (this.jumpProgress >= 1) {
        this.isJumping = false;
        this.position.copy(this.jumpEnd);
        this.currentWaypoint++;
        this.audio.playFootstep(false);
      } else {
        this.position.lerpVectors(this.jumpStart, this.jumpEnd, this.jumpProgress);
        this.position.y += Math.sin(this.jumpProgress * Math.PI) * 2.1;
      }
    } else if (dist > 3.2) {
      this.isJumping = true;
      this.jumpProgress = 0;
      this.jumpStart.copy(this.position);
      this.jumpEnd.copy(target);
      this.audio.playJump();
    } else {
      const dir = new THREE.Vector3().subVectors(target, this.position).normalize();
      this.position.addScaledVector(dir, 5.2 * dt);
      if (this.position.distanceTo(target) < 0.7) {
        this.currentWaypoint++;
      }
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.42;
        this.audio.playFootstep(false);
        if (this.position.y <= this.waterLevel + 0.5) {
          this.ripples.spawn(this.position.x, this.position.z, 0.5, 3.0);
        }
      }
    }

    this.group.position.copy(this.position);
    this.group.lookAt(target.x, this.position.y, target.z);
  }
}
