import { LevelDef } from '../types';

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'First Contact',
    subtitle: 'Cross the entry pool and reach the exit.',
    poolSize: [44, 52],
    waterLevel: 0,
    ambientColor: 0x20485e,
    fogDensity: 0.02,
    monsterSpeed: 5.5,
    monsterDetectionRange: 14,
    spawnPosition: [0, 2.2, -20],
    monsterSpawn: [10, -0.8, 0],
    exitPosition: [0, 1.4, 20],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -20], size: [6, 1, 6] },
      { id: 'p1', type: 'static', position: [0, 0.5, -13], size: [3.2, 0.8, 3.2] },
      { id: 'p2', type: 'static', position: [-3.5, 0.6, -7], size: [3.0, 0.8, 3.0] },
      { id: 'p3', type: 'static', position: [0, 0.7, -1], size: [3.2, 0.8, 3.2] },
      { id: 'cp1', type: 'checkpoint', position: [3.5, 0.7, 5], size: [3.5, 0.8, 3.5] },
      { id: 'p4', type: 'static', position: [0, 0.8, 11], size: [3.0, 0.8, 3.0] },
      { id: 'p5', type: 'static', position: [0, 0.8, 15.5], size: [2.8, 0.8, 2.8] },
      { id: 'exit', type: 'exit', position: [0, 0.9, 20], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-10, 4, -10], radius: 1.2, height: 12 },
      { position: [10, 4, -10], radius: 1.2, height: 12 },
      { position: [-10, 4, 8], radius: 1.2, height: 12 },
      { position: [10, 4, 8], radius: 1.2, height: 12 }
    ],
    collectibles: [{ id: 'c1', position: [-3.5, 1.8, -7], name: 'Rusted Pool Key' }]
  },
  {
    id: 2,
    name: 'The Sinking Tiles',
    subtitle: 'Do not linger on unstable tiles.',
    poolSize: [46, 56],
    waterLevel: 0,
    ambientColor: 0x1a3d52,
    fogDensity: 0.022,
    monsterSpeed: 6.0,
    monsterDetectionRange: 15,
    spawnPosition: [0, 2.2, -22],
    monsterSpawn: [-10, -0.8, 2],
    exitPosition: [0, 1.4, 22],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -22], size: [5, 1, 5] },
      { id: 's1', type: 'sinking', position: [0, 0.6, -15.5], size: [3, 0.7, 3], sinkDelay: 1.1 },
      { id: 's2', type: 'sinking', position: [3.2, 0.6, -10], size: [2.8, 0.7, 2.8], sinkDelay: 1.0 },
      { id: 's3', type: 'sinking', position: [-2.5, 0.7, -4.5], size: [2.8, 0.7, 2.8], sinkDelay: 1.0 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, 1.5], size: [4, 0.8, 4] },
      { id: 's4', type: 'sinking', position: [-3.5, 0.8, 7.5], size: [2.6, 0.7, 2.6], sinkDelay: 0.9 },
      { id: 's5', type: 'sinking', position: [2.5, 0.8, 13], size: [2.6, 0.7, 2.6], sinkDelay: 0.9 },
      { id: 's6', type: 'static', position: [0, 0.8, 17.5], size: [2.5, 0.7, 2.5] },
      { id: 'exit', type: 'exit', position: [0, 0.9, 22], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-9, 4, -12], radius: 1.1, height: 12 },
      { position: [9, 4, -4], radius: 1.1, height: 12 },
      { position: [-9, 4, 10], radius: 1.1, height: 12 }
    ],
    collectibles: [{ id: 'c2', position: [3.2, 1.8, -10], name: 'Tarnished Coin' }]
  },
  {
    id: 3,
    name: 'Deep Corridor',
    subtitle: 'Navigate the flooded complex. Listen closely.',
    poolSize: [52, 140],
    waterLevel: 0,
    ambientColor: 0x0e2433,
    fogDensity: 0.032,
    monsterSpeed: 6.4,
    monsterDetectionRange: 17,
    spawnPosition: [0, 2.2, -62],
    monsterSpawn: [6, -0.9, -15],
    exitPosition: [0, 1.4, 62],
    platforms: [
      // A. Initial Pool
      { id: 'start', type: 'safe', position: [0, 0.5, -62], size: [7, 1, 7] },
      { id: 'a_p1', type: 'static', position: [0, 0.5, -53], size: [3.2, 0.8, 3.2] },
      { id: 'a_f1', type: 'floating', position: [-4.2, 0.55, -47], size: [3.0, 0.7, 3.0] },
      { id: 'a_f2', type: 'floating', position: [4.2, 0.55, -47], size: [3.0, 0.7, 3.0] },
      { id: 'a_p2', type: 'static', position: [0, 0.6, -40], size: [3.4, 0.8, 3.4] },

      // B. Deep Corridor (Main + Alternative Routes)
      { id: 'b_main1', type: 'static', position: [0, 0.6, -32], size: [2.4, 0.8, 6.0] },
      { id: 'b_main2', type: 'sinking', position: [0, 0.65, -24], size: [2.6, 0.8, 2.6], sinkDelay: 1.0 },
      // Left risky/fast route
      { id: 'b_left1', type: 'breaking', position: [-6.5, 0.7, -30], size: [2.4, 0.7, 2.4] },
      { id: 'b_left2', type: 'sinking', position: [-7.5, 0.7, -23], size: [2.4, 0.7, 2.4], sinkDelay: 0.85 },
      // Right longer/safer route
      { id: 'b_right1', type: 'static', position: [7.0, 0.65, -31], size: [2.8, 0.8, 3.5] },
      { id: 'b_right2', type: 'static', position: [7.5, 0.65, -24], size: [2.8, 0.8, 3.5] },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, -16], size: [4.5, 0.8, 4.5] },

      // C. Maintenance Room (Metal walkways & sinking platforms)
      { id: 'c_w1', type: 'static', position: [-3.5, 0.8, -8], size: [2.2, 0.6, 5.5], color: 0x4b5563 },
      { id: 'c_s1', type: 'sinking', position: [2.5, 0.8, -2], size: [2.6, 0.7, 2.6], sinkDelay: 0.95 },
      { id: 'c_m1', type: 'moving', position: [0, 0.85, 5], size: [3.0, 0.7, 3.0], moveOffset: [5, 0, 0], moveSpeed: 1.15 },
      { id: 'c_w2', type: 'static', position: [0, 0.85, 12], size: [2.4, 0.6, 5.0], color: 0x4b5563 },
      { id: 'cp2', type: 'checkpoint', position: [0, 0.9, 19], size: [4.5, 0.8, 4.5] },

      // D. Dark Pool (Monster patrol & hidden safe spots)
      { id: 'd_safe_l', type: 'safe', position: [-10, 0.8, 28], size: [3.5, 0.9, 3.5] },
      { id: 'd_p1', type: 'sinking', position: [-3.5, 0.85, 26], size: [2.6, 0.7, 2.6], sinkDelay: 0.9 },
      { id: 'd_r1', type: 'rotating', position: [0, 0.9, 33], size: [6.5, 0.7, 2.0], rotateSpeed: 0.85 },
      { id: 'd_p2', type: 'moving', position: [3.5, 0.9, 40], size: [2.8, 0.7, 2.8], moveOffset: [-4, 0, 0], moveSpeed: 1.25 },
      { id: 'cp3', type: 'checkpoint', position: [0, 0.95, 46], size: [4.0, 0.8, 4.0] },

      // E. Final Exit (Illuminated difficult crossing)
      { id: 'e_s1', type: 'sinking', position: [-2.8, 0.95, 52], size: [2.4, 0.7, 2.4], sinkDelay: 0.8 },
      { id: 'e_s2', type: 'breaking', position: [2.4, 1.0, 56.5], size: [2.4, 0.7, 2.4] },
      { id: 'exit', type: 'exit', position: [0, 1.05, 62], size: [6, 1, 6] }
    ],
    pillars: [
      { position: [-9, 4, -50], radius: 1.2, height: 14 },
      { position: [9, 4, -50], radius: 1.2, height: 14 },
      { position: [-4.5, 4, -30], radius: 1.1, height: 14 },
      { position: [4.5, 4, -30], radius: 1.1, height: 14 },
      { position: [-10, 4, -6], radius: 1.3, height: 14 },
      { position: [10, 4, 6], radius: 1.3, height: 14 },
      { position: [-8, 4, 26], radius: 1.2, height: 14 },
      { position: [8, 4, 34], radius: 1.2, height: 14 },
      { position: [-7, 4, 52], radius: 1.1, height: 14 },
      { position: [7, 4, 52], radius: 1.1, height: 14 }
    ],
    collectibles: [
      { id: 'c3_photo', position: [-7.5, 1.9, -23], name: 'Faded Photograph' },
      { id: 'c3_key', position: [7.5, 1.9, -24], name: 'Maintenance Key' },
      { id: 'c3_note', position: [-10, 2.0, 28], name: 'Hidden Note' },
      { id: 'c3_artifact', position: [3.5, 2.0, 40], name: 'Deep Artifact' }
    ]
  },
  {
    id: 4,
    name: 'The Moving Pool',
    subtitle: 'Time your jumps onto drifting platforms.',
    poolSize: [48, 58],
    waterLevel: 0,
    ambientColor: 0x1b4258,
    fogDensity: 0.022,
    monsterSpeed: 6.6,
    monsterDetectionRange: 17,
    spawnPosition: [0, 2.2, -23],
    monsterSpawn: [-12, -0.8, 4],
    exitPosition: [0, 1.4, 23],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -23], size: [5, 1, 5] },
      { id: 'm1', type: 'moving', position: [0, 0.6, -15.5], size: [3.4, 0.8, 3.4], moveOffset: [5, 0, 0], moveSpeed: 1.2 },
      { id: 'm2', type: 'moving', position: [0, 0.7, -8.5], size: [3.4, 0.8, 3.4], moveOffset: [-5, 0, 0], moveSpeed: 1.4 },
      { id: 'r1', type: 'rotating', position: [0, 0.7, -1.5], size: [6.5, 0.7, 2.0], rotateSpeed: 0.9 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, 5.5], size: [4, 0.8, 4] },
      { id: 'm3', type: 'moving', position: [0, 0.8, 12.5], size: [3.2, 0.8, 3.2], moveOffset: [0, 0, 3.2], moveSpeed: 1.3 },
      { id: 'exit', type: 'exit', position: [0, 0.9, 23], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-11, 4, -10], radius: 1.2, height: 12 },
      { position: [11, 4, 10], radius: 1.2, height: 12 }
    ],
    collectibles: [{ id: 'c4', position: [0, 1.9, -1.5], name: 'Brass Valve' }]
  },
  {
    id: 5,
    name: 'The Blackout',
    subtitle: 'Emergency lights flicker as the creature hunts.',
    poolSize: [48, 58],
    waterLevel: 0,
    ambientColor: 0x0b1a26,
    fogDensity: 0.028,
    blackoutInterval: 6.5,
    monsterSpeed: 7.0,
    monsterDetectionRange: 18,
    spawnPosition: [0, 2.2, -23],
    monsterSpawn: [12, -0.8, -5],
    exitPosition: [0, 1.4, 23],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -23], size: [5, 1, 5] },
      { id: 'p1', type: 'static', position: [-3, 0.6, -16], size: [3, 0.8, 3] },
      { id: 's1', type: 'sinking', position: [2.5, 0.6, -10], size: [2.8, 0.7, 2.8], sinkDelay: 0.95 },
      { id: 'p2', type: 'static', position: [-2, 0.7, -3.5], size: [3, 0.8, 3] },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, 3.5], size: [4, 0.8, 4] },
      { id: 'm1', type: 'moving', position: [0, 0.8, 10.5], size: [3.2, 0.8, 3.2], moveOffset: [4.5, 0, 0], moveSpeed: 1.5 },
      { id: 's2', type: 'sinking', position: [0, 0.8, 17], size: [2.8, 0.7, 2.8], sinkDelay: 0.9 },
      { id: 'exit', type: 'exit', position: [0, 0.9, 23], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-9, 4, -8], radius: 1.2, height: 12 },
      { position: [9, 4, 8], radius: 1.2, height: 12 }
    ],
    collectibles: [{ id: 'c5', position: [-2, 1.9, -3.5], name: 'Broken Flashlight' }]
  },
  {
    id: 6,
    name: 'The Fork',
    subtitle: 'Choose the safe outer route or the risky shortcut.',
    poolSize: [52, 60],
    waterLevel: 0,
    ambientColor: 0x183c4f,
    fogDensity: 0.024,
    monsterSpeed: 7.2,
    monsterDetectionRange: 19,
    spawnPosition: [0, 2.2, -24],
    monsterSpawn: [0, -0.8, 0],
    exitPosition: [0, 1.4, 24],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -24], size: [5, 1, 5] },
      // Left safe route
      { id: 'l1', type: 'static', position: [-6, 0.6, -15], size: [3, 0.8, 3] },
      { id: 'l2', type: 'static', position: [-9, 0.7, -6], size: [3, 0.8, 3] },
      { id: 'l3', type: 'static', position: [-6, 0.7, 4], size: [3, 0.8, 3] },
      // Right shortcut
      { id: 'r1', type: 'sinking', position: [5, 0.6, -13], size: [2.5, 0.7, 2.5], sinkDelay: 0.85 },
      { id: 'r2', type: 'sinking', position: [6, 0.7, -2], size: [2.5, 0.7, 2.5], sinkDelay: 0.85 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, 10], size: [4, 0.8, 4] },
      { id: 'p_end', type: 'static', position: [0, 0.8, 17], size: [2.8, 0.8, 2.8] },
      { id: 'exit', type: 'exit', position: [0, 0.9, 24], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [0, 4, -8], radius: 1.5, height: 12 },
      { position: [0, 4, 2], radius: 1.5, height: 12 }
    ],
    collectibles: [{ id: 'c6', position: [-9, 1.9, -6], name: 'Poolside Whistle' }]
  },
  {
    id: 7,
    name: 'The Deep End',
    subtitle: 'Longer gaps and a wider, deeper basin.',
    poolSize: [54, 64],
    waterLevel: 0,
    ambientColor: 0x102c3d,
    fogDensity: 0.025,
    monsterSpeed: 7.5,
    monsterDetectionRange: 22,
    spawnPosition: [0, 2.2, -26],
    monsterSpawn: [14, -1.0, 5],
    exitPosition: [0, 1.4, 26],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -26], size: [5, 1, 5] },
      { id: 'p1', type: 'static', position: [0, 0.6, -18.5], size: [3, 0.8, 3] },
      { id: 'm1', type: 'moving', position: [-4, 0.7, -11], size: [3, 0.8, 3], moveOffset: [6, 0, 0], moveSpeed: 1.5 },
      { id: 's1', type: 'sinking', position: [3, 0.7, -3.5], size: [2.6, 0.7, 2.6], sinkDelay: 0.85 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.8, 4], size: [4, 0.8, 4] },
      { id: 'r1', type: 'rotating', position: [0, 0.8, 12], size: [7, 0.7, 2.0], rotateSpeed: 1.15 },
      { id: 'p2', type: 'static', position: [0, 0.9, 19.5], size: [2.8, 0.8, 2.8] },
      { id: 'exit', type: 'exit', position: [0, 0.9, 26], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-14, 4, -12], radius: 1.3, height: 12 },
      { position: [14, 4, 12], radius: 1.3, height: 12 }
    ],
    collectibles: [{ id: 'c7', position: [3, 1.9, -3.5], name: 'Diving Watch' }]
  },
  {
    id: 8,
    name: 'The Hunt',
    subtitle: 'Aggressive pursuit. Use Silent Step wisely.',
    poolSize: [50, 62],
    waterLevel: 0,
    ambientColor: 0x162936,
    fogDensity: 0.027,
    monsterSpeed: 8.1,
    monsterDetectionRange: 24,
    spawnPosition: [0, 2.2, -25],
    monsterSpawn: [-10, -0.8, -10],
    exitPosition: [0, 1.4, 25],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -25], size: [5, 1, 5] },
      { id: 's1', type: 'sinking', position: [-3.5, 0.6, -18], size: [2.8, 0.7, 2.8], sinkDelay: 0.85 },
      { id: 'p1', type: 'static', position: [3.5, 0.6, -12], size: [2.8, 0.8, 2.8] },
      { id: 'm1', type: 'moving', position: [0, 0.7, -5], size: [3, 0.8, 3], moveOffset: [5.5, 0, 0], moveSpeed: 1.65 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, 3], size: [3.8, 0.8, 3.8] },
      { id: 's2', type: 'sinking', position: [-3.5, 0.8, 10], size: [2.6, 0.7, 2.6], sinkDelay: 0.8 },
      { id: 's3', type: 'sinking', position: [3.5, 0.8, 17], size: [2.6, 0.7, 2.6], sinkDelay: 0.8 },
      { id: 'exit', type: 'exit', position: [0, 0.9, 25], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-8, 4, -8], radius: 1.2, height: 12 },
      { position: [8, 4, 8], radius: 1.2, height: 12 }
    ],
    collectibles: [{ id: 'c8', position: [3.5, 1.9, -12], name: 'Security Badge' }]
  },
  {
    id: 9,
    name: 'The Slide',
    subtitle: 'Ride the drainage waterslide into the lower basin.',
    poolSize: [50, 66],
    waterLevel: 0,
    ambientColor: 0x1a3e52,
    fogDensity: 0.023,
    monsterSpeed: 8.2,
    monsterDetectionRange: 23,
    spawnPosition: [0, 6.2, -26],
    monsterSpawn: [10, -0.8, 10],
    exitPosition: [0, 1.4, 27],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 4.5, -26], size: [5, 1, 5] },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, 4], size: [4.5, 0.8, 4.5] },
      { id: 'm1', type: 'moving', position: [0, 0.8, 12], size: [3, 0.8, 3], moveOffset: [5, 0, 0], moveSpeed: 1.7 },
      { id: 's1', type: 'sinking', position: [0, 0.8, 19.5], size: [2.6, 0.7, 2.6], sinkDelay: 0.8 },
      { id: 'exit', type: 'exit', position: [0, 0.9, 27], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-10, 4, 12], radius: 1.2, height: 12 },
      { position: [10, 4, 12], radius: 1.2, height: 12 }
    ],
    collectibles: [{ id: 'c9', position: [0, 1.9, 12], name: 'Maintenance Key' }],
    waterslide: {
      entryPosition: [0, 4.8, -21],
      points: [
        [0, 4.5, -21],
        [4, 3.2, -13],
        [-4, 2.0, -5],
        [0, 1.4, 3]
      ]
    }
  },
  {
    id: 10,
    name: 'The Last Pool',
    subtitle: 'Every hazard combined. Escape the facility.',
    poolSize: [56, 70],
    waterLevel: 0,
    ambientColor: 0x0d202d,
    fogDensity: 0.025,
    blackoutInterval: 8.0,
    monsterSpeed: 8.6,
    monsterDetectionRange: 25,
    spawnPosition: [0, 2.2, -29],
    monsterSpawn: [0, -0.9, 0],
    exitPosition: [0, 1.4, 29],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -29], size: [5, 1, 5] },
      { id: 's1', type: 'sinking', position: [0, 0.6, -22], size: [2.8, 0.7, 2.8], sinkDelay: 0.8 },
      { id: 'm1', type: 'moving', position: [0, 0.7, -15], size: [3, 0.8, 3], moveOffset: [6, 0, 0], moveSpeed: 1.75 },
      { id: 'r1', type: 'rotating', position: [0, 0.7, -7.5], size: [7, 0.7, 2.0], rotateSpeed: 1.25 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.8, 0.5], size: [4, 0.8, 4] },
      { id: 's2', type: 'sinking', position: [-3.8, 0.8, 8], size: [2.5, 0.7, 2.5], sinkDelay: 0.75 },
      { id: 'm2', type: 'moving', position: [3.5, 0.9, 15.5], size: [2.8, 0.8, 2.8], moveOffset: [-5, 0, 0], moveSpeed: 1.8 },
      { id: 's3', type: 'sinking', position: [0, 0.9, 22.5], size: [2.6, 0.7, 2.6], sinkDelay: 0.75 },
      { id: 'exit', type: 'exit', position: [0, 1.0, 29], size: [5, 1, 5] }
    ],
    pillars: [
      { position: [-12, 4, -14], radius: 1.3, height: 12 },
      { position: [12, 4, -14], radius: 1.3, height: 12 },
      { position: [-12, 4, 14], radius: 1.3, height: 12 },
      { position: [12, 4, 14], radius: 1.3, height: 12 }
    ],
    collectibles: [{ id: 'c10', position: [0, 2.0, -7.5], name: 'Facility Master Key' }]
  },
  {
    id: 11,
    name: 'Flooded Reactor',
    subtitle: 'Cross the submerged core without alerting the stalker.',
    poolSize: [58, 120],
    waterLevel: 0,
    ambientColor: 0x0b2530,
    fogDensity: 0.028,
    monsterSpeed: 8.4,
    monsterDetectionRange: 24,
    spawnPosition: [0, 2.2, -54],
    monsterSpawn: [10, -0.9, -10],
    exitPosition: [0, 1.4, 54],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -54], size: [6, 1, 6] },
      { id: 'p1', type: 'static', position: [0, 0.6, -45], size: [2.6, 0.8, 4.5], color: 0x4b5563 },
      { id: 'b1', type: 'breaking', position: [-3.5, 0.65, -38], size: [2.5, 0.7, 2.5] },
      { id: 's1', type: 'sinking', position: [2.8, 0.7, -31], size: [2.6, 0.7, 2.6], sinkDelay: 0.85 },
      { id: 'm1', type: 'moving', position: [0, 0.75, -23], size: [3.0, 0.8, 3.0], moveOffset: [6, 0, 0], moveSpeed: 1.6 },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.8, -14], size: [4.5, 0.8, 4.5] },
      { id: 'r1', type: 'rotating', position: [0, 0.85, -4], size: [7.5, 0.7, 2.0], rotateSpeed: 1.2 },
      { id: 's2', type: 'sinking', position: [-4, 0.9, 5], size: [2.5, 0.7, 2.5], sinkDelay: 0.8 },
      { id: 'b2', type: 'breaking', position: [3.5, 0.95, 13], size: [2.5, 0.7, 2.5] },
      { id: 'cp2', type: 'checkpoint', position: [0, 1.0, 22], size: [4.5, 0.8, 4.5] },
      { id: 'm2', type: 'moving', position: [0, 1.0, 31], size: [2.8, 0.8, 2.8], moveOffset: [-6, 0, 0], moveSpeed: 1.75 },
      { id: 's3', type: 'sinking', position: [0, 1.05, 40], size: [2.4, 0.7, 2.4], sinkDelay: 0.75 },
      { id: 'p2', type: 'static', position: [0, 1.05, 47], size: [2.6, 0.8, 3.0] },
      { id: 'exit', type: 'exit', position: [0, 1.1, 54], size: [6, 1, 6] }
    ],
    pillars: [
      { position: [-11, 4, -40], radius: 1.4, height: 14 },
      { position: [11, 4, -40], radius: 1.4, height: 14 },
      { position: [-11, 4, -4], radius: 1.4, height: 14 },
      { position: [11, 4, -4], radius: 1.4, height: 14 },
      { position: [-11, 4, 32], radius: 1.4, height: 14 },
      { position: [11, 4, 32], radius: 1.4, height: 14 }
    ],
    collectibles: [
      { id: 'c11_core', position: [-3.5, 1.8, -38], name: 'Reactor Core Shard' },
      { id: 'c11_badge', position: [3.5, 2.1, 13], name: 'Engineer Badge' }
    ]
  },
  {
    id: 12,
    name: 'Abyssal Trench',
    subtitle: 'Pitch-black waters. Trust your ears.',
    poolSize: [54, 130],
    waterLevel: 0,
    ambientColor: 0x06131c,
    fogDensity: 0.036,
    blackoutInterval: 7.0,
    monsterSpeed: 8.8,
    monsterDetectionRange: 25,
    spawnPosition: [0, 2.2, -58],
    monsterSpawn: [-10, -0.9, -12],
    exitPosition: [0, 1.4, 58],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 0.5, -58], size: [6, 1, 6] },
      { id: 'f1', type: 'floating', position: [0, 0.6, -49], size: [3.0, 0.7, 3.0] },
      { id: 's1', type: 'sinking', position: [-4, 0.65, -41], size: [2.5, 0.7, 2.5], sinkDelay: 0.8 },
      { id: 's2', type: 'sinking', position: [4, 0.7, -33], size: [2.5, 0.7, 2.5], sinkDelay: 0.8 },
      { id: 'safe_mid', type: 'safe', position: [-10, 0.75, -24], size: [3.5, 0.9, 3.5] },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.8, -22], size: [4.5, 0.8, 4.5] },
      { id: 'm1', type: 'moving', position: [0, 0.85, -12], size: [2.8, 0.8, 2.8], moveOffset: [5.5, 0, 0], moveSpeed: 1.8 },
      { id: 'b1', type: 'breaking', position: [0, 0.9, -2], size: [2.5, 0.7, 2.5] },
      { id: 'r1', type: 'rotating', position: [0, 0.9, 8], size: [7.0, 0.7, 2.0], rotateSpeed: 1.35 },
      { id: 'cp2', type: 'checkpoint', position: [0, 0.95, 19], size: [4.5, 0.8, 4.5] },
      { id: 's3', type: 'sinking', position: [-3.5, 1.0, 29], size: [2.4, 0.7, 2.4], sinkDelay: 0.7 },
      { id: 'm2', type: 'moving', position: [3.5, 1.0, 38], size: [2.6, 0.8, 2.6], moveOffset: [-5, 0, 0], moveSpeed: 1.85 },
      { id: 'b2', type: 'breaking', position: [0, 1.05, 48], size: [2.4, 0.7, 2.4] },
      { id: 'exit', type: 'exit', position: [0, 1.1, 58], size: [6, 1, 6] }
    ],
    pillars: [
      { position: [-9, 4, -42], radius: 1.3, height: 14 },
      { position: [9, 4, -26], radius: 1.3, height: 14 },
      { position: [-9, 4, 2], radius: 1.3, height: 14 },
      { position: [9, 4, 26], radius: 1.3, height: 14 },
      { position: [-9, 4, 44], radius: 1.3, height: 14 }
    ],
    collectibles: [
      { id: 'c12_relic', position: [-10, 2.0, -24], name: 'Abyssal Relic' },
      { id: 'c12_log', position: [0, 2.1, -2], name: 'Diver Voice Log' }
    ]
  },
  {
    id: 13,
    name: 'Surface Escape',
    subtitle: 'One final sprint to the surface.',
    poolSize: [60, 140],
    waterLevel: 0,
    ambientColor: 0x16384a,
    fogDensity: 0.022,
    monsterSpeed: 9.2,
    monsterDetectionRange: 26,
    spawnPosition: [0, 6.2, -62],
    monsterSpawn: [8, -0.8, 0],
    exitPosition: [0, 1.4, 62],
    platforms: [
      { id: 'start', type: 'safe', position: [0, 4.5, -62], size: [6, 1, 6] },
      { id: 'cp1', type: 'checkpoint', position: [0, 0.7, -28], size: [5, 0.8, 5] },
      { id: 's1', type: 'sinking', position: [-3.5, 0.8, -19], size: [2.5, 0.7, 2.5], sinkDelay: 0.75 },
      { id: 'm1', type: 'moving', position: [3.5, 0.85, -10], size: [2.8, 0.8, 2.8], moveOffset: [-6, 0, 0], moveSpeed: 1.85 },
      { id: 'r1', type: 'rotating', position: [0, 0.9, 0], size: [8.0, 0.7, 2.0], rotateSpeed: 1.4 },
      { id: 'cp2', type: 'checkpoint', position: [0, 0.95, 11], size: [4.5, 0.8, 4.5] },
      { id: 'b1', type: 'breaking', position: [-3.5, 1.0, 21], size: [2.4, 0.7, 2.4] },
      { id: 's2', type: 'sinking', position: [3.5, 1.0, 30], size: [2.4, 0.7, 2.4], sinkDelay: 0.7 },
      { id: 'm2', type: 'moving', position: [0, 1.05, 40], size: [2.6, 0.8, 2.6], moveOffset: [6, 0, 0], moveSpeed: 1.9 },
      { id: 'cp3', type: 'checkpoint', position: [0, 1.05, 49], size: [4.0, 0.8, 4.0] },
      { id: 's3', type: 'sinking', position: [0, 1.1, 55.5], size: [2.4, 0.7, 2.4], sinkDelay: 0.7 },
      { id: 'exit', type: 'exit', position: [0, 1.15, 62], size: [6, 1, 6] }
    ],
    pillars: [
      { position: [-12, 4, -20], radius: 1.4, height: 14 },
      { position: [12, 4, -20], radius: 1.4, height: 14 },
      { position: [-12, 4, 15], radius: 1.4, height: 14 },
      { position: [12, 4, 15], radius: 1.4, height: 14 },
      { position: [-12, 4, 45], radius: 1.4, height: 14 },
      { position: [12, 4, 45], radius: 1.4, height: 14 }
    ],
    collectibles: [
      { id: 'c13_seal', position: [0, 2.1, 0], name: 'Surface Hatch Seal' }
    ],
    waterslide: {
      entryPosition: [0, 4.8, -56],
      points: [
        [0, 4.5, -56],
        [5, 3.3, -47],
        [-5, 2.1, -38],
        [0, 1.4, -29]
      ]
    }
  }
];
