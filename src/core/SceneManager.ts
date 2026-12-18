import * as THREE from 'three';
import { GraphicsQuality } from '../types';

export class SceneManager {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;

  constructor(container: HTMLElement, quality: GraphicsQuality) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040b12);
    this.scene.fog = new THREE.FogExp2(0x06131f, 0.024);

    this.camera = new THREE.PerspectiveCamera(
      72,
      window.innerWidth / window.innerHeight,
      0.1,
      180
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: quality !== 'LOW',
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.applyQuality(quality);

    container.appendChild(this.renderer.domElement);
    window.addEventListener('resize', this.onResize);
  }

  applyQuality(quality: GraphicsQuality): void {
    const dpr = quality === 'HIGH' ? Math.min(window.devicePixelRatio, 2) : quality === 'MEDIUM' ? 1.25 : 0.85;
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = quality !== 'LOW';
    this.renderer.shadowMap.type = quality === 'HIGH' ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
  }

  clearScene(): void {
    while (this.scene.children.length > 0) {
      const obj = this.scene.children[0];
      this.scene.remove(obj);
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    }
  }

  private onResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
  }
}
