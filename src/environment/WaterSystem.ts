import * as THREE from 'three';
import { GraphicsQuality } from '../types';

export class WaterSystem {
  public mesh: THREE.Mesh;
  private material: THREE.ShaderMaterial;
  private time = 0;

  constructor(
    scene: THREE.Scene,
    width: number,
    depth: number,
    public waterLevel: number,
    quality: GraphicsQuality = 'HIGH'
  ) {
    const segs = quality === 'HIGH' ? 80 : quality === 'MEDIUM' ? 48 : 24;
    const geo = new THREE.PlaneGeometry(width, depth, segs, segs);
    geo.rotateX(-Math.PI / 2);

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(0x031824) },
        uShallowColor: { value: new THREE.Color(0x167c96) },
        uSkyColor: { value: new THREE.Color(0x529bb5) },
        uFogColor: { value: new THREE.Color(0x071724) },
        uFogDensity: { value: 0.022 },
        uQuality: { value: quality === 'HIGH' ? 2.0 : quality === 'MEDIUM' ? 1.0 : 0.0 }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWave;

        void main() {
          vec3 pos = position;
          float w1 = sin(pos.x * 0.42 + uTime * 1.35) * cos(pos.z * 0.35 + uTime * 0.9) * 0.065;
          float w2 = sin(pos.z * 0.68 - uTime * 1.65) * 0.035;
          float w3 = cos((pos.x - pos.z) * 0.9 + uTime * 2.1) * 0.02;
          pos.y += w1 + w2 + w3;
          vWave = w1 + w2 + w3;
          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform float uQuality;
        varying vec3 vWorldPos;
        varying float vWave;

        void main() {
          // Procedural normal perturbation for crisp surface speculars
          float nx = cos(vWorldPos.x * 1.8 + uTime * 2.1) * 0.14 + sin(vWorldPos.z * 2.5 - uTime * 1.7) * 0.08;
          float nz = sin(vWorldPos.z * 1.9 - uTime * 1.9) * 0.14 + cos(vWorldPos.x * 2.3 + uTime * 1.4) * 0.08;
          vec3 normal = normalize(vec3(nx, 1.0, nz));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.4);

          // Multi-layered caustics
          float c1 = sin(vWorldPos.x * 1.35 + uTime * 1.6) * cos(vWorldPos.z * 1.45 - uTime * 1.25);
          float c2 = sin((vWorldPos.x + vWorldPos.z) * 1.1 - uTime * 1.35);
          float caustic = smoothstep(0.32, 0.95, (c1 + c2) * 0.5 + 0.45) * 0.28;

          // Subtle overhead light specular
          vec3 lightDir = normalize(vec3(0.3, 0.9, -0.2));
          vec3 halfDir = normalize(lightDir + viewDir);
          float spec = pow(max(dot(normal, halfDir), 0.0), 48.0) * (uQuality > 0.5 ? 0.55 : 0.2);

          vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(vWave * 3.0 + 0.32, 0.0, 1.0));
          waterCol = mix(waterCol, uSkyColor, fresnel * 0.65);
          waterCol += vec3(0.24, 0.72, 0.85) * caustic + vec3(0.75, 0.94, 1.0) * spec;

          float dist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
          vec3 finalColor = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(finalColor, 0.86);
        }
      `
    });

    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.position.y = waterLevel;
    scene.add(this.mesh);
  }

  update(dt: number): void {
    this.time += dt;
    this.material.uniforms.uTime.value = this.time;
  }
}
