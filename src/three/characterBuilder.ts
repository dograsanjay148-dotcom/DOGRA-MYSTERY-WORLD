import * as THREE from 'three';
import { OutfitConfig } from '../types/game';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  cape: THREE.Mesh;
  prismCore: THREE.Mesh;
  headGroup: THREE.Group;
}

export function buildExplorerCharacter(outfit: OutfitConfig): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const tunicMat = new THREE.MeshStandardMaterial({
    color: outfit.tunicColor,
    roughness: outfit.roughness,
    metalness: outfit.metalness,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: outfit.trimColor,
    roughness: Math.max(0.15, outfit.roughness - 0.22),
    metalness: Math.min(0.95, outfit.metalness + 0.35),
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: outfit.accentColor,
    roughness: 0.32,
    metalness: 0.45,
  });

  const capeMat = new THREE.MeshStandardMaterial({
    color: outfit.capeColor,
    roughness: 0.85,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: '#d9a47e',
    roughness: 0.65,
    metalness: 0.02,
  });

  const bootMat = new THREE.MeshStandardMaterial({
    color: '#1e1b18',
    roughness: 0.75,
    metalness: 0.15,
  });

  const visorMat = new THREE.MeshStandardMaterial({
    color: outfit.visorColor,
    emissive: outfit.visorColor,
    emissiveIntensity: 1.6,
    roughness: 0.15,
    metalness: 0.2,
  });

  // 1. Legs & Boots (pivoted at hip y = 0.62)
  const makeLeg = (xOffset: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.62, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.36, 10), tunicMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.26), bootMat);
    boot.position.set(0, -0.49, 0.03);
    boot.castShadow = true;
    legPivot.add(boot);

    const bootBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.05, 0.27), trimMat);
    bootBuckle.position.set(0, -0.39, 0.03);
    legPivot.add(bootBuckle);

    return legPivot;
  };

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);
  bodyGroup.add(leftLeg, rightLeg);

  // 2. Torso Tunic (Primary Silhouette)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.64, 12), tunicMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Chest Sash / Crest
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.34), trimMat);
  sash.position.set(0, 0.66, 0);
  sash.castShadow = true;
  bodyGroup.add(sash);

  const chestMedallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), visorMat);
  chestMedallion.position.set(0, 1.04, 0.24);
  bodyGroup.add(chestMedallion);

  // Shoulder Pauldrons
  const pauldronGeo = new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
  const leftPauldron = new THREE.Mesh(pauldronGeo, trimMat);
  leftPauldron.position.set(-0.31, 1.2, 0);
  leftPauldron.rotation.z = 0.35;
  leftPauldron.castShadow = true;
  const rightPauldron = new THREE.Mesh(pauldronGeo, trimMat);
  rightPauldron.position.set(0.31, 1.2, 0);
  rightPauldron.rotation.z = -0.35;
  rightPauldron.castShadow = true;
  bodyGroup.add(leftPauldron, rightPauldron);

  // 3. Arms (pivoted at shoulders y = 1.18)
  const makeArm = (xOffset: number): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 1.18, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.38, 10), tunicMat);
    sleeve.position.y = -0.19;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.14, 10), accentMat);
    gauntlet.position.y = -0.38;
    armPivot.add(gauntlet);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    hand.position.y = -0.47;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = makeArm(-0.32);
  const rightArm = makeArm(0.32);
  bodyGroup.add(leftArm, rightArm);

  // 4. Flowing Explorer Cape (pivoted at upper back)
  const capeGeo = new THREE.PlaneGeometry(0.52, 0.78, 1, 3);
  capeGeo.translate(0, -0.39, 0);
  const cape = new THREE.Mesh(capeGeo, capeMat);
  cape.position.set(0, 1.22, -0.22);
  cape.rotation.x = 0.18;
  cape.castShadow = true;
  bodyGroup.add(cape);

  // 5. Aether Prism Backpack & Glowing Core
  const packFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.18), trimMat);
  packFrame.position.set(0, 0.98, -0.25);
  packFrame.castShadow = true;
  bodyGroup.add(packFrame);

  const prismCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), visorMat);
  prismCore.position.set(0, 1.0, -0.36);
  bodyGroup.add(prismCore);

  // 6. Head, Explorer Hood/Turban Crest & Visor
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.44, 0);
  bodyGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Explorer Hood / Crown Crest
  const hoodCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    tunicMat
  );
  hoodCap.position.y = 0.03;
  hoodCap.rotation.x = -0.22;
  hoodCap.castShadow = true;
  headGroup.add(hoodCap);

  const browBand = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 8, 20), trimMat);
  browBand.rotation.x = Math.PI / 2 - 0.15;
  browBand.position.y = 0.07;
  headGroup.add(browBand);

  const crestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), visorMat);
  crestGem.position.set(0, 0.13, 0.2);
  headGroup.add(crestGem);

  // Glowing Aether Visor Eyes
  const visorStrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.08), visorMat);
  visorStrip.position.set(0, 0.02, 0.175);
  headGroup.add(visorStrip);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    cape,
    prismCore,
    headGroup,
  };
}

export function animateExplorerCharacter(
  rig: CharacterRig,
  time: number,
  moveSpeedRatio: number, // 0 = idle, 1 = full run
  isAirborne: boolean
): void {
  rig.prismCore.rotation.y = time * 2.2;
  rig.prismCore.rotation.x = Math.sin(time * 1.5) * 0.35;

  if (isAirborne) {
    rig.leftLeg.rotation.x = -0.45;
    rig.rightLeg.rotation.x = 0.35;
    rig.leftArm.rotation.x = -0.8;
    rig.rightArm.rotation.x = -0.8;
    rig.cape.rotation.x = 0.55;
    rig.bodyGroup.position.y = 0;
    return;
  }

  if (moveSpeedRatio > 0.06) {
    const stride = time * (9.5 + moveSpeedRatio * 3.5);
    const amp = 0.65 * Math.min(1, moveSpeedRatio);
    rig.leftLeg.rotation.x = Math.sin(stride) * amp;
    rig.rightLeg.rotation.x = -Math.sin(stride) * amp;
    rig.leftArm.rotation.x = -Math.sin(stride) * amp * 0.85;
    rig.rightArm.rotation.x = Math.sin(stride) * amp * 0.85;
    rig.bodyGroup.position.y = Math.abs(Math.sin(stride)) * 0.06 * moveSpeedRatio;
    rig.bodyGroup.rotation.x = 0.12 * moveSpeedRatio;
    rig.cape.rotation.x = 0.32 + Math.sin(stride * 2) * 0.12 * moveSpeedRatio;
    rig.headGroup.rotation.y = Math.sin(stride * 0.5) * 0.05;
  } else {
    const breathe = Math.sin(time * 2.2);
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0, 0.15);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0, 0.15);
    rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, breathe * 0.05, 0.15);
    rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, -breathe * 0.05, 0.15);
    rig.bodyGroup.position.y = breathe * 0.02;
    rig.bodyGroup.rotation.x = THREE.MathUtils.lerp(rig.bodyGroup.rotation.x, 0, 0.15);
    rig.cape.rotation.x = 0.16 + breathe * 0.04;
    rig.headGroup.rotation.y = Math.sin(time * 0.9) * 0.08;
  }
}
