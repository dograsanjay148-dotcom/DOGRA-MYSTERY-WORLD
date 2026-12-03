import * as THREE from 'three';
import { Difficulty, MissionConfig, WorldConfig } from '../types/game';
import { createRuneCircleTexture, createWorldGroundTexture } from './proceduralTextures';

export interface CylinderCollider {
  x: number;
  z: number;
  radius: number;
}

export interface CollectibleOrb {
  id: string;
  kind: 'orb' | 'coin';
  mesh: THREE.Group;
  x: number;
  z: number;
  collected: boolean;
  baseY: number;
}

export interface HiddenRelic {
  id: string;
  mesh: THREE.Group;
  beacon: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  x: number;
  z: number;
  revealed: boolean;
  revealTimer: number;
  collected: boolean;
}

export interface SecretChest {
  id: string;
  mesh: THREE.Group;
  lidPivot: THREE.Group;
  x: number;
  z: number;
  opened: boolean;
}

export interface ShadowSentinel {
  id: string;
  mesh: THREE.Group;
  visionCone: THREE.Mesh;
  eyeMat: THREE.MeshStandardMaterial;
  waypoints: THREE.Vector2[];
  currentWaypoint: number;
  speed: number;
  visionRange: number;
  stunTimer: number;
  facingAngle: number;
}

export interface SpinningHazard {
  id: string;
  kind: 'blade' | 'spikes';
  mesh: THREE.Group;
  rotator?: THREE.Group;
  spikesGroup?: THREE.Group;
  x: number;
  z: number;
  radius: number;
  phase: number;
  active: boolean;
}

export interface RuneBridge {
  mesh: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  revealedTimer: number;
}

export interface SecretDoorEntity {
  group: THREE.Group;
  leftLeaf: THREE.Mesh;
  rightLeaf: THREE.Mesh;
  keystoneMat: THREE.MeshStandardMaterial;
  portalGroup: THREE.Group;
  portalRing1: THREE.Mesh;
  portalRing2: THREE.Mesh;
  doorZ: number;
  portalZ: number;
  unlocked: boolean;
  openProgress: number; // 0..1
}

