import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { PhysicsManager } from '../core/PhysicsManager';
import { LevelDef, PlatformDef } from '../types';
import { ProceduralTextures } from './ProceduralTextures';

interface DynamicPlatform {
  def: PlatformDef;
  mesh: THREE.Group;
  body: RAPIER.RigidBody;
  basePos: THREE.Vector3;
  sinkTriggered: boolean;
  sinkTimer: number;
  sunk: boolean;
}

interface CollectibleInstance {
  id: string;
  name: string;
  mesh: THREE.Mesh;
  collected: boolean;
}

export class PlatformSystem {
  private dynamicPlatforms: DynamicPlatform[] = [];
  private collectibles: CollectibleInstance[] = [];
  private time = 0;
  private mainLight!: THREE.DirectionalLight;
  private ambientLight!: THREE.AmbientLight;
  private blackoutTimer = 0;
  private slideCurve: THREE.CatmullRomCurve3 | null = null;
  private slideEntry: THREE.Vector3 | null = null;

  constructor(
    private scene: THREE.Scene,
    private physics: PhysicsManager,
    private level: LevelDef,
    alreadyCollected: string[]
  ) {
    this.buildEnvironment();
    this.buildPlatforms();
    this.buildPillars();
    this.buildCollectibles(alreadyCollected);
    if (level.waterslide) {
      this.buildWaterslide();
    }
  }

  private buildEnvironment(): void {
    const [w, d] = this.level.poolSize;
    const poolDepth = 5.5;

    this.ambientLight = new THREE.AmbientLight(0x2d5e7a, 1.45);
    this.scene.add(this.ambientLight);

    this.mainLight = new THREE.DirectionalLight(0xd4f0ff, 1.65);
    this.mainLight.position.set(14, 26, -12);
    this.mainLight.castShadow = true;
    this.mainLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.mainLight);

    const floorTex = ProceduralTextures.getPoolTileTexture('#5c8fa6', '#284554', 4, Math.round(w / 4), Math.round(d / 4));
    const wallTex = ProceduralTextures.getPoolTileTexture('#78a6ba', '#325161', 4, Math.round(w / 4), 4);
    const concreteTex = ProceduralTextures.getConcreteTexture('#485661', 4, 4);

