import * as THREE from 'three';

interface Ripple {
  x: number;
  z: number;
  radius: number;
  maxRadius: number;
  speed: number;
  intensity: number;
  mesh: THREE.Mesh;
}

export class RippleSystem {
  private ripples: Ripple[] = [];
  private pool: THREE.Mesh[] = [];
  private geometry: THREE.RingGeometry;

  constructor(private scene: THREE.Scene, private waterLevel: number) {
    this.geometry = new THREE.RingGeometry(0.75, 1.0, 32);
    this.geometry.rotateX(-Math.PI / 2);
  }

  spawn(x: number, z: number, intensity = 1.0, maxRadius = 6.0): void {
    let mesh = this.pool.pop();
    if (!mesh) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x9be7ff,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      mesh = new THREE.Mesh(this.geometry, mat);
    }

    mesh.position.set(x, this.waterLevel + 0.04, z);
    mesh.scale.set(0.2, 1, 0.2);
    (mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(0.85, 0.55 * intensity);
    this.scene.add(mesh);

    this.ripples.push({
      x,
      z,
      radius: 0.2,
      maxRadius,
      speed: 3.2 + intensity * 2.0,
      intensity,
      mesh
    });
  }

  update(dt: number): void {
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += r.speed * dt;
      const progress = r.radius / r.maxRadius;
      r.mesh.scale.set(r.radius, 1, r.radius);
      const mat = r.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - progress) * 0.6 * r.intensity);

      if (progress >= 1) {
        this.scene.remove(r.mesh);
        this.pool.push(r.mesh);
        this.ripples.splice(i, 1);
      }
    }
  }

  dispose(): void {
    this.ripples.forEach((r) => this.scene.remove(r.mesh));
    this.ripples = [];
    this.pool = [];
    this.geometry.dispose();
  }
}