export interface BuiltWorld {
  colliders: CylinderCollider[];
  collectibles: CollectibleOrb[];
  relics: HiddenRelic[];
  chests: SecretChest[];
  sentinels: ShadowSentinel[];
  hazards: SpinningHazard[];
  runeBridges: RuneBridge[];
  secretDoor: SecretDoorEntity;
  animatedProps: { mesh: THREE.Object3D; speed: number; axis: 'y' | 'z' }[];
  ambientParticles: THREE.Points;
  walkableZones: { xMin: number; xMax: number; zMin: number; zMax: number; isBridge?: RuneBridge }[];
}

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWorldPillarOrTree(
  world: WorldConfig,
  rng: () => number
): { group: THREE.Group; radius: number } {
  const group = new THREE.Group();
  const accentMat = new THREE.MeshStandardMaterial({
    color: world.accentHex,
    emissive: world.accentHex,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.4,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: world.groundSecondary,
    roughness: 0.85,
    metalness: 0.1,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: world.crystalHex,
    emissive: world.crystalHex,
    emissiveIntensity: 0.7,
    roughness: 0.15,
    metalness: 0.2,
  });

  if (world.id === 'emerald_ruins') {
    // Composite Ancient Spirit Tree + Carved Stone Plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.55, 8), stoneMat);
    plinth.position.y = 0.275;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 2.8, 7), new THREE.MeshStandardMaterial({
      color: '#4a3525',
      roughness: 0.9,
      metalness: 0.05,
    }));
    trunk.position.y = 1.65;
    trunk.castShadow = true;
    group.add(trunk);

    const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), crystalMat);
    canopy1.position.set(0, 3.4, 0);
    canopy1.scale.set(1.2, 0.78, 1.2);
    canopy1.castShadow = true;
    group.add(canopy1);

    const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), accentMat);
    canopy2.position.set(0.45, 4.1, 0.2);
    group.add(canopy2);

    const runeRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 24), accentMat);
    runeRing.rotation.x = Math.PI / 2;
    runeRing.position.y = 0.65;
    group.add(runeRing);

    return { group, radius: 1.25 };
  }

  if (world.id === 'ember_caverns') {
    // Composite Basalt Spire + Glowing Amber/Ruby Crystal Cluster
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.3, 0.7, 6), stoneMat);
    base.position.y = 0.35;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const mainCrystal = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.2, 6), crystalMat);
    mainCrystal.position.y = 2.0;
    mainCrystal.castShadow = true;
    group.add(mainCrystal);

    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3 + rng() * 0.4;
      const sideCrystal = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 5), accentMat);
      sideCrystal.position.set(Math.cos(angle) * 0.65, 1.2, Math.sin(angle) * 0.65);
      sideCrystal.rotation.z = -Math.cos(angle) * 0.32;
      sideCrystal.rotation.x = Math.sin(angle) * 0.32;
      sideCrystal.castShadow = true;
      group.add(sideCrystal);
    }

    return { group, radius: 1.2 };
  }

  if (world.id === 'celestial_sanctum') {
    // Marble & Brass Astrolabe Pillar
    const marbleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35, metalness: 0.15 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.25, metalness: 0.85 });

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 1.8), marbleMat);
    pedestal.position.y = 0.25;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    group.add(pedestal);

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 3.0, 12), marbleMat);
    column.position.y = 1.95;
    column.castShadow = true;
    group.add(column);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.25, 12), brassMat);
    collar.position.y = 3.5;
    group.add(collar);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);
    orb.position.y = 4.25;
    group.add(orb);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 8, 24), brassMat);
    halo.position.y = 4.25;
    halo.rotation.x = Math.PI / 3;
    group.add(halo);

    return { group, radius: 1.15 };
  }

  // Frozen Citadel: Runic Ice Monolith
  const iceMat = new THREE.MeshStandardMaterial({
    color: '#7dd3fc',
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.88,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.6, 6), stoneMat);
  base.position.y = 0.3;
  base.castShadow = true;
  group.add(base);

  const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 3.6, 6), iceMat);
  obelisk.position.y = 2.2;
  obelisk.castShadow = true;
  group.add(obelisk);

  const runeBand = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 6, 6), crystalMat);
  runeBand.rotation.x = Math.PI / 2;
  runeBand.position.y = 2.0;
  group.add(runeBand);

  return { group, radius: 1.18 };
}

