import * as THREE from 'three';

export type MonsterAnimState =
  | 'idle'
  | 'slow_swim'
  | 'fast_swim'
  | 'vertical_float'
  | 'head_turn'
  | 'look_at_player'
  | 'search'
  | 'echo_detect'
  | 'attack'
  | 'dash'
  | 'capture'
  | 'disappear';

/**
 * Articulated SCP-087-B-inspired underwater humanoid creature.
 * Tall, gaunt, dark-skinned with pale grey rib/sinew details,
 * elongated arms, long fingers, unnatural neck movement, and
 * deep red glowing eyes.
 */
export class MonsterModel {
  public readonly root: THREE.Group;
  private bodyPivot: THREE.Group;
  private torso: THREE.Group;
  private neck: THREE.Group;
  private head: THREE.Group;
  private jaw: THREE.Mesh;
  private leftShoulder: THREE.Group;
  private leftElbow: THREE.Group;
  private rightShoulder: THREE.Group;
  private rightElbow: THREE.Group;
  private leftHip: THREE.Group;
  private leftKnee: THREE.Group;
  private rightHip: THREE.Group;
  private rightKnee: THREE.Group;
  private eyeMat: THREE.MeshStandardMaterial;
  private skinMat: THREE.MeshStandardMaterial;

  private animTime = 0;
  private currentState: MonsterAnimState = 'idle';
  private blendWeight = 1;
  private opacity = 1;

