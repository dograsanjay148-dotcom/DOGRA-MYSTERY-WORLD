import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import {
  Difficulty,
  GameplayHudState,
  MissionConfig,
  OutfitConfig,
  WorldConfig,
} from '../types/game';
import { getDifficultyMultiplier } from '../utils/storage';
import { triggerHaptic } from '../utils/androidBridge';
import { animateExplorerCharacter, buildExplorerCharacter, CharacterRig } from './characterBuilder';
import { createContactShadowTexture, detectSoftwareWebGL } from './proceduralTextures';
import { buildMissionWorld, BuiltWorld } from './worldBuilder';

export interface GameEngineCallbacks {
  onHudUpdate: (hud: GameplayHudState) => void;
  onTriggerPuzzle: (kind: 'door' | 'chest', id: string) => void;
  onMissionWin: (stats: {
    score: number;
    timeSec: number;
    coinsEarned: number;
    diamondsEarned: number;
    relicsFound: number;
    orbsCollected: number;
    chestsOpened: number;
  }) => void;
  onMissionFail: () => void;
  onStatIncrement: (type: 'orbs' | 'relics' | 'chests' | 'pulse') => void;
}

const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _moveVec = new THREE.Vector3();

export class DograGameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  private worldConfig: WorldConfig;
  private mission: MissionConfig;
  private difficulty: Difficulty;
  private outfit: OutfitConfig;
  private callbacks: GameEngineCallbacks;

  private playerRig: CharacterRig;
  private playerShadow: THREE.Mesh;
  private builtWorld: BuiltWorld;
  private pulseRing: THREE.Mesh;
  private pulseRingMat: THREE.MeshBasicMaterial;
  private pulseActiveTimer = 0;

  // Player physics & state
  private playerPos = new THREE.Vector3(0, 0, 16);
  private playerVelY = 0;
  private playerYaw = Math.PI; // facing North (-Z)
  private isGrounded = true;
  private invulnTimer = 0;
  private shakeTimer = 0;
  private paused = false;
  private finished = false;

  // Input state
  private keys: Record<string, boolean> = {};
  private joystickX = 0;
  private joystickY = 0;

  // Gameplay counters
  private hearts: number;
  private maxHearts: number;
  private energy = 100;
  private maxEnergy = 100;
  private pulseCooldown = 0;
  private relicsFound = 0;
  private orbsCollected = 0;
  private chestsOpened = 0;
  private coinsEarned = 0;
  private diamondsEarned = 0;
  private score = 0;
  private elapsedSec = 0;
  private toastText: string | null = null;
  private toastTimer = 0;
  private hudSyncAcc = 0;

  constructor(
    container: HTMLElement,
    worldConfig: WorldConfig,
    mission: MissionConfig,
    difficulty: Difficulty,
    outfit: OutfitConfig,
    callbacks: GameEngineCallbacks
  ) {
    this.container = container;
    this.worldConfig = worldConfig;
    this.mission = mission;
    this.difficulty = difficulty;
    this.outfit = outfit;
    this.callbacks = callbacks;

    this.maxHearts = difficulty === 'easy' ? 5 : difficulty === 'hard' ? 3 : 4;
    this.hearts = this.maxHearts;

    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(worldConfig.skyHex);
    this.scene.fog = new THREE.FogExp2(worldConfig.fogHex, 0.017);

    // Studio Environment reflection map
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 160);
    this.camera.position.set(0, 8.5, 25);

    // 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(worldConfig.ambientHex, worldConfig.groundPrimary, 0.85);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(worldConfig.keyLightHex, 1.55);
    keyLight.position.set(16, 28, 18);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 80;
    const d = 28;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(worldConfig.crystalHex, 0.75);
    rimLight.position.set(-14, 10, -24);
    this.scene.add(rimLight);

    // Build World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.builtWorld = buildMissionWorld(this.scene, worldConfig, mission, difficulty, maxAniso);

    // Build Explorer Character
    this.playerRig = buildExplorerCharacter(outfit);
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.scene.add(this.playerRig.root);

    // Soft Grounded Contact Shadow under character
    const shadowTex = createContactShadowTexture();
    this.playerShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.3),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    this.playerShadow.rotation.x = -Math.PI / 2;
    this.playerShadow.position.set(this.playerPos.x, 0.03, this.playerPos.z);
    this.scene.add(this.playerShadow);

    // Expanding Aether Pulse Ring
    this.pulseRingMat = new THREE.MeshBasicMaterial({
      color: outfit.visorColor,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 48), this.pulseRingMat);
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.position.y = 0.14;
    this.scene.add(this.pulseRing);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHud();
    this.clock.start();
    this.tick();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (e.code === 'Space') this.triggerJump();
    if (e.code === 'KeyE') this.triggerPulse();
    if (e.code === 'KeyF') this.triggerInteract();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
  }

  public setJoystick(x: number, y: number) {
    this.joystickX = x;
    this.joystickY = y;
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (!paused) {
      this.clock.getDelta();
    }
  }

  public showToast(msg: string, duration = 2.6) {
    this.toastText = msg;
    this.toastTimer = duration;
    this.emitHud();
  }

  public triggerJump() {
    if (this.paused || this.finished) return;
    if (this.isGrounded) {
      this.playerVelY = 8.4;
      this.isGrounded = false;
      soundEngine.playJump();
    }
  }

  public triggerPulse() {
    if (this.paused || this.finished) return;
    if (this.pulseCooldown > 0) return;

    const pulseRadius = 11.5 * (1 + this.outfit.pulseRangeBonus / 100);
    this.pulseCooldown = 2.4;
    this.pulseActiveTimer = 0.75;
    this.energy = Math.max(0, this.energy - 10);
    this.callbacks.onStatIncrement('pulse');
    soundEngine.playPulseScan();
    triggerHaptic(35);

    // Reveal nearby hidden relics
    for (const relic of this.builtWorld.relics) {
      if (relic.collected) continue;
      const dist = Math.hypot(relic.x - this.playerPos.x, relic.z - this.playerPos.z);
      if (dist <= pulseRadius + 5) {
        relic.revealed = true;
        relic.revealTimer = this.difficulty === 'easy' ? 14 : this.difficulty === 'hard' ? 7 : 10;
      }
    }

    // Reveal invisible rune bridges
    for (const bridge of this.builtWorld.runeBridges) {
      bridge.revealedTimer = this.difficulty === 'easy' ? 14 : this.difficulty === 'hard' ? 8 : 11;
    }

    // Stun nearby Shadow Sentinels
    let stunnedCount = 0;
    for (const sentinel of this.builtWorld.sentinels) {
      const dist = Math.hypot(
        sentinel.mesh.position.x - this.playerPos.x,
        sentinel.mesh.position.z - this.playerPos.z
      );
      if (dist <= pulseRadius * 0.85) {
        sentinel.stunTimer = this.difficulty === 'hard' ? 2.8 : 4.2;
        stunnedCount++;
      }
    }
    if (stunnedCount > 0) {
      this.score += 35 * stunnedCount;
    }
  }

  public triggerInteract() {
    if (this.paused || this.finished) return;
    const prompt = this.computeNearPrompt();
    if (!prompt) return;

    if (prompt.kind === 'chest') {
      const chest = this.builtWorld.chests.find((c) => c.id === prompt.id);
      if (chest && !chest.opened) {
        chest.opened = true;
        this.chestsOpened++;
        this.coinsEarned += 45;
        this.diamondsEarned += 3;
        this.score += Math.round(250 * getDifficultyMultiplier(this.difficulty));
        this.callbacks.onStatIncrement('chests');
        soundEngine.playDoorUnlock();
        triggerHaptic(45);
        this.emitHud();
      }
      return;
    }

    if (prompt.kind === 'door') {
      if (this.relicsFound < this.mission.relicsCount) {
        soundEngine.playPuzzleFail();
        return;
      }
      if (!this.builtWorld.secretDoor.unlocked) {
        this.setPaused(true);
        this.callbacks.onTriggerPuzzle('door', prompt.id);
      }
    }
  }

  public unlockSecretDoor() {
    const door = this.builtWorld.secretDoor;
    if (door.unlocked) return;
    door.unlocked = true;
    door.keystoneMat.color.set('#10b981');
    door.keystoneMat.emissive.set('#10b981');
    this.score += Math.round(450 * getDifficultyMultiplier(this.difficulty));
    this.shakeTimer = 0.45;
    soundEngine.playDoorUnlock();
    triggerHaptic(60);
    this.setPaused(false);
    this.emitHud();
  }

  private computeNearPrompt(): GameplayHudState['nearPrompt'] {
    // Check Secret Chests
    for (const chest of this.builtWorld.chests) {
      if (chest.opened) continue;
      const dist = Math.hypot(chest.x - this.playerPos.x, chest.z - this.playerPos.z);
      if (dist < 2.6) {
        return { kind: 'chest', locked: false, id: chest.id };
      }
    }
    // Check Secret Door
    const doorDist = Math.hypot(0 - this.playerPos.x, this.builtWorld.secretDoor.doorZ - this.playerPos.z);
    if (!this.builtWorld.secretDoor.unlocked && doorDist < 3.4) {
      return {
        kind: 'door',
        locked: this.relicsFound < this.mission.relicsCount,
        id: 'secret_door',
      };
    }
    return null;
  }

  private isWalkable(x: number, z: number): boolean {
    for (const zone of this.builtWorld.walkableZones) {
      if (x >= zone.xMin && x <= zone.xMax && z >= zone.zMin && z <= zone.zMax) {
        if (zone.isBridge && zone.isBridge.revealedTimer <= 0 && this.isGrounded) {
          return false;
        }
        return true;
      }
    }
    return false;
  }

  private resolveCollisions(nx: number, nz: number): { x: number; z: number } {
    let x = nx;
    let z = nz;

    // Collide against pillars/trees
    const playerRad = 0.55;
    for (const col of this.builtWorld.colliders) {
      const dx = x - col.x;
      const dz = z - col.z;
      const minD = col.radius + playerRad;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        x = col.x + (dx / d) * minD;
        z = col.z + (dz / d) * minD;
      }
    }

    // Collide against closed Secret Door leaves
    const door = this.builtWorld.secretDoor;
    if (!door.unlocked || door.openProgress < 0.7) {
      if (Math.abs(x) < 2.2 && Math.abs(z - door.doorZ) < 0.85) {
        z = z > door.doorZ ? door.doorZ + 0.85 : door.doorZ - 0.85;
      }
    }

    // Keep inside walkable platform bounds (allow leaping slightly when airborne)
    if (!this.isWalkable(x, z) && this.isGrounded) {
      if (this.isWalkable(x, this.playerPos.z)) {
        z = this.playerPos.z;
      } else if (this.isWalkable(this.playerPos.x, z)) {
        x = this.playerPos.x;
      } else {
        x = this.playerPos.x;
        z = this.playerPos.z;
      }
    }

    // Hard world clamp
    x = THREE.MathUtils.clamp(x, -21.4, 21.4);
    z = THREE.MathUtils.clamp(z, -24.6, 19.4);

    return { x, z };
  }

  private applyDamage(knockFromX: number, knockFromZ: number) {
    if (this.invulnTimer > 0 || this.finished) return;
    this.hearts = Math.max(0, this.hearts - 1);
    this.invulnTimer = 1.8;
    this.shakeTimer = 0.35;
    soundEngine.playDamage();
    triggerHaptic(80);

    // Knockback
    const dx = this.playerPos.x - knockFromX;
    const dz = this.playerPos.z - knockFromZ;
    const len = Math.hypot(dx, dz) || 1;
    const resolved = this.resolveCollisions(
      this.playerPos.x + (dx / len) * 2.2,
      this.playerPos.z + (dz / len) * 2.2
    );
    this.playerPos.x = resolved.x;
    this.playerPos.z = resolved.z;

    if (this.hearts <= 0) {
      this.finished = true;
      this.callbacks.onMissionFail();
    }
    this.emitHud();
  }

  private updateGameplay(dt: number, elapsed: number) {
    if (this.paused || this.finished) return;

    this.elapsedSec += dt;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.pulseCooldown > 0) this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastText = null;
    }

    // Passive energy regeneration
    this.energy = Math.min(this.maxEnergy, this.energy + dt * 6);

    // Compute movement vector from keyboard + touch joystick
    let ix = this.joystickX;
    let iz = this.joystickY;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) ix -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) ix += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) iz -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) iz += 1;

    _moveVec.set(ix, 0, iz);
    const inputMag = Math.min(1, _moveVec.length());
    if (inputMag > 0.08) {
      _moveVec.normalize();
      const baseSpeed = 7.4 * (1 + this.outfit.speedBonus / 100);
      const speed = baseSpeed * inputMag;
      const nextX = this.playerPos.x + _moveVec.x * speed * dt;
      const nextZ = this.playerPos.z + _moveVec.z * speed * dt;
      const resolved = this.resolveCollisions(nextX, nextZ);
      this.playerPos.x = resolved.x;
      this.playerPos.z = resolved.z;

      const targetYaw = Math.atan2(_moveVec.x, _moveVec.z);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 12);
    }

    // Jump & Gravity
    if (!this.isGrounded) {
      this.playerVelY -= 22.0 * dt;
      this.playerPos.y += this.playerVelY * dt;
      if (this.playerPos.y <= 0) {
        this.playerPos.y = 0;
        this.playerVelY = 0;
        this.isGrounded = true;
      }
    }

    // Update character transform & blink on invulnerability
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.root.visible =
      this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 12) % 2 === 0;
    animateExplorerCharacter(this.playerRig, elapsed, inputMag, !this.isGrounded);

    this.playerShadow.position.set(this.playerPos.x, 0.03, this.playerPos.z);
    const shadowScale = Math.max(0.45, 1 - this.playerPos.y * 0.2);
    this.playerShadow.scale.set(shadowScale, shadowScale, 1);

    // Expanding Aether Pulse shockwave visual
    if (this.pulseActiveTimer > 0) {
      this.pulseActiveTimer = Math.max(0, this.pulseActiveTimer - dt);
      const t = 1 - this.pulseActiveTimer / 0.75;
      const maxScale = 11.5 * (1 + this.outfit.pulseRangeBonus / 100);
      const s = 0.6 + t * maxScale;
      this.pulseRing.position.set(this.playerPos.x, 0.16, this.playerPos.z);
      this.pulseRing.scale.set(s, s, 1);
      this.pulseRingMat.opacity = (1 - t) * 0.85;
    } else {
      this.pulseRingMat.opacity = 0;
    }

    // Update Rune Bridges
    for (const bridge of this.builtWorld.runeBridges) {
      if (bridge.revealedTimer > 0) {
        bridge.revealedTimer = Math.max(0, bridge.revealedTimer - dt);
        bridge.mat.opacity = 0.72 + Math.sin(elapsed * 6) * 0.12;
      } else {
        bridge.mat.opacity = 0.12;
      }
    }

    // Update Collectibles (Orbs & Coins)
    const mult = getDifficultyMultiplier(this.difficulty);
    for (const item of this.builtWorld.collectibles) {
      if (item.collected) continue;
      item.mesh.rotation.y += dt * 2.4;
      item.mesh.position.y = item.baseY + Math.sin(elapsed * 3.2 + item.x) * 0.14;

      const dist = Math.hypot(item.x - this.playerPos.x, item.z - this.playerPos.z);
      if (dist < 1.28) {
        item.collected = true;
        item.mesh.visible = false;
        if (item.kind === 'orb') {
          this.orbsCollected++;
          this.energy = Math.min(this.maxEnergy, this.energy + 22);
          this.coinsEarned += 8;
          this.score += Math.round(75 * mult);
          this.callbacks.onStatIncrement('orbs');
          soundEngine.playPickupOrb();
        } else {
          this.coinsEarned += 12;
          this.score += Math.round(50 * mult);
          soundEngine.playPickupCoin();
        }
      }
    }

    // Update Hidden Relics
    for (const relic of this.builtWorld.relics) {
      if (relic.collected) continue;
      const dist = Math.hypot(relic.x - this.playerPos.x, relic.z - this.playerPos.z);

      // Auto-reveal faintly at close proximity
      if (dist < 3.0 && !relic.revealed) {
        relic.revealed = true;
        relic.revealTimer = 6;
      }

      if (relic.revealed) {
        relic.revealTimer -= dt;
        if (relic.revealTimer <= 0) {
          relic.revealed = false;
        }
      }

      relic.mesh.children[1].rotation.y += dt * 1.8;
      relic.mesh.children[2].rotation.x += dt * 1.4;
      relic.coreMat.opacity = relic.revealed ? 0.96 : 0.2;
      relic.coreMat.emissiveIntensity = relic.revealed ? 1.5 : 0.25;
      (relic.beacon.material as THREE.MeshBasicMaterial).opacity = relic.revealed
        ? 0.22 + Math.sin(elapsed * 4) * 0.08
        : 0.0;

      if (dist < 1.35) {
        relic.collected = true;
        relic.mesh.visible = false;
        this.relicsFound++;
        this.coinsEarned += 25;
        this.diamondsEarned += 1;
        this.score += Math.round(300 * mult);
        this.callbacks.onStatIncrement('relics');
        soundEngine.playPickupRelic();
      }
    }

    // Update Secret Chests lid animation
    for (const chest of this.builtWorld.chests) {
      if (chest.opened && chest.lidPivot.rotation.x > -1.3) {
        chest.lidPivot.rotation.x = Math.max(-1.3, chest.lidPivot.rotation.x - dt * 4.5);
      }
    }

    // Update Shadow Sentinels
    for (const sentinel of this.builtWorld.sentinels) {
      if (sentinel.stunTimer > 0) {
        sentinel.stunTimer = Math.max(0, sentinel.stunTimer - dt);
        sentinel.eyeMat.color.set('#38bdf8');
        sentinel.eyeMat.emissive.set('#38bdf8');
        sentinel.visionCone.visible = false;
        sentinel.mesh.position.y = -0.35 + Math.sin(elapsed * 18) * 0.05;
        continue;
      }

      sentinel.eyeMat.color.set('#ef4444');
      sentinel.eyeMat.emissive.set('#ef4444');
      sentinel.visionCone.visible = true;
      sentinel.mesh.position.y = Math.sin(elapsed * 3.5) * 0.14;

      const targetWp = sentinel.waypoints[sentinel.currentWaypoint];
      const dx = targetWp.x - sentinel.mesh.position.x;
      const dz = targetWp.y - sentinel.mesh.position.z;
      const distToWp = Math.hypot(dx, dz);

      if (distToWp < 0.35) {
        sentinel.currentWaypoint = (sentinel.currentWaypoint + 1) % sentinel.waypoints.length;
      } else {
        const vx = (dx / distToWp) * sentinel.speed * dt;
        const vz = (dz / distToWp) * sentinel.speed * dt;
        sentinel.mesh.position.x += vx;
        sentinel.mesh.position.z += vz;
        sentinel.facingAngle = Math.atan2(dx, dz);
        sentinel.mesh.rotation.y = sentinel.facingAngle;
      }

      // Check sentinel collision & vision cone detection
      const pdx = this.playerPos.x - sentinel.mesh.position.x;
      const pdz = this.playerPos.z - sentinel.mesh.position.z;
      const pDist = Math.hypot(pdx, pdz);
      if (pDist < 1.25 && this.playerPos.y < 1.2) {
        this.applyDamage(sentinel.mesh.position.x, sentinel.mesh.position.z);
      } else if (pDist < sentinel.visionRange && this.playerPos.y < 1.1) {
        const angleToPlayer = Math.atan2(pdx, pdz);
        let angleDiff = Math.abs(angleToPlayer - sentinel.facingAngle);
        if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
        if (angleDiff < 0.48) {
          this.applyDamage(sentinel.mesh.position.x, sentinel.mesh.position.z);
        }
      }
    }

    // Update Hazards
    for (const h of this.builtWorld.hazards) {
      if (h.kind === 'blade' && h.rotator) {
        h.rotator.rotation.y += dt * (this.difficulty === 'hard' ? 3.8 : 2.6);
        const dist = Math.hypot(h.x - this.playerPos.x, h.z - this.playerPos.z);
        if (dist < h.radius && this.playerPos.y < 0.72) {
          this.applyDamage(h.x, h.z);
        }
      } else if (h.kind === 'spikes' && h.spikesGroup) {
        const cycle = (elapsed + h.phase) % 3.6;
        const isUp = cycle > 2.0;
        h.active = isUp;
        const targetY = isUp ? 0.0 : -0.82;
        h.spikesGroup.position.y = THREE.MathUtils.lerp(h.spikesGroup.position.y, targetY, dt * 10);
        if (isUp) {
          const dist = Math.hypot(h.x - this.playerPos.x, h.z - this.playerPos.z);
          if (dist < h.radius && this.playerPos.y < 0.75) {
            this.applyDamage(h.x, h.z);
          }
        }
      }
    }

    // Secret Door sliding & Portal check
    const door = this.builtWorld.secretDoor;
    door.portalRing1.rotation.z += dt * 1.4;
    door.portalRing2.rotation.z -= dt * 2.1;

    if (door.unlocked) {
      if (door.openProgress < 1) {
        door.openProgress = Math.min(1, door.openProgress + dt * 1.1);
        door.leftLeaf.position.x = -0.98 - door.openProgress * 1.75;
        door.rightLeaf.position.x = 0.98 + door.openProgress * 1.75;
      }
      const portalDist = Math.hypot(0 - this.playerPos.x, door.portalZ - this.playerPos.z);
      if (portalDist < 2.0) {
        this.finished = true;
        const timeBonus = Math.max(0, Math.round((this.mission.parTimeSec - this.elapsedSec) * 6));
        const finalScore = Math.round((this.score + 500 + timeBonus) * mult);
        soundEngine.playLevelComplete();
        this.callbacks.onMissionWin({
          score: finalScore,
          timeSec: Math.round(this.elapsedSec),
          coinsEarned: this.coinsEarned + this.mission.rewardCoins,
          diamondsEarned: this.diamondsEarned + this.mission.rewardDiamonds,
          relicsFound: this.relicsFound,
          orbsCollected: this.orbsCollected,
          chestsOpened: this.chestsOpened,
        });
        return;
      }
    }

    // Animated world props & particles
    for (const prop of this.builtWorld.animatedProps) {
      prop.mesh.rotation[prop.axis] += dt * prop.speed;
    }
    this.builtWorld.ambientParticles.rotation.y += dt * 0.04;

    // Smooth Chase Camera with damping
    const camHeight = 8.8;
    const camBack = 9.4;
    _camTargetPos.set(
      this.playerPos.x * 0.78,
      this.playerPos.y + camHeight,
      this.playerPos.z + camBack
    );
    if (this.shakeTimer > 0) {
      _camTargetPos.x += (Math.random() - 0.5) * 0.45;
      _camTargetPos.y += (Math.random() - 0.5) * 0.35;
    }
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTargetPos.x, 6.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTargetPos.y, 6.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTargetPos.z, 6.5, dt);

    _camLookAt.set(this.playerPos.x * 0.85, this.playerPos.y + 1.1, this.playerPos.z - 2.2);
    this.camera.lookAt(_camLookAt);

    // Dynamic FOV subtle speed boost feel
    const targetFov = 56 + inputMag * 3.5;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.hudSyncAcc += dt;
    if (this.hudSyncAcc >= 0.1) {
      this.hudSyncAcc = 0;
      this.emitHud();
    }
  }

  private getNearestObjectiveBearing(): { angleDeg: number; dist: number } {
    let targetX = 0;
    let targetZ = this.builtWorld.secretDoor.unlocked
      ? this.builtWorld.secretDoor.portalZ
      : this.builtWorld.secretDoor.doorZ;

    if (this.relicsFound < this.mission.relicsCount) {
      let bestDist = Infinity;
      for (const r of this.builtWorld.relics) {
        if (r.collected) continue;
        const d = Math.hypot(r.x - this.playerPos.x, r.z - this.playerPos.z);
        if (d < bestDist) {
          bestDist = d;
          targetX = r.x;
          targetZ = r.z;
        }
      }
    }

    const dx = targetX - this.playerPos.x;
    const dz = targetZ - this.playerPos.z;
    const dist = Math.hypot(dx, dz);
    const angleDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
    return { angleDeg, dist };
  }

  private emitHud() {
    const obj = this.getNearestObjectiveBearing();
    this.callbacks.onHudUpdate({
      hearts: this.hearts,
      maxHearts: this.maxHearts,
      energy: Math.round(this.energy),
      maxEnergy: this.maxEnergy,
      pulseCooldown: this.pulseCooldown / 2.4,
      relicsFound: this.relicsFound,
      relicsTotal: this.mission.relicsCount,
      orbsCollected: this.orbsCollected,
      orbsTotal: this.mission.orbsCount,
      chestsOpened: this.chestsOpened,
      chestsTotal: this.mission.chestsCount,
      coinsEarned: this.coinsEarned,
      diamondsEarned: this.diamondsEarned,
      score: this.score,
      elapsedSec: Math.floor(this.elapsedSec),
      doorUnlocked: this.builtWorld.secretDoor.unlocked,
      nearPrompt: this.computeNearPrompt(),
      compassBearingDeg: obj.angleDeg,
      nearestDistMeters: Math.round(obj.dist),
      toastText: this.toastText,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = () => {
    if (this.disposed) return;
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    this.updateGameplay(dt, elapsed);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
        else m.material?.dispose();
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