    const tileMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.4, metalness: 0.08 });
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.5, metalness: 0.05 });
    const concreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.85, metalness: 0.05 });
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2c3a45, roughness: 0.45, metalness: 0.7 });

    // Pool floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), tileMat);
    floor.position.set(0, -poolDepth, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.physics.createStaticBox(0, -poolDepth, 0, w / 2, 0.5, d / 2);

    // Walls
    const wallH = 18;
    const wallY = wallH / 2 - poolDepth;
    const walls: [number, number, number, number, number, number][] = [
      [0, wallY, -d / 2 - 0.5, w, wallH, 1],
      [0, wallY, d / 2 + 0.5, w, wallH, 1],
      [-w / 2 - 0.5, wallY, 0, 1, wallH, d],
      [w / 2 + 0.5, wallY, 0, 1, wallH, d]
    ];
    for (const [x, y, z, sx, sy, sz] of walls) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wallMat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      this.scene.add(m);
      this.physics.createStaticBox(x, y, z, sx / 2, sy / 2, sz / 2);
    }

    // Ceiling & exposed overhead beams/pipes
    const ceilingY = wallH - poolDepth;
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), concreteMat);
    ceiling.position.set(0, ceilingY, 0);
    this.scene.add(ceiling);

    for (let z = -d / 2 + 8; z < d / 2; z += 12) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, 1.1), concreteMat);
      beam.position.set(0, ceilingY - 0.7, z);
      this.scene.add(beam);

      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, w, 8), pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0, ceilingY - 1.35, z + 1.2);
      this.scene.add(pipe);
    }
  }

  private buildPlatforms(): void {
    const ceramicTex = ProceduralTextures.getPoolTileTexture('#b8d4e0', '#5a7887', 3, 2, 2);
    const concreteTex = ProceduralTextures.getConcreteTexture('#687680', 2, 2);
    const hazardTex = ProceduralTextures.getHazardTrimTexture();

    for (const p of this.level.platforms) {
      const group = new THREE.Group();
      group.position.set(...p.position);

      let topMat: THREE.MeshStandardMaterial;
      let trimMat: THREE.MeshStandardMaterial;

      if (p.type === 'safe') {
        topMat = new THREE.MeshStandardMaterial({ map: ceramicTex, color: 0xa8e6cf, roughness: 0.35 });
        trimMat = new THREE.MeshStandardMaterial({ color: 0x3b7a62, roughness: 0.5, metalness: 0.2 });
      } else if (p.type === 'checkpoint') {
        topMat = new THREE.MeshStandardMaterial({ map: ceramicTex, color: 0x7dd3fc, roughness: 0.3 });
        trimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x063b59, roughness: 0.4 });
        const cpLight = new THREE.PointLight(0x38bdf8, 1.8, 12);
        cpLight.position.set(0, 1.8, 0);
        group.add(cpLight);
      } else if (p.type === 'exit') {
        topMat = new THREE.MeshStandardMaterial({ map: ceramicTex, color: 0x5eead4, roughness: 0.25 });
        trimMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, emissive: 0x0a4f48, roughness: 0.3 });
        const exitLight = new THREE.PointLight(0x5ce1e6, 3.2, 22);
        exitLight.position.set(0, 2.8, 0);
        group.add(exitLight);
      } else if (p.type === 'sinking') {
        topMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xd99b82, roughness: 0.7 });
        trimMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.5, metalness: 0.3 });
      } else if (p.type === 'moving' || p.type === 'rotating') {
        topMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x9aa8b2, roughness: 0.5, metalness: 0.35 });
        trimMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.4, metalness: 0.4 });
      } else {
        topMat = new THREE.MeshStandardMaterial({ map: ceramicTex, roughness: 0.38, metalness: 0.08 });
        trimMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.75 });
      }

      // Main slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(p.size[0], p.size[1] * 0.75, p.size[2]), topMat);
      slab.position.y = p.size[1] * 0.125;
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      // Bevelled/trimmed base collar
      const collar = new THREE.Mesh(
        new THREE.BoxGeometry(p.size[0] + 0.14, p.size[1] * 0.3, p.size[2] + 0.14),
        trimMat
      );
      collar.position.y = -p.size[1] * 0.32;
      collar.castShadow = true;
      collar.receiveShadow = true;
      group.add(collar);

      if (p.type === 'exit') {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(1.75, 0.14, 10, 28, Math.PI),
          new THREE.MeshBasicMaterial({ color: 0x5ce1e6 })
        );
        arch.position.set(0, 0.5, 0);
        group.add(arch);
      }

      this.scene.add(group);

      if (p.type === 'moving' || p.type === 'rotating' || p.type === 'sinking') {
        const { body } = this.physics.createKinematicBox(
          p.position[0],
          p.position[1],
          p.position[2],
          p.size[0] / 2,
          p.size[1] / 2,
          p.size[2] / 2
        );
        this.dynamicPlatforms.push({
          def: p,
          mesh: group,
          body,
          basePos: new THREE.Vector3(...p.position),
          sinkTriggered: false,
          sinkTimer: p.sinkDelay ?? 1.0,
          sunk: false
        });
      } else {
        this.physics.createStaticBox(
          p.position[0],
          p.position[1],
          p.position[2],
          p.size[0] / 2,
          p.size[1] / 2,
          p.size[2] / 2
        );
      }
    }
  }

  private buildPillars(): void {
    const concreteTex = ProceduralTextures.getConcreteTexture('#4b5c69', 2, 4);
    const mat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.72 });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x2a3742, roughness: 0.6, metalness: 0.25 });

    for (const pil of this.level.pillars) {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(pil.radius, pil.radius, pil.height, 16),
        mat
      );
      mesh.position.set(...pil.position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Pillar plinth/collar at waterline
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(pil.radius * 1.18, pil.radius * 1.22, 1.2, 16),
        baseMat
      );
      collar.position.set(pil.position[0], 0.1, pil.position[2]);
      this.scene.add(collar);

      this.physics.createStaticCylinder(
        pil.position[0],
        pil.position[1],
        pil.position[2],
        pil.radius,
        pil.height / 2
      );
    }
  }

  private buildCollectibles(alreadyCollected: string[]): void {
    for (const c of this.level.collectibles) {
      if (alreadyCollected.includes(c.id)) continue;
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.35, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0x664400,
          roughness: 0.2,
          metalness: 0.8
        })
      );
      mesh.position.set(...c.position);
      this.scene.add(mesh);
      this.collectibles.push({ id: c.id, name: c.name, mesh, collected: false });
    }
  }

  private buildWaterslide(): void {
    const ws = this.level.waterslide!;
    const pts = ws.points.map((p) => new THREE.Vector3(...p));
    this.slideCurve = new THREE.CatmullRomCurve3(pts);
    this.slideEntry = new THREE.Vector3(...ws.entryPosition);

    const tubeGeo = new THREE.TubeGeometry(this.slideCurve, 32, 1.1, 12, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x2ec4b6,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.scene.add(tubeMesh);
  }

  getSlideCurve(): THREE.CatmullRomCurve3 | null {
    return this.slideCurve;
  }

  isNearSlideEntry(pos: THREE.Vector3): boolean {
    if (!this.slideEntry) return false;
    return pos.distanceTo(this.slideEntry) < 2.2;
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    onCheckpoint: (pos: [number, number, number]) => void,
    onCollect: (id: string, name: string) => void
  ): void {
    this.time += dt;

    if (this.level.blackoutInterval) {
      this.blackoutTimer += dt;
      const cycle = this.blackoutTimer % this.level.blackoutInterval;
      const isDark = cycle > this.level.blackoutInterval * 0.65;
      this.mainLight.intensity = isDark ? 0.22 : 1.65;
      this.ambientLight.intensity = isDark ? 0.42 : 1.45;
    }

    for (const dp of this.dynamicPlatforms) {
      if (dp.def.type === 'moving' && dp.def.moveOffset) {
        const speed = dp.def.moveSpeed ?? 1.0;
        const s = Math.sin(this.time * speed);
        const nx = dp.basePos.x + dp.def.moveOffset[0] * s;
        const ny = dp.basePos.y + dp.def.moveOffset[1] * s;
        const nz = dp.basePos.z + dp.def.moveOffset[2] * s;
        dp.mesh.position.set(nx, ny, nz);
        dp.body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });
      } else if (dp.def.type === 'rotating') {
        const speed = dp.def.rotateSpeed ?? 1.0;
        const angle = this.time * speed;
        const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle);
        dp.mesh.quaternion.copy(q);
        dp.body.setNextKinematicRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
      } else if (dp.def.type === 'sinking') {
        const dx = Math.abs(playerPos.x - dp.mesh.position.x);
        const dz = Math.abs(playerPos.z - dp.mesh.position.z);
        const dy = playerPos.y - dp.mesh.position.y;
        if (!dp.sinkTriggered && dx < dp.def.size[0] * 0.55 && dz < dp.def.size[2] * 0.55 && dy > 0 && dy < 1.8) {
          dp.sinkTriggered = true;
        }
        if (dp.sinkTriggered && !dp.sunk) {
          dp.sinkTimer -= dt;
          dp.mesh.position.x = dp.basePos.x + Math.sin(this.time * 40) * 0.04;
          if (dp.sinkTimer <= 0) {
            dp.mesh.position.y -= 3.5 * dt;
            dp.body.setNextKinematicTranslation({
              x: dp.basePos.x,
              y: dp.mesh.position.y,
              z: dp.basePos.z
            });
            if (dp.mesh.position.y < -4) {
              dp.sunk = true;
            }
          }
        }
      }
    }

    for (const p of this.level.platforms) {
      if (p.type === 'checkpoint') {
        const dist = Math.hypot(playerPos.x - p.position[0], playerPos.z - p.position[2]);
        if (dist < 2.2 && Math.abs(playerPos.y - p.position[1]) < 2.2) {
          onCheckpoint([p.position[0], p.position[1] + 1.6, p.position[2]]);
        }
      }
    }

    for (const c of this.collectibles) {
      if (c.collected) continue;
      c.mesh.rotation.y += 2.0 * dt;
      if (playerPos.distanceTo(c.mesh.position) < 1.6) {
        c.collected = true;
        c.mesh.visible = false;
        onCollect(c.id, c.name);
      }
    }
  }
}