  constructor() {
    this.root = new THREE.Group();

    const skinTex = this.createHorrorSkinTexture();

    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c22,
      map: skinTex,
      bumpMap: skinTex,
      bumpScale: 0.04,
      roughness: 0.38,
      metalness: 0.18,
      emissive: 0x050204,
      transparent: true,
      opacity: 1
    });

    const detailMat = new THREE.MeshStandardMaterial({
      color: 0x3b4048,
      roughness: 0.55,
      metalness: 0.1,
      transparent: true,
      opacity: 1
    });

    this.eyeMat = new THREE.MeshStandardMaterial({
      color: 0xff1e2d,
      emissive: 0xff1424,
      emissiveIntensity: 2.2,
      roughness: 0.2
    });

    this.bodyPivot = new THREE.Group();
    this.root.add(this.bodyPivot);

    // Pelvis
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.35, 8), this.skinMat);
    pelvis.position.y = 0;
    this.bodyPivot.add(pelvis);

    // Torso (slightly hunched forward)
    this.torso = new THREE.Group();
    this.torso.position.set(0, 0.2, 0);
    this.torso.rotation.x = 0.22;
    this.bodyPivot.add(this.torso);

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.95, 8), this.skinMat);
    spine.position.y = 0.48;
    this.torso.add(spine);

    // Pale grey gaunt ribcage details
    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.2 - i * 0.015, 0.022, 5, 10, Math.PI * 1.35), detailMat);
      rib.position.set(0, 0.72 - i * 0.13, 0.03);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = -Math.PI * 0.175;
      this.torso.add(rib);
    }

    // Broad gaunt shoulders
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.24), this.skinMat);
    shoulders.position.set(0, 0.92, 0);
    this.torso.add(shoulders);

    // Neck (elongated for unnatural movement)
    this.neck = new THREE.Group();
    this.neck.position.set(0, 1.0, 0.04);
    this.torso.add(this.neck);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.32, 7), this.skinMat);
    neckMesh.position.y = 0.14;
    this.neck.add(neckMesh);

    // Head (elongated disturbing skull-like structure)
    this.head = new THREE.Group();
    this.head.position.set(0, 0.3, 0.04);
    this.neck.add(this.head);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), this.skinMat);
    cranium.scale.set(0.82, 1.28, 1.05);
    cranium.position.y = 0.12;
    this.head.add(cranium);

    // Brow ridge
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.14), detailMat);
    brow.position.set(0, 0.2, 0.18);
    this.head.add(brow);

    // Deep red glowing eyes inside hollow dark sockets
    const socketMat = new THREE.MeshBasicMaterial({ color: 0x020203 });
    const socketGeo = new THREE.SphereGeometry(0.062, 8, 8);
    const socketL = new THREE.Mesh(socketGeo, socketMat);
    socketL.position.set(-0.09, 0.15, 0.2);
    const socketR = new THREE.Mesh(socketGeo, socketMat);
    socketR.position.set(0.09, 0.15, 0.2);
    this.head.add(socketL, socketR);

    const eyeGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, this.eyeMat);
    eyeL.position.set(-0.09, 0.15, 0.235);
    const eyeR = new THREE.Mesh(eyeGeo, this.eyeMat);
    eyeR.position.set(0.09, 0.15, 0.235);
    this.head.add(eyeL, eyeR);

    // Faint eerie red glow from eyes
    const eyeGlow = new THREE.PointLight(0xff1020, 0.9, 6.0, 2.0);
    eyeGlow.position.set(0, 0.15, 0.3);
    this.head.add(eyeGlow);

    // Disturbing elongated jaw with jagged pale teeth
    this.jaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.22), detailMat);
    this.jaw.position.set(0, -0.06, 0.1);
    const toothGeo = new THREE.ConeGeometry(0.014, 0.065, 4);
    for (let tIdx = -2; tIdx <= 2; tIdx++) {
      const tooth = new THREE.Mesh(toothGeo, detailMat);
      tooth.position.set(tIdx * 0.032, 0.09, 0.09);
      this.jaw.add(tooth);
    }
    this.head.add(this.jaw);

    // Unnaturally elongated arms with long fingers
    const buildArm = (side: -1 | 1): { shoulder: THREE.Group; elbow: THREE.Group } => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.44, 0.9, 0);
      this.torso.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.85, 7), this.skinMat);
      upperArm.position.y = -0.42;
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.85, 0);
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.95, 7), this.skinMat);
      forearm.position.y = -0.47;
      elbow.add(forearm);

      // Long spindly fingers
      for (let f = -1; f <= 1; f++) {
        const finger = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.36, 5), detailMat);
        finger.position.set(f * 0.035, -1.08, 0.02);
        finger.rotation.x = Math.PI;
        elbow.add(finger);
      }

      return { shoulder, elbow };
    };

    const leftArm = buildArm(-1);
    this.leftShoulder = leftArm.shoulder;
    this.leftElbow = leftArm.elbow;

    const rightArm = buildArm(1);
    this.rightShoulder = rightArm.shoulder;
    this.rightElbow = rightArm.elbow;

    // Tall, thin legs
    const buildLeg = (side: -1 | 1): { hip: THREE.Group; knee: THREE.Group } => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.16, -0.1, 0);
      this.bodyPivot.add(hip);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.85, 7), this.skinMat);
      thigh.position.y = -0.42;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.85, 0);
      hip.add(knee);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.9, 7), this.skinMat);
      shin.position.y = -0.45;
      knee.add(shin);

      return { hip, knee };
    };

    const leftLeg = buildLeg(-1);
    this.leftHip = leftLeg.hip;
    this.leftKnee = leftLeg.knee;

    const rightLeg = buildLeg(1);
    this.rightHip = rightLeg.hip;
    this.rightKnee = rightLeg.knee;

    // Scale to tall, imposing ~3.2m silhouette
    this.root.scale.setScalar(1.12);
  }

  private createHorrorSkinTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#121318';
    ctx.fillRect(0, 0, 256, 256);

    // Organic mottled flesh & dark veins
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 2 + Math.random() * 14;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(42, 46, 54, 0.16)' : 'rgba(5, 5, 8, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine dark veins / scars
    ctx.strokeStyle = 'rgba(28, 6, 10, 0.35)';
    ctx.lineWidth = 1.2;
    for (let v = 0; v < 45; v++) {
      ctx.beginPath();
      let x = Math.random() * 256;
      let y = Math.random() * 256;
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (Math.random() - 0.5) * 28;
        y += (Math.random() - 0.5) * 28;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  public setState(state: MonsterAnimState): void {
    if (this.currentState !== state) {
      this.currentState = state;
      this.blendWeight = 0;
    }
  }

  public update(dt: number, lookTarget?: THREE.Vector3): void {
    this.animTime += dt;
    this.blendWeight = Math.min(1, this.blendWeight + dt * 5.5);
    const t = this.animTime;
    const lerpFactor = Math.min(1, dt * 8);

    // Subtle variable red eye intensity
    this.eyeMat.emissiveIntensity = 1.85 + Math.sin(t * 3.7) * 0.45 + Math.sin(t * 11.3) * 0.15;

    // Target pose defaults
    let bodyY = Math.sin(t * 1.4) * 0.08;
    let torsoX = 0.22;
    let torsoZ = 0;
    let neckX = 0;
    let neckY = 0;
    let neckZ = 0;
    let jawOpen = 0;
    let lArmX = 0.15;
    let rArmX = 0.15;
    let lArmZ = 0.08;
    let rArmZ = -0.08;
    let lElbowX = -0.35;
    let rElbowX = -0.35;
    let lHipX = 0.1;
    let rHipX = -0.1;
    let targetOpacity = 1;

    switch (this.currentState) {
      case 'idle':
        bodyY = Math.sin(t * 1.2) * 0.1;
        lArmX = 0.1 + Math.sin(t * 1.1) * 0.08;
        rArmX = 0.1 - Math.sin(t * 1.1) * 0.08;
        neckZ = Math.sin(t * 0.7) * 0.12;
        break;

      case 'slow_swim':
        torsoX = 0.55;
        bodyY = Math.sin(t * 2.2) * 0.12;
        lArmX = Math.sin(t * 2.2) * 0.55;
        rArmX = -Math.sin(t * 2.2) * 0.55;
        lHipX = -Math.sin(t * 2.2) * 0.35;
        rHipX = Math.sin(t * 2.2) * 0.35;
        break;

      case 'fast_swim':
        torsoX = 0.95;
        bodyY = Math.sin(t * 5.2) * 0.14;
        lArmX = Math.sin(t * 5.2) * 0.95;
        rArmX = -Math.sin(t * 5.2) * 0.95;
        lHipX = -Math.sin(t * 5.2) * 0.55;
        rHipX = Math.sin(t * 5.2) * 0.55;
        jawOpen = 0.06;
        break;

      case 'vertical_float':
        torsoX = 0.08;
        bodyY = Math.sin(t * 1.8) * 0.22;
        lArmZ = 0.35 + Math.sin(t * 1.6) * 0.15;
        rArmZ = -0.35 - Math.sin(t * 1.6) * 0.15;
        break;

      case 'head_turn':
        neckY = Math.sin(t * 2.6) * 0.85;
        neckZ = Math.cos(t * 3.1) * 0.32;
        break;

      case 'look_at_player':
        torsoX = 0.18;
        neckZ = -0.22 + (Math.sin(t * 23) > 0.94 ? 0.28 : 0);
        lArmX = 0.35;
        rArmX = 0.35;
        jawOpen = 0.07;
        break;

      case 'search':
        neckY = Math.sin(t * 1.9) * 0.7;
        torsoZ = Math.sin(t * 0.95) * 0.12;
        lArmX = 0.4 + Math.sin(t * 1.5) * 0.2;
        rArmX = 0.4 - Math.sin(t * 1.5) * 0.2;
        break;

      case 'echo_detect':
        neckX = -0.25;
        neckZ = 0.42;
        jawOpen = 0.1;
        lArmZ = 0.45;
        rArmZ = -0.45;
        break;

      case 'attack':
        torsoX = 0.45;
        lArmX = -1.35 + Math.sin(t * 12) * 0.3;
        rArmX = -1.35 - Math.sin(t * 12) * 0.3;
        lElbowX = -0.15;
        rElbowX = -0.15;
        jawOpen = 0.14;
        break;

      case 'dash':
        torsoX = 1.15;
        lArmX = 0.85;
        rArmX = 0.85;
        lElbowX = -0.1;
        rElbowX = -0.1;
        jawOpen = 0.12;
        break;

      case 'capture':
        torsoX = 0.15;
        lArmX = -1.55;
        rArmX = -1.55;
        lArmZ = -0.25;
        rArmZ = 0.25;
        jawOpen = 0.18;
        neckZ = Math.sin(t * 18) * 0.15;
        break;

      case 'disappear':
        targetOpacity = 0.08;
        bodyY = -0.6;
        break;
    }

    this.opacity = THREE.MathUtils.lerp(this.opacity, targetOpacity, lerpFactor);
    this.skinMat.opacity = this.opacity;

    this.bodyPivot.position.y = THREE.MathUtils.lerp(this.bodyPivot.position.y, bodyY, lerpFactor);
    this.torso.rotation.x = THREE.MathUtils.lerp(this.torso.rotation.x, torsoX, lerpFactor);
    this.torso.rotation.z = THREE.MathUtils.lerp(this.torso.rotation.z, torsoZ, lerpFactor);

    this.neck.rotation.x = THREE.MathUtils.lerp(this.neck.rotation.x, neckX, lerpFactor);
    this.neck.rotation.y = THREE.MathUtils.lerp(this.neck.rotation.y, neckY, lerpFactor);
    this.neck.rotation.z = THREE.MathUtils.lerp(this.neck.rotation.z, neckZ, lerpFactor);

    this.jaw.position.y = THREE.MathUtils.lerp(this.jaw.position.y, -0.06 - jawOpen, lerpFactor);

    this.leftShoulder.rotation.x = THREE.MathUtils.lerp(this.leftShoulder.rotation.x, lArmX, lerpFactor);
    this.rightShoulder.rotation.x = THREE.MathUtils.lerp(this.rightShoulder.rotation.x, rArmX, lerpFactor);
    this.leftShoulder.rotation.z = THREE.MathUtils.lerp(this.leftShoulder.rotation.z, lArmZ, lerpFactor);
    this.rightShoulder.rotation.z = THREE.MathUtils.lerp(this.rightShoulder.rotation.z, rArmZ, lerpFactor);
    this.leftElbow.rotation.x = THREE.MathUtils.lerp(this.leftElbow.rotation.x, lElbowX, lerpFactor);
    this.rightElbow.rotation.x = THREE.MathUtils.lerp(this.rightElbow.rotation.x, rElbowX, lerpFactor);

    this.leftHip.rotation.x = THREE.MathUtils.lerp(this.leftHip.rotation.x, lHipX, lerpFactor);
    this.rightHip.rotation.x = THREE.MathUtils.lerp(this.rightHip.rotation.x, rHipX, lerpFactor);

    if (lookTarget && (this.currentState === 'look_at_player' || this.currentState === 'attack' || this.currentState === 'capture')) {
      this.head.lookAt(lookTarget);
    } else {
      this.head.rotation.set(
        THREE.MathUtils.lerp(this.head.rotation.x, 0, lerpFactor),
        THREE.MathUtils.lerp(this.head.rotation.y, 0, lerpFactor),
        THREE.MathUtils.lerp(this.head.rotation.z, 0, lerpFactor)
      );
    }
  }

  public dispose(): void {
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });
  }
}