export function buildMissionWorld(
  scene: THREE.Scene,
  world: WorldConfig,
  mission: MissionConfig,
  difficulty: Difficulty,
  maxAnisotropy: number
): BuiltWorld {
  const rng = createSeededRng(mission.seed);
  const colliders: CylinderCollider[] = [];
  const collectibles: CollectibleOrb[] = [];
  const relics: HiddenRelic[] = [];
  const chests: SecretChest[] = [];
  const sentinels: ShadowSentinel[] = [];
  const hazards: SpinningHazard[] = [];
  const runeBridges: RuneBridge[] = [];
  const animatedProps: { mesh: THREE.Object3D; speed: number; axis: 'y' | 'z' }[] = [];

  const groundTex = createWorldGroundTexture(world, maxAnisotropy);
  const runeTex = createRuneCircleTexture(world.accentHex);

  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.78,
    metalness: 0.12,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: world.groundSecondary,
    roughness: 0.7,
    metalness: 0.2,
  });

  // Main Sanctuary Courtyard (x: -22..22, z: -12..20)
  const mainPlatform = new THREE.Mesh(new THREE.BoxGeometry(44, 2.4, 32), groundMat);
  mainPlatform.position.set(0, -1.2, 4);
  mainPlatform.receiveShadow = true;
  scene.add(mainPlatform);

  // Decorative Stone Trim around courtyard
  const mainRim = new THREE.Mesh(new THREE.BoxGeometry(44.8, 0.4, 32.8), rimMat);
  mainRim.position.set(0, -0.22, 4);
  mainRim.receiveShadow = true;
  scene.add(mainRim);

  // Center Sacred Rune Seal Decal (offset y = 0.025 to avoid Z-fighting)
  const centerSealMat = new THREE.MeshBasicMaterial({
    map: runeTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const centerSeal = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), centerSealMat);
  centerSeal.rotation.x = -Math.PI / 2;
  centerSeal.position.set(0, 0.025, 3);
  scene.add(centerSeal);

  // Northern Sanctum Terrace (x: -16..16, z: -25..-15.5)
  const northPlatform = new THREE.Mesh(new THREE.BoxGeometry(32, 2.4, 10), groundMat);
  northPlatform.position.set(0, -1.2, -20.5);
  northPlatform.receiveShadow = true;
  scene.add(northPlatform);

  // Central Stone Causeway across chasm (z: -15.5..-12, x: -3.2..3.2)
  const causeway = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.2, 3.8), rimMat);
  causeway.position.set(0, -0.6, -13.75);
  causeway.receiveShadow = true;
  scene.add(causeway);

  // Flanking Pulse-Revealed Rune Bridges (x = -11 and x = +11)
  const buildRuneBridge = (bx: number): RuneBridge => {
    const bridgeGroup = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({
      color: world.crystalHex,
      emissive: world.crystalHex,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.14,
      roughness: 0.2,
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 3.8), bMat);
    slab.position.set(bx, -0.14, -13.75);
    bridgeGroup.add(slab);
    scene.add(bridgeGroup);
    return {
      mesh: bridgeGroup,
      mat: bMat,
      xMin: bx - 1.9,
      xMax: bx + 1.9,
      zMin: -15.6,
      zMax: -11.9,
      revealedTimer: 0,
    };
  };

  runeBridges.push(buildRuneBridge(-11), buildRuneBridge(11));

  // Walkable Zones
  const walkableZones: BuiltWorld['walkableZones'] = [
    { xMin: -21.4, xMax: 21.4, zMin: -11.6, zMax: 19.4 }, // Main courtyard
    { xMin: -15.4, xMax: 15.4, zMin: -24.8, zMax: -15.6 }, // Northern Sanctum
    { xMin: -3.1, xMax: 3.1, zMin: -15.8, zMax: -11.4 }, // Center causeway
    { xMin: -12.8, xMax: -9.2, zMin: -15.8, zMax: -11.4, isBridge: runeBridges[0] },
    { xMin: 9.2, xMax: 12.8, zMin: -15.8, zMax: -11.4, isBridge: runeBridges[1] },
  ];

  // Glowing Void / Magma / Mist Plane below chasm
  const chasmMat = new THREE.MeshBasicMaterial({
    color: world.id === 'ember_caverns' ? '#ea580c' : world.accentHex,
    transparent: true,
    opacity: world.id === 'ember_caverns' ? 0.55 : 0.22,
  });
  const chasmPlane = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), chasmMat);
  chasmPlane.rotation.x = -Math.PI / 2;
  chasmPlane.position.y = -4.8;
  scene.add(chasmPlane);

  // Outer Scenic Floating Islands & Monoliths (natural perimeter framing, no boxy wall!)
  const cliffMat = new THREE.MeshStandardMaterial({
    color: world.groundPrimary,
    roughness: 0.9,
    metalness: 0.05,
  });
  const spireCrystalMat = new THREE.MeshStandardMaterial({
    color: world.crystalHex,
    emissive: world.crystalHex,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + rng() * 0.2;
    const dist = 34 + rng() * 24;
    const ix = Math.cos(angle) * dist;
    const iz = Math.sin(angle) * dist;
    const iy = -3 + rng() * 6;

    const island = new THREE.Group();
    island.position.set(ix, iy, iz);

    const rock = new THREE.Mesh(new THREE.ConeGeometry(4 + rng() * 4, 9 + rng() * 6, 7), cliffMat);
    rock.rotation.x = Math.PI;
    rock.position.y = -3.5;
    island.add(rock);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(4 + rng() * 3, 3.8 + rng() * 2.5, 1.2, 7), rimMat);
    cap.position.y = 1.2;
    island.add(cap);

    if (i % 2 === 0) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4.5, 5), spireCrystalMat);
      spire.position.y = 3.8;
      island.add(spire);
    }

    scene.add(island);
  }

  // World 3 Celestial Astrolabe Rings in the sky
  if (world.id === 'celestial_sanctum' || world.id === 'emerald_ruins') {
    const brassRingMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: world.accentHex,
      emissiveIntensity: 0.25,
      metalness: 0.85,
      roughness: 0.2,
    });
    const skyRing = new THREE.Mesh(new THREE.TorusGeometry(28, 0.28, 10, 64), brassRingMat);
    skyRing.position.set(0, 14, -22);
    skyRing.rotation.x = Math.PI / 5;
    scene.add(skyRing);
    animatedProps.push({ mesh: skyRing, speed: 0.14, axis: 'z' });
  }

  // Ancient Secret Door & Dimensional Portal on Northern Terrace (z = -18.5)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(0, 0, -18.5);
  scene.add(doorGroup);

  const archMat = new THREE.MeshStandardMaterial({ color: world.groundSecondary, roughness: 0.65, metalness: 0.25 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.25, metalness: 0.85 });
  const doorLeafMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.55 });
  const keystoneMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#ef4444',
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Arch pillars
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 1.4), archMat);
  leftPillar.position.set(-2.6, 2.6, 0);
  leftPillar.castShadow = true;
  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 1.4), archMat);
  rightPillar.position.set(2.6, 2.6, 0);
  rightPillar.castShadow = true;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.1, 1.6), archMat);
  lintel.position.set(0, 5.4, 0);
  lintel.castShadow = true;
  const lintelTrim = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.25, 1.72), goldTrimMat);
  lintelTrim.position.set(0, 4.9, 0);
  const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), keystoneMat);
  keystone.position.set(0, 5.5, 0.85);
  doorGroup.add(leftPillar, rightPillar, lintel, lintelTrim, keystone);

  // Sliding Door Leaves
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.95, 4.6, 0.5), doorLeafMat);
  leftLeaf.position.set(-0.98, 2.3, 0);
  leftLeaf.castShadow = true;
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.95, 4.6, 0.5), doorLeafMat);
  rightLeaf.position.set(0.98, 2.3, 0);
  rightLeaf.castShadow = true;
  doorGroup.add(leftLeaf, rightLeaf);

  // Register pillars as colliders
  colliders.push({ x: -2.6, z: -18.5, radius: 1.0 }, { x: 2.6, z: -18.5, radius: 1.0 });

  // Dimensional Portal behind the Secret Door (z = -22.2)
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 2.4, -22.2);
  scene.add(portalGroup);

  const portalRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.0, 0.16, 12, 36),
    new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.2,
    })
  );
  const portalRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.1, 10, 32),
    new THREE.MeshStandardMaterial({
      color: world.crystalHex,
      emissive: world.crystalHex,
      emissiveIntensity: 1.4,
    })
  );
  const portalCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 32),
    new THREE.MeshBasicMaterial({
      color: world.crystalHex,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  portalGroup.add(portalRing1, portalRing2, portalCore);

  // Courtyard Landmarks / Pillars (6–9 pillars depending on seed)
  const propCount = 6 + Math.floor(rng() * 4);
  const placedPoints: { x: number; z: number; r: number }[] = [
    { x: 0, z: 16, r: 4.0 }, // keep spawn clear
    { x: 0, z: -13.5, r: 3.5 }, // keep causeway approach clear
  ];

  const isPointClear = (px: number, pz: number, minDist: number): boolean => {
    for (const pt of placedPoints) {
      const dx = px - pt.x;
      const dz = pz - pt.z;
      if (dx * dx + dz * dz < (minDist + pt.r) * (minDist + pt.r)) return false;
    }
    return true;
  };

  for (let i = 0; i < propCount; i++) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const px = (rng() - 0.5) * 34;
      const pz = -8.5 + rng() * 24;
      if (isPointClear(px, pz, 2.2)) {
        const { group, radius } = buildWorldPillarOrTree(world, rng);
        group.position.set(px, 0, pz);
        group.rotation.y = rng() * Math.PI * 2;
        scene.add(group);
        colliders.push({ x: px, z: pz, radius });
        placedPoints.push({ x: px, z: pz, r: radius + 1.0 });
        break;
      }
    }
  }

  // Hidden Mystery Relics (camouflaged until struck by Aether Pulse)
  for (let i = 0; i < mission.relicsCount; i++) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const rx = (rng() - 0.5) * 36;
      const rz = -9.5 + rng() * 23;
      if (isPointClear(rx, rz, 2.0)) {
        const relicGroup = new THREE.Group();
        relicGroup.position.set(rx, 0, rz);

        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.58, 0.5, 8),
          new THREE.MeshStandardMaterial({ color: world.groundSecondary, roughness: 0.7, metalness: 0.2 })
        );
        pedestal.position.y = 0.25;
        relicGroup.add(pedestal);

        const coreMat = new THREE.MeshStandardMaterial({
          color: '#fbbf24',
          emissive: '#f59e0b',
          emissiveIntensity: 0.25,
          roughness: 0.2,
          metalness: 0.8,
          transparent: true,
          opacity: 0.22,
        });

        const relicObj = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), coreMat);
        relicObj.position.y = 1.15;
        relicGroup.add(relicObj);

        const relicHalo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 24), coreMat);
        relicHalo.position.y = 1.15;
        relicGroup.add(relicHalo);

        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.5, 7.5, 12, 1, true),
          new THREE.MeshBasicMaterial({
            color: '#fde047',
            transparent: true,
            opacity: 0.0,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        beacon.position.y = 3.8;
        relicGroup.add(beacon);

        scene.add(relicGroup);
        relics.push({
          id: `relic_${i}`,
          mesh: relicGroup,
          beacon,
          coreMat,
          x: rx,
          z: rz,
          revealed: false,
          revealTimer: 0,
          collected: false,
        });
        placedPoints.push({ x: rx, z: rz, r: 2.2 });
        break;
      }
    }
  }

  // Secret Treasure Chests (placed on Northern wings or outer courtyard alcoves)
  const chestSpots = [
    { x: -12.5, z: -20.5 },
    { x: 12.5, z: -20.5 },
    { x: -18.5, z: 14.5 },
    { x: 18.5, z: 14.5 },
  ];
  for (let i = 0; i < mission.chestsCount; i++) {
    const spot = chestSpots[(i + mission.levelInWorld) % chestSpots.length];
    const chestGroup = new THREE.Group();
    chestGroup.position.set(spot.x, 0, spot.z);

    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7, metalness: 0.15 });
    const claspMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.5,
      metalness: 0.85,
      roughness: 0.2,
    });

    const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 0.9), woodMat);
    box.position.y = 0.35;
    box.castShadow = true;
    chestGroup.add(box);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.7, -0.45);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.34, 0.92), woodMat);
    lid.position.set(0, 0.17, 0.45);
    lid.castShadow = true;
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.15), claspMat);
    clasp.position.set(0, 0.04, 0.92);
    lidPivot.add(lid, clasp);
    chestGroup.add(lidPivot);

    scene.add(chestGroup);
    chests.push({
      id: `chest_${i}`,
      mesh: chestGroup,
      lidPivot,
      x: spot.x,
      z: spot.z,
      opened: false,
    });
  }

  // Aether Energy Orbs & Gold Coins
  const orbMat = new THREE.MeshStandardMaterial({
    color: world.crystalHex,
    emissive: world.crystalHex,
    emissiveIntensity: 1.2,
    roughness: 0.15,
    metalness: 0.3,
  });
  const coinMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#d97706',
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.9,
  });

  for (let i = 0; i < mission.orbsCount; i++) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const ox = (rng() - 0.5) * 38;
      const oz = -10 + rng() * 27;
      if (isPointClear(ox, oz, 1.3)) {
        const g = new THREE.Group();
        g.position.set(ox, 0.85, oz);
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), orbMat);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 8, 20), coinMat);
        ring.rotation.x = Math.PI / 3;
        g.add(core, ring);
        scene.add(g);
        collectibles.push({
          id: `orb_${i}`,
          kind: 'orb',
          mesh: g,
          x: ox,
          z: oz,
          collected: false,
          baseY: 0.85,
        });
        placedPoints.push({ x: ox, z: oz, r: 1.1 });
        break;
      }
    }
  }

  // Extra Gold Coins (8 per level)
  for (let i = 0; i < 8; i++) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const cx = (rng() - 0.5) * 38;
      const cz = -10 + rng() * 27;
      if (isPointClear(cx, cz, 1.2)) {
        const g = new THREE.Group();
        g.position.set(cx, 0.75, cz);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 16), coinMat);
        disc.rotation.x = Math.PI / 2;
        g.add(disc);
        scene.add(g);
        collectibles.push({
          id: `coin_${i}`,
          kind: 'coin',
          mesh: g,
          x: cx,
          z: cz,
          collected: false,
          baseY: 0.75,
        });
        placedPoints.push({ x: cx, z: cz, r: 1.0 });
        break;
      }
    }
  }

  // Shadow Sentinels (Enemies with Patrol + Vision Cone)
  const diffSpeedMult = difficulty === 'easy' ? 0.72 : difficulty === 'hard' ? 1.35 : 1.0;
  const diffRangeMult = difficulty === 'easy' ? 0.8 : difficulty === 'hard' ? 1.25 : 1.0;

  for (let i = 0; i < mission.sentinelsCount; i++) {
    const startX = ((i % 2 === 0 ? -1 : 1) * (5 + rng() * 11));
    const startZ = -6 + rng() * 14;
    const endX = -startX * (0.6 + rng() * 0.4);
    const endZ = startZ + (rng() - 0.5) * 8;

    const sGroup = new THREE.Group();
    sGroup.position.set(startX, 0, startZ);

    const bodyMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.35, metalness: 0.75 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.4, metalness: 0.6 });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 1.8,
    });

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), bodyMat);
    core.position.y = 1.25;
    core.castShadow = true;
    const shoulderRing = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 20), trimMat);
    shoulderRing.position.y = 1.25;
    shoulderRing.rotation.x = Math.PI / 2;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), eyeMat);
    eye.position.set(0, 1.3, 0.52);

    const visionRange = 5.4 * diffRangeMult;
    const visionGeo = new THREE.ConeGeometry(visionRange * 0.52, visionRange, 16, 1, true);
    visionGeo.translate(0, -visionRange / 2, 0);
    visionGeo.rotateX(-Math.PI / 2);
    const visionCone = new THREE.Mesh(
      visionGeo,
      new THREE.MeshBasicMaterial({
        color: '#ef4444',
        transparent: true,
        opacity: 0.17,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    visionCone.position.set(0, 0.12, 0.4);

    sGroup.add(core, shoulderRing, eye, visionCone);
    scene.add(sGroup);

    sentinels.push({
      id: `sentinel_${i}`,
      mesh: sGroup,
      visionCone,
      eyeMat,
      waypoints: [new THREE.Vector2(startX, startZ), new THREE.Vector2(endX, endZ)],
      currentWaypoint: 1,
      speed: (2.3 + rng() * 1.1) * diffSpeedMult,
      visionRange,
      stunTimer: 0,
      facingAngle: 0,
    });
  }

  // Arcane Hazards (Spinning Blade Totems & Timed Spike Plates)
  for (let i = 0; i < mission.hazardsCount; i++) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const hx = (rng() - 0.5) * 32;
      const hz = -8 + rng() * 19;
      if (isPointClear(hx, hz, 2.2)) {
        const isBlade = i % 2 === 0;
        const hGroup = new THREE.Group();
        hGroup.position.set(hx, 0, hz);

        if (isBlade) {
          const hub = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.45, 0.65, 10),
            new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 })
          );
          hub.position.y = 0.32;
          hGroup.add(hub);

          const rotator = new THREE.Group();
          rotator.position.y = 0.48;
          const bladeMat = new THREE.MeshStandardMaterial({
            color: '#f97316',
            emissive: '#ea580c',
            emissiveIntensity: 0.9,
            metalness: 0.85,
            roughness: 0.2,
          });
          const bladeBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 0.24), bladeMat);
          rotator.add(bladeBar);
          hGroup.add(rotator);
          scene.add(hGroup);
          hazards.push({
            id: `hazard_${i}`,
            kind: 'blade',
            mesh: hGroup,
            rotator,
            x: hx,
            z: hz,
            radius: 1.75,
            phase: rng() * Math.PI * 2,
            active: true,
          });
        } else {
          const plate = new THREE.Mesh(
            new THREE.CylinderGeometry(1.25, 1.35, 0.14, 12),
            new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.6, metalness: 0.4 })
          );
          plate.position.y = 0.07;
          hGroup.add(plate);

          const spikesGroup = new THREE.Group();
          const spikeMat = new THREE.MeshStandardMaterial({
            color: '#f43f5e',
            emissive: '#e11d48',
            emissiveIntensity: 0.7,
            roughness: 0.25,
          });
          for (let s = 0; s < 5; s++) {
            const ang = (s * Math.PI * 2) / 5;
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 6), spikeMat);
            spike.position.set(Math.cos(ang) * 0.55, 0.45, Math.sin(ang) * 0.55);
            spikesGroup.add(spike);
          }
          hGroup.add(spikesGroup);
          scene.add(hGroup);
          hazards.push({
            id: `hazard_${i}`,
            kind: 'spikes',
            mesh: hGroup,
            spikesGroup,
            x: hx,
            z: hz,
            radius: 1.15,
            phase: rng() * Math.PI * 2,
            active: false,
          });
        }
        placedPoints.push({ x: hx, z: hz, r: 2.3 });
        break;
      }
    }
  }

  // Ambient Floating Magic Particles
  const particleCount = 120;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (rng() - 0.5) * 52;
    positions[i * 3 + 1] = 0.6 + rng() * 7.5;
    positions[i * 3 + 2] = -24 + rng() * 48;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: world.crystalHex,
    size: 0.18,
    transparent: true,
    opacity: 0.75,
  });
  const ambientParticles = new THREE.Points(pGeo, pMat);
  scene.add(ambientParticles);

  return {
    colliders,
    collectibles,
    relics,
    chests,
    sentinels,
    hazards,
    runeBridges,
    secretDoor: {
      group: doorGroup,
      leftLeaf,
      rightLeaf,
      keystoneMat,
      portalGroup,
      portalRing1,
      portalRing2,
      doorZ: -18.5,
      portalZ: -22.2,
      unlocked: false,
      openProgress: 0,
    },
    animatedProps,
    ambientParticles,
    walkableZones,
  };
}
