import * as THREE from 'three';
import { InputManager } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { RippleSystem } from '../environment/RippleSystem';

export class MonsterController {
  public position: THREE.Vector3;
  public yaw = 0;
  public pitch = 0;
  private velocity = new THREE.Vector3();

  public echoCd = 0;
  public dashCd = 0;
  public dashTimer = 0;
  public isListening = false;
  public echoRevealTimer = 0;

  private echoRing: THREE.Mesh;
  private echoRadius = 0;
  private echoActive = false;
  private rippleTimer = 0;

  constructor(
    private scene: THREE.Scene,
    private input: InputManager,
    private audio: AudioManager,
    private ripples: RippleSystem,
    private waterLevel: number,
    spawnPos: [number, number, number]
  ) {
    this.position = new THREE.Vector3(...spawnPos);

    const ringGeo = new THREE.RingGeometry(0.85, 1.0, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x5ce1e6,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.echoRing = new THREE.Mesh(ringGeo, ringMat);
    this.echoRing.visible = false;
    this.scene.add(this.echoRing);
  }

  update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    runnerPos: THREE.Vector3,
    onCatchRunner: () => void
  ): void {
    this.yaw -= this.input.mouseDeltaX;
    this.pitch -= this.input.mouseDeltaY;
    this.pitch = Math.max(-Math.PI * 0.45, Math.min(Math.PI * 0.45, this.pitch));

    if (this.echoCd > 0) this.echoCd = Math.max(0, this.echoCd - dt);
    if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - dt);
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.echoRevealTimer > 0) this.echoRevealTimer -= dt;

    // Listening (Hold E or Right-click or mobile listen)
    this.isListening = this.input.isDown('KeyE') || this.input.mobileListen;
    this.audio.setListening(this.isListening);

    // Echo ability (Q)
    if (this.input.wasJustPressed('KeyQ') && this.echoCd <= 0) {
      this.echoCd = 7.0;
      this.echoActive = true;
      this.echoRadius = 0.5;
      this.echoRing.position.set(this.position.x, this.waterLevel + 0.08, this.position.z);
      this.echoRing.visible = true;
      this.audio.playEchoPulse();
      if (this.position.distanceTo(runnerPos) < 42) {
        this.echoRevealTimer = 3.5;
      }
    }

    // Update echo ring visual
    if (this.echoActive) {
      this.echoRadius += 28 * dt;
      this.echoRing.scale.set(this.echoRadius, 1, this.echoRadius);
      const mat = this.echoRing.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 1 - this.echoRadius / 42);
      if (this.echoRadius >= 42) {
        this.echoActive = false;
        this.echoRing.visible = false;
      }
    }

    // Dash attack (Space)
    if (this.input.wasJustPressed('Space') && this.dashCd <= 0) {
      this.dashCd = 4.5;
      this.dashTimer = 0.45;
      this.audio.playSplash(0.9, 0);
      this.ripples.spawn(this.position.x, this.position.z, 1.3, 6.5);
    }

    // 3D underwater swimming movement
    const axes = this.input.getMoveAxes();
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, this.yaw, 0, 'YXZ'));

    const moveDir = new THREE.Vector3()
      .addScaledVector(forward, -axes.z)
      .addScaledVector(right, axes.x);
    if (moveDir.lengthSq() > 0) moveDir.normalize();

    const isFast = this.input.isSprinting();
    let speed = isFast ? 12.5 : 7.5;
    if (this.dashTimer > 0) speed = 21.0;
    if (this.isListening) speed *= 0.45;

    this.velocity.lerp(moveDir.multiplyScalar(speed), Math.min(1, 7.0 * dt));
    this.position.addScaledVector(this.velocity, dt);

    // Clamp to water & pool depth
    this.position.y = THREE.MathUtils.clamp(this.position.y, this.waterLevel - 4.5, this.waterLevel + 0.6);

    // Underwater audio filter
    this.audio.setUnderwater(this.position.y < this.waterLevel - 0.1);

    // Surface ripples
    this.rippleTimer -= dt;
    if (this.rippleTimer <= 0 && this.velocity.length() > 1.5 && this.position.y > this.waterLevel - 1.2) {
      this.rippleTimer = 0.4;
      this.ripples.spawn(this.position.x, this.position.z, 0.8, 4.5);
    }

    // Check capture
    if (this.position.distanceTo(runnerPos) < 2.2) {
      this.audio.playSplash(1.0, 0);
      this.audio.playMonsterGrowl(0);
      onCatchRunner();
    }

    camera.position.copy(this.position);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = this.yaw;
    camera.rotation.x = this.pitch;
  }
}
