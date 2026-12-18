import * as THREE from 'three';

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private pool: THREE.Mesh[] = [];
  private geo: THREE.SphereGeometry;
  private splashMat: THREE.MeshBasicMaterial;
  private bubbleMat: THREE.MeshBasicMaterial;

  constructor(private scene: THREE.Scene) {
    this.geo = new THREE.SphereGeometry(0.08, 6, 6);
    this.splashMat = new THREE.MeshBasicMaterial({
      color: 0xb8f0ff,
      transparent: true,
      opacity: 0.75
    });
    this.bubbleMat = new THREE.MeshBasicMaterial({
      color: 0x7be0ff,
      transparent: true,
      opacity: 0.55
    });
  }

  spawnSplash(x: number, y: number, z: number, count = 12, power = 4.5): void {
    for (let i = 0; i < count; i++) {
      const mesh = this.getMesh(this.splashMat);
      mesh.position.set(x + (Math.random() - 0.5) * 0.6, y + 0.1, z + (Math.random() - 0.5) * 0.6);
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.8) * power;
      const vel = new THREE.Vector3(Math.cos(angle) * spd * 0.6, spd, Math.sin(angle) * spd * 0.6);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0, maxLife: 0.45 + Math.random() * 0.35, gravity: -16 });
    }
  }

  spawnBubbles(x: number, y: number, z: number, count = 6): void {
    for (let i = 0; i < count; i++) {
      const mesh = this.getMesh(this.bubbleMat);
      mesh.position.set(x + (Math.random() - 0.5) * 0.8, y, z + (Math.random() - 0.5) * 0.8);
      const vel = new THREE.Vector3((Math.random() - 0.5) * 0.4, 1.4 + Math.random() * 1.2, (Math.random() - 0.5) * 0.4);
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0, maxLife: 0.8 + Math.random() * 0.6, gravity: 0.5 });
    }
  }

  private getMesh(mat: THREE.MeshBasicMaterial): THREE.Mesh {
    const m = this.pool.pop() ?? new THREE.Mesh(this.geo, mat);
    m.material = mat;
    const s = 0.6 + Math.random() * 0.9;
    m.scale.set(s, s, s);
    return m;
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        this.pool.push(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
    }
  }
}
