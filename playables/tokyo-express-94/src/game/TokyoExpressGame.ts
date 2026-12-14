import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { Anime90sShader } from './shaders';
import {
  buildRealisticPlayerCar,
  buildRealisticTraffic,
  type CarPaintId,
  type PlayerCarRig
} from './vehicleBuilder';
import { GLB_ASSET_MANIFEST } from './assetManifest';
import { createHighwaySignVariants, evaluateRoadCurve } from './roadBuilder';
import {
  createAsphaltTexture,
  createBuildingFacadeTexture,
  createSkyDomeTexture,
  TIME_PRESETS,
  type TimeOfDay
} from './cityTextures';
import type { RetroSynthAudio } from '../audio/synthAudio';
import {
  DEFAULT_SAVE,
  type ControlMode,
  type GraphicsQuality,
  type TimeOfDayMode,
  type YTGameSave
} from '../sdk/ytPlayables';
import { getCityById, type CityConfig } from '../data/worldCities';
import { getVehicleById, type UpgradeKey, type VehicleId } from '../data/vehicles';
import type { ScoreBreakdown } from '../data/career';

interface TrafficCar {
  mesh: THREE.Group;
  wheels: THREE.Mesh[];
  length: number;
  lane: number;
  z: number;
  speed: number;
  nearMissed: boolean;
}

interface Collectible {
  mesh: THREE.Mesh;
  kind: 'credit' | 'boost';
  lane: number;
  z: number;
}

interface RoadSegment {
  group: THREE.Group;
  z: number;
}

const LANE_X = [-3.0, 0, 3.0] as const;
const SEGMENT_LEN = 12;
const NUM_SEGMENTS = 18;
const TOD_ORDER: TimeOfDay[] = ['dawn', 'day', 'sunset', 'night'];

function resolveLocalTimeOfDay(): TimeOfDay {
  const hr = new Date().getHours();
  if (hr >= 5 && hr < 8) return 'dawn';
  if (hr >= 8 && hr < 16) return 'day';
  if (hr >= 16 && hr < 19) return 'sunset';
  return 'night';
}

export interface GameEvents {
  onFirstFrame: () => void;
  onTelemetry: (data: {
    score: number;
    distanceKm: number;
    cleanDrivePct: number;
    credits: number;
    speedDisplay: number;
    speedUnit: 'KM/H' | 'MPH';
    boostPct: number;
    boostReady: boolean;
    combo: number;
    hp: number;
    maxHp: number;
    curveHint: 'STRAIGHT' | 'CURVE L' | 'CURVE R';
    timeLabel: string;
    city: CityConfig;
  }) => void;
  onCallout: (text: string) => void;
  onGameOver: (breakdown: ScoreBreakdown) => void;
}

export class TokyoExpressGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly audio: RetroSynthAudio;
  private readonly events: GameEvents;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private animePass!: ShaderPass;
  private pmremGenerator!: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private worldGroup = new THREE.Group();
  private skyDome!: THREE.Mesh;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private fillLight!: THREE.DirectionalLight;
  private playerRig!: PlayerCarRig;
  private roadSegments: RoadSegment[] = [];
  private buildings: Array<{ group: THREE.Group; baseX: number; z: number }> = [];
  private gantries: Array<{ group: THREE.Group; z: number }> = [];
  private rainPoints!: THREE.Points;

  private traffic: TrafficCar[] = [];
  private collectibles: Collectible[] = [];

  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private worldScrollDist = 0;
  private firstFrameFired = false;

  private currentCity: CityConfig = getCityById('mumbai-2094');
  private timeOfDayMode: TimeOfDayMode = 'auto';
  private activeTimeOfDay: TimeOfDay = resolveLocalTimeOfDay();
  private activeVehicleId: VehicleId = 'shuto-gt';
  private activePaint: CarPaintId = 'pearl';
  private activeUpgrades: Record<UpgradeKey, number> = { ...DEFAULT_SAVE.upgrades };
  private controlMode: ControlMode = 'both';
  private quality: GraphicsQuality = 'high';
  private reducedMotion = false;
  private garageOrbitMode = false;
  private garageOrbitAngle = 0.55;
  private draggingOrbit = false;
  private lastOrbitX = 0;

  private active = false;
  private paused = false;
  private targetLane = 1;
  private playerX = 0;

  private scoreD = 0;
  private scoreN = 0;
  private scoreC = 0;
  private scoreR = 0;
  private scoreM = 0;
  private scoreP = 0;

  private distanceKm = 0;
  private topSpeedKmh = 180;
  private nearMissCount = 0;
  private collisionsCount = 0;
  private cleanDrivePct = 98.0;
  private runCredits = 0;
  private combo = 1;
  private comboTimer = 0;
  private boostEnergy = 0.5;
  private turboTimer = 0;
  private slowMoTimer = 0;
  private invulnTimer = 0;
  private hp = 3;
  private maxHp = 3;
  private speed = 38;
  private spawnTimer = 0;
  private coinTimer = 0;

  private save: YTGameSave = { ...DEFAULT_SAVE };

  private touchStartX = 0;
  private touchStartY = 0;

  constructor(canvas: HTMLCanvasElement, audio: RetroSynthAudio, events: GameEvents) {
    this.canvas = canvas;
    this.audio = audio;
    this.events = events;
    this.initScene();
    this.rebuildCityWorld(this.currentCity, this.activeTimeOfDay);
    this.bindInputs();
    this.handleResize();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public setSave(save: YTGameSave): void {
    this.save = save;
    this.controlMode = save.settings.controlMode;
    this.reducedMotion = save.settings.reducedMotion;
    this.setTimeOfDayMode(save.settings.timeOfDay);
    this.setGraphicsQuality(save.settings.quality);
    this.setVehicleBuild(save.selectedVehicleId, save.carPaint, save.upgrades);
    this.setCity(save.selectedCityId);
  }

  public setTimeOfDayMode(mode: TimeOfDayMode): void {
    this.timeOfDayMode = mode;
    const nextTod = mode === 'auto' ? resolveLocalTimeOfDay() : mode;
    if (nextTod !== this.activeTimeOfDay) {
      this.activeTimeOfDay = nextTod;
      this.rebuildCityWorld(this.currentCity, nextTod);
      this.emitTelemetry();
    }
  }

  public setGarageOrbitMode(enabled: boolean): void {
    this.garageOrbitMode = enabled;
    if (enabled) {
      this.garageOrbitAngle = 0.6;
    }
  }

  public setGraphicsQuality(q: GraphicsQuality): void {
    this.quality = q;
    const ratio =
      q === 'low'
        ? 1
        : q === 'medium'
          ? Math.min(window.devicePixelRatio || 1, 1.5)
          : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(ratio);
    this.bloomPass.enabled = q !== 'low';
    this.rainPoints.visible = q !== 'low' && this.currentCity.weather === 'rain';
    this.handleResize();
  }

  public setVehicleBuild(
    vehicleId: VehicleId,
    paintId: CarPaintId,
    upgrades: Record<UpgradeKey, number>
  ): void {
    this.activeVehicleId = vehicleId;
    this.activePaint = paintId;
    this.activeUpgrades = { ...upgrades };
    const prevX = this.playerRig ? this.playerRig.root.position.x : 0;
    if (this.playerRig) {
      this.scene.remove(this.playerRig.root);
    }
    this.playerRig = buildRealisticPlayerCar({ vehicleId, paintId, upgrades });
    this.playerRig.root.position.x = prevX;
    this.updateHeadlightsForTime();
    this.scene.add(this.playerRig.root);

    const glbUrl = GLB_ASSET_MANIFEST.vehicles[vehicleId];
    if (glbUrl) {
      void import('./glbAssetLoader').then(async ({ loadGlbVehicleRig }) => {
        try {
          const loaded = await loadGlbVehicleRig(glbUrl);
          if (this.activeVehicleId !== vehicleId) return;
          const x = this.playerRig.root.position.x;
          this.scene.remove(this.playerRig.root);
          loaded.root.position.x = x;
          this.playerRig = {
            root: loaded.root,
            wheels: loaded.wheels,
            nitroFlames: [],
            headlights: [],
            headlightSpot: new THREE.SpotLight(0xfff4d6, 0)
          };
          this.scene.add(this.playerRig.root);
        } catch {
          // Retain procedural fallback silently
        }
      });
    }
  }

  public setCity(cityId: string): void {
    const next = getCityById(cityId);
    if (next.id === this.currentCity.id && this.roadSegments.length > 0) return;
    this.currentCity = next;
    this.rebuildCityWorld(next, this.activeTimeOfDay);
    this.emitTelemetry();
  }

  public startRun(): void {
    this.garageOrbitMode = false;
    this.clearEntities();
    this.active = true;
    this.paused = false;
    this.targetLane = 1;
    this.playerX = 0;

    this.scoreD = 0;
    this.scoreN = 0;
    this.scoreC = 0;
    this.scoreR = 0;
    this.scoreM = 0;
    this.scoreP = 0;

    this.distanceKm = 0;
    this.topSpeedKmh = 180;
    this.nearMissCount = 0;
    this.collisionsCount = 0;
    this.cleanDrivePct = 100.0;
    this.runCredits = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.boostEnergy = 0.5;
    this.turboTimer = 0;
    this.slowMoTimer = 0;
    this.invulnTimer = 1.2;

    const veh = getVehicleById(this.activeVehicleId);
    this.maxHp = 2 + this.activeUpgrades.chassis;
    this.hp = this.maxHp;
    this.speed =
      (36 + (veh.baseSpeed - 70) * 0.25 + (this.activeUpgrades.engine - 1) * 2.5) *
      this.currentCity.speedMultiplier;
    this.spawnTimer = 0.45;
    this.coinTimer = 0.25;
    this.audio.startMusic();
    this.emitTelemetry();
  }

  public reviveRun(): void {
    this.clearEntities();
    this.active = true;
    this.paused = false;
    this.hp = Math.max(2, this.maxHp - 1);
    this.invulnTimer = 2.4;
    this.turboTimer = 1.8;
    this.audio.startMusic();
    this.events.onCallout('SECOND WIND');
    this.emitTelemetry();
  }

  public stopToMenu(): void {
    this.active = false;
    this.paused = false;
    this.audio.stopMusic();
  }

  public setPaused(pause: boolean): void {
    this.paused = pause;
    this.audio.setPaused(pause);
    if (pause && this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    } else if (!pause && this.rafId === 0) {
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
  }

  public triggerBoost(): void {
    if (!this.active || this.paused) return;
    if (this.boostEnergy < 0.99 || this.turboTimer > 0) return;

    const veh = getVehicleById(this.activeVehicleId);
    this.boostEnergy = 0;
    this.turboTimer = 2.4 + (veh.baseNitro - 70) * 0.03 + (this.activeUpgrades.turbo - 1) * 0.4;
    this.invulnTimer = Math.max(this.invulnTimer, this.turboTimer);
    this.audio.playShockwave();
    this.audio.setTurbo(true);
    this.events.onCallout('NITRO ENGAGED');

    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const car = this.traffic[i];
      if (car && car.z > -50 && car.z < 12) {
        this.scene.remove(car.mesh);
        this.traffic.splice(i, 1);
        this.scoreC += 220 * this.combo;
      }
    }
  }

  private get totalScore(): number {
    return Math.max(
      0,
      Math.floor(this.scoreD + this.scoreN + this.scoreC + this.scoreR + this.scoreM - this.scoreP)
    );
  }

  private initScene(): void {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();

    this.scene = new THREE.Scene();
    this.scene.add(this.worldGroup);

    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(220, 28, 18),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false })
    );
    this.scene.add(this.skyDome);

    this.camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 270);
    this.camera.position.set(0, 3.85, 8.4);
    this.camera.lookAt(0, 1.3, -22);

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b4254, 1.5);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    this.sunLight.position.set(22, 36, 16);
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.85);
    this.fillLight.position.set(-18, 12, -20);
    this.scene.add(this.fillLight);

    this.buildRain();
    this.playerRig = buildRealisticPlayerCar({
      vehicleId: this.activeVehicleId,
      paintId: this.activePaint,
      upgrades: this.activeUpgrades
    });
    this.scene.add(this.playerRig.root);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(640, 360), 0.24, 0.3, 0.92);
    this.composer.addPass(this.bloomPass);

    this.animePass = new ShaderPass(Anime90sShader);
    this.composer.addPass(this.animePass);
  }

  private updateSkyEnvironment(skyTex: THREE.Texture): void {
    const envScene = new THREE.Scene();
    const envSphere = new THREE.Mesh(
      new THREE.SphereGeometry(40, 16, 12),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    );
    envScene.add(envSphere);
    if (this.envRenderTarget) this.envRenderTarget.dispose();
    this.envRenderTarget = this.pmremGenerator.fromScene(envScene, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
  }

  private updateHeadlightsForTime(): void {
    const preset = TIME_PRESETS[this.activeTimeOfDay];
    if (!this.playerRig) return;
    this.playerRig.headlightSpot.intensity = preset.headlightsOn ? 3.2 : 0;
  }

  private rebuildCityWorld(city: CityConfig, tod: TimeOfDay): void {
    while (this.worldGroup.children.length > 0) {
      const child = this.worldGroup.children[0];
      if (child) this.worldGroup.remove(child);
    }
    this.roadSegments = [];
    this.buildings = [];
    this.gantries = [];

    const preset = TIME_PRESETS[tod];
    const skyTex = createSkyDomeTexture(tod);
    (this.skyDome.material as THREE.MeshBasicMaterial).map = skyTex;
    (this.skyDome.material as THREE.MeshBasicMaterial).needsUpdate = true;
    this.updateSkyEnvironment(skyTex);

    this.hemiLight.color.setHex(preset.hemiSky);
    this.hemiLight.groundColor.setHex(preset.hemiGround);
    this.hemiLight.intensity = preset.hemiIntensity;
    this.sunLight.color.setHex(preset.sunColor);
    this.sunLight.intensity = preset.sunIntensity;
    this.sunLight.position.set(...preset.sunPos);
    this.bloomPass.strength = tod === 'day' ? 0.12 : tod === 'night' ? 0.3 : 0.2;
    this.updateHeadlightsForTime();

    this.scene.fog = new THREE.FogExp2(
      preset.fogHex,
      city.weather === 'mist' ? preset.fogDensity * 1.45 : preset.fogDensity
    );
    this.rainPoints.visible = this.quality !== 'low' && city.weather === 'rain';

    const isBright = tod === 'day' || tod === 'dawn';
    const isCoastal = ['mumbai-2094', 'tokyo-2094', 'nyc-2094', 'london-2094', 'la-2094'].includes(city.id);
    const groundMat = new THREE.MeshStandardMaterial({
      color: isCoastal
        ? isBright
          ? 0x1e4e79
          : 0x0e2238
        : city.id === 'dubai-2094'
          ? isBright
            ? 0x9c8264
            : 0x3b2d23
          : isBright
            ? 0x3c4552
            : 0x1b2029,
      roughness: isCoastal ? 0.16 : 0.88,
      metalness: isCoastal ? 0.65 : 0.08
    });
    const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), groundMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.set(0, -6.5, -100);
    this.worldGroup.add(groundPlane);

    const asphaltTex = createAsphaltTexture(city, tod);
    const roadMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: city.weather === 'rain' ? 0.22 : 0.58,
      metalness: city.weather === 'rain' ? 0.38 : 0.06
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: isBright ? 0x8590a0 : 0x5b6472,
      roughness: 0.85,
      metalness: 0.06
    });
    const darkConcreteMat = new THREE.MeshStandardMaterial({
      color: isBright ? 0x4b5563 : 0x374151,
      roughness: 0.9,
      metalness: 0.05
    });
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const seg = new THREE.Group();

      const deck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.36, SEGMENT_LEN + 0.4), roadMat);
      deck.position.y = -0.18;
      seg.add(deck);

      const slab = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.6, SEGMENT_LEN + 0.4), darkConcreteMat);
      slab.position.y = -0.66;
      seg.add(slab);

      if (i % 2 === 0) {
        [-4.2, 4.2].forEach((px) => {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, 1.1), darkConcreteMat);
          pier.position.set(px, -3.7, 0);
          seg.add(pier);
        });
      }

      [-5.85, 5.85].forEach((bx) => {
        const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.82, SEGMENT_LEN + 0.3), concreteMat);
        barrier.position.set(bx, 0.36, 0);
        seg.add(barrier);

        const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.4), reflectorMat);
        reflector.position.set(bx - Math.sign(bx) * 0.24, 0.6, 0);
        seg.add(reflector);
      });

      [-1.5, 1.5].forEach((x) => {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 4.2), dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.015, 0);
        seg.add(dash);

        const stud = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.16), reflectorMat);
        stud.position.set(x, 0.015, 4.5);
        seg.add(stud);
      });

      if (i % 2 === 0) {
        [-6.05, 6.05].forEach((sx) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.6, 8), concreteMat);
          pole.position.set(sx, 2.8, 0);
          seg.add(pole);

          const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.1), concreteMat);
          arm.position.set(sx - Math.sign(sx) * 0.6, 5.55, 0);
          seg.add(arm);

          const bulb = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.08, 0.2),
            new THREE.MeshBasicMaterial({ color: preset.headlightsOn ? 0xffedd5 : 0x94a3b8 })
          );
          bulb.position.set(sx - Math.sign(sx) * 1.05, 5.48, 0);
          seg.add(bulb);
        });
      }

      const z = 12 - i * SEGMENT_LEN;
      seg.position.z = z;
      this.worldGroup.add(seg);
      this.roadSegments.push({ group: seg, z });
    }

    // Multiple unique highway hoardings / gantries per city
    const signVariants = createHighwaySignVariants(city);
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.72 });
    const cableMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

    for (let i = 0; i < 4; i++) {
      const gantry = new THREE.Group();
      const isSeaLink = city.landmark === 'bridge-pylons';
      const signTex = signVariants[i % signVariants.length]!;
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });

      [-6.5, 6.5].forEach((x) => {
        const height = isSeaLink ? 20 : 9.0;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, height, 0.55), isSeaLink ? concreteMat : steelMat);
        post.position.set(x, height * 0.5 - 1.5, 0);
        gantry.add(post);

        if (isSeaLink) {
          for (let c = 1; c <= 3; c++) {
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 18, 6), cableMat);
            cable.position.set(x, 10, c * 5.2);
            cable.rotation.x = 0.58;
            gantry.add(cable);
          }
        }
      });

      const beam = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.36, 0.5), steelMat);
      beam.position.y = isSeaLink ? 15.5 : 8.4;
      gantry.add(beam);

      const board = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.25), signMat);
      board.position.set(0, 6.9, 0.32);
      gantry.add(board);

      const gz = -44 - i * 54;
      gantry.position.z = gz;
      this.worldGroup.add(gantry);
      this.gantries.push({ group: gantry, z: gz });
    }

    const glassTex = createBuildingFacadeTexture('glass', tod, city.railColor);
    const concreteTex = createBuildingFacadeTexture('concrete', tod, city.accentColor);
    const limestoneTex = createBuildingFacadeTexture('limestone', tod, 0xffd99e);
    const facadeTextures = [glassTex, concreteTex, limestoneTex];
    const hasPalms = ['mumbai-2094', 'bengaluru-2094', 'la-2094', 'dubai-2094'].includes(city.id);

    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const group = new THREE.Group();
      const h = 18 + ((i * 7) % 30);
      const w = 6.2 + (i % 3) * 2.1;
      const d = 7.4 + (i % 2) * 1.8;

      const tex = facadeTextures[i % facadeTextures.length]!;
      const wallMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: i % 3 === 0 ? 0.18 : 0.65,
        metalness: i % 3 === 0 ? 0.68 : 0.15
      });
      const roofMat = new THREE.MeshStandardMaterial({
        color: isBright ? 0x64748b : 0x334155,
        roughness: 0.85
      });

      const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
        wallMat,
        wallMat,
        roofMat,
        roofMat,
        wallMat,
        wallMat
      ]);
      tower.position.y = h * 0.5 - 6.5;
      group.add(tower);

      const penthouse = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 2.2, d * 0.55), roofMat);
      penthouse.position.y = h - 6.5 + 1.1;
      group.add(penthouse);

      if (i % 5 === 0) {
        if (city.landmark === 'spire') {
          const spireColor = city.id === 'tokyo-2094' ? 0xdc2626 : 0xcbd5e1;
          const spire = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 1.3, 18, 8),
            new THREE.MeshStandardMaterial({ color: spireColor, metalness: 0.65, roughness: 0.35 })
          );
          spire.position.y = h - 6.5 + 11;
          group.add(spire);
        } else if (city.landmark === 'clock-tower') {
          const clock = new THREE.Mesh(
            new THREE.CylinderGeometry(1.5, 1.5, 0.4, 16),
            new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
          );
          clock.rotation.z = Math.PI / 2;
          clock.position.set(-side * (w * 0.52), h - 6.5 - 3, 0);
          group.add(clock);
        } else if (city.landmark === 'monolith') {
          const setback = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 6, d * 0.65), wallMat);
          setback.position.y = h - 6.5 + 3;
          group.add(setback);
        }
      }

      if (hasPalms && i % 2 === 1) {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.22, 4.8, 6),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
        );
        trunk.position.set(-side * (w * 0.62), -1.5, 2.8);
        group.add(trunk);

        const fronds = new THREE.Mesh(
          new THREE.ConeGeometry(1.9, 1.6, 7),
          new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 })
        );
        fronds.position.set(-side * (w * 0.62), 1.2, 2.8);
        group.add(fronds);
      }

      const baseX = side * (12.8 + (i % 4) * 3.2);
      const bz = -i * 10;
      group.position.set(baseX, 0, bz);
      this.worldGroup.add(group);
      this.buildings.push({ group, baseX, z: bz });
    }

    const landmarkGlb = GLB_ASSET_MANIFEST.landmarks[city.id];
    if (landmarkGlb) {
      void import('./glbAssetLoader').then(async ({ loadGlbProp }) => {
        try {
          const hero = await loadGlbProp(landmarkGlb);
          if (this.currentCity.id !== city.id) return;
          const bz = -95;
          hero.position.set(16, -6.5, bz);
          this.worldGroup.add(hero);
          this.buildings.push({ group: hero, baseX: 16, z: bz });
        } catch {
          // Keep procedural landmarks silently
        }
      });
    }
  }

  private buildRain(): void {
    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = Math.random() * 14;
      positions[i * 3 + 2] = -Math.random() * 75 + 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.08, transparent: true, opacity: 0.45 });
    this.rainPoints = new THREE.Points(geo, mat);
    this.scene.add(this.rainPoints);
  }

  private bindInputs(): void {
    window.addEventListener('resize', () => this.handleResize());

    window.addEventListener('keydown', (e) => {
      if (!this.active || this.paused) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.steer(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.steer(1);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        this.triggerBoost();
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      if (this.garageOrbitMode) {
        this.draggingOrbit = true;
        this.lastOrbitX = e.clientX;
        return;
      }
      this.touchStartX = e.clientX;
      this.touchStartY = e.clientY;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.garageOrbitMode && this.draggingOrbit) {
        const dx = e.clientX - this.lastOrbitX;
        this.lastOrbitX = e.clientX;
        this.garageOrbitAngle += dx * 0.01;
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (this.garageOrbitMode) {
        this.draggingOrbit = false;
        return;
      }
      if (!this.active || this.paused) return;
      const dx = e.clientX - this.touchStartX;
      const dy = e.clientY - this.touchStartY;
      if (this.controlMode !== 'tap' && Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) {
        this.steer(dx > 0 ? 1 : -1);
      } else if (dy < -36) {
        this.triggerBoost();
      } else if (this.controlMode !== 'swipe') {
        const mid = window.innerWidth * 0.5;
        this.steer(e.clientX < mid ? -1 : 1);
      }
    });
  }

  private steer(dir: -1 | 1): void {
    if (this.targetLane + dir >= 0 && this.targetLane + dir <= 2) {
      this.targetLane += dir;
      this.scoreC += 18 * this.combo;
      this.audio.playSteerWhoosh();
    }
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 70 : 56;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  private clearEntities(): void {
    this.traffic.forEach((c) => this.scene.remove(c.mesh));
    this.traffic = [];
    this.collectibles.forEach((c) => this.scene.remove(c.mesh));
    this.collectibles = [];
  }

  private spawnTraffic(): void {
    const lane = Math.floor(Math.random() * 3);
    const mix = this.currentCity.trafficMix;
    const archetype = mix[Math.floor(Math.random() * mix.length)] ?? 'coupe';
    const built = buildRealisticTraffic(archetype);
    const z = -128;
    const curve = evaluateRoadCurve(z, this.worldScrollDist, this.currentCity.id);
    built.root.position.set((LANE_X[lane] ?? 0) + curve.x, curve.y, z);
    this.scene.add(built.root);

    const fastLaneIdx = this.currentCity.drivingSide === 'LHT' ? 2 : 0;
    const baseTrafficSpeed = lane === fastLaneIdx ? 21 : 13;
    const entry: TrafficCar = {
      mesh: built.root,
      wheels: built.wheels,
      length: built.length,
      lane,
      z,
      speed: baseTrafficSpeed + Math.random() * 6,
      nearMissed: false
    };
    this.traffic.push(entry);

    const trafficGlb = GLB_ASSET_MANIFEST.traffic[archetype];
    if (trafficGlb) {
      void import('./glbAssetLoader').then(async ({ loadGlbVehicleRig }) => {
        try {
          const loaded = await loadGlbVehicleRig(trafficGlb);
          if (!this.traffic.includes(entry)) return;
          loaded.root.position.copy(entry.mesh.position);
          this.scene.remove(entry.mesh);
          entry.mesh = loaded.root;
          entry.wheels = loaded.wheels;
          this.scene.add(entry.mesh);
        } catch {
          // Keep procedural traffic silently
        }
      });
    }
  }

  private spawnCollectible(): void {
    const lane = Math.floor(Math.random() * 3);
    const isBoost = Math.random() < 0.25;
    const geo = isBoost ? new THREE.OctahedronGeometry(0.55, 0) : new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14);
    const mat = new THREE.MeshStandardMaterial({
      color: isBoost ? 0x00d9ff : 0xe2c275,
      emissive: isBoost ? 0x0284c7 : 0xca8a04,
      emissiveIntensity: 0.7,
      metalness: 0.85,
      roughness: 0.18
    });
    const mesh = new THREE.Mesh(geo, mat);
    if (!isBoost) mesh.rotation.x = Math.PI / 2;
    const z = -120;
    const curve = evaluateRoadCurve(z, this.worldScrollDist, this.currentCity.id);
    mesh.position.set((LANE_X[lane] ?? 0) + curve.x, curve.y + 0.85, z);
    this.scene.add(mesh);
    this.collectibles.push({
      mesh,
      kind: isBoost ? 'boost' : 'credit',
      lane,
      z
    });
  }

  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.paused) return;

    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    const timeScale = this.slowMoTimer > 0 && !this.reducedMotion ? 0.5 : 1;
    const dt = rawDt * timeScale;
    this.elapsed += rawDt;
    this.updateWorld(dt, rawDt);

    this.composer.render();

    if (!this.firstFrameFired) {
      this.firstFrameFired = true;
      this.events.onFirstFrame();
    }
  };

  private updateWorld(dt: number, rawDt: number): void {
    const turboActive = this.turboTimer > 0;
    const worldSpeed = this.garageOrbitMode
      ? 0
      : (this.active ? this.speed : 20) * (turboActive ? 1.6 : 1);
    this.worldScrollDist += worldSpeed * dt;

    const totalRoadSpan = SEGMENT_LEN * NUM_SEGMENTS;
    this.roadSegments.forEach((seg) => {
      seg.z += worldSpeed * dt;
      if (seg.z > 18) seg.z -= totalRoadSpan;
      const curve = evaluateRoadCurve(seg.z, this.worldScrollDist, this.currentCity.id);
      const ahead = evaluateRoadCurve(seg.z - 6, this.worldScrollDist, this.currentCity.id);
      seg.group.position.set(curve.x, curve.y, seg.z);
      seg.group.rotation.y = Math.atan2(curve.x - ahead.x, 6) * 0.45;
    });

    this.gantries.forEach((g) => {
      g.z += worldSpeed * dt;
      if (g.z > 16) g.z -= 216;
      const curve = evaluateRoadCurve(g.z, this.worldScrollDist, this.currentCity.id);
      g.group.position.set(curve.x, curve.y, g.z);
    });

    this.buildings.forEach((b) => {
      b.z += worldSpeed * dt;
      if (b.z > 16) b.z -= 240;
      const curve = evaluateRoadCurve(b.z, this.worldScrollDist, this.currentCity.id);
      b.group.position.set(b.baseX + curve.x, curve.y, b.z);
    });

    this.playerRig.wheels.forEach((w) => {
      w.rotation.x -= worldSpeed * dt * 1.4;
    });
    this.playerRig.nitroFlames.forEach((f) => {
      f.visible = turboActive;
      if (turboActive) {
        f.scale.set(1, 0.8 + Math.random() * 0.6, 1);
      }
    });

    if (this.rainPoints.visible) {
      const rainPos = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < rainPos.count; i++) {
        let y = rainPos.getY(i) - 24 * dt;
        let z = rainPos.getZ(i) + worldSpeed * dt * 0.7;
        if (y < 0) y = 14;
        if (z > 10) z = -75;
        rainPos.setY(i, y);
        rainPos.setZ(i, z);
      }
      rainPos.needsUpdate = true;
    }

    const uniforms = this.animePass.uniforms;
    if (uniforms['uTime']) uniforms['uTime'].value = this.elapsed;
    if (uniforms['uTurbo']) {
      uniforms['uTurbo'].value = this.reducedMotion
        ? 0
        : THREE.MathUtils.lerp(uniforms['uTurbo'].value as number, turboActive ? 1 : 0, rawDt * 8);
    }
    if (uniforms['uSlowMo']) {
      uniforms['uSlowMo'].value = this.reducedMotion
        ? 0
        : THREE.MathUtils.lerp(uniforms['uSlowMo'].value as number, this.slowMoTimer > 0 ? 1 : 0, rawDt * 10);
    }

    if (this.garageOrbitMode) {
      if (!this.draggingOrbit) this.garageOrbitAngle += rawDt * 0.35;
      const isPortrait = window.innerWidth < window.innerHeight;
      const radius = isPortrait ? 6.8 : 5.8;
      const targetY = isPortrait ? -0.95 : -0.35;
      this.camera.position.set(
        Math.sin(this.garageOrbitAngle) * radius,
        isPortrait ? 1.85 : 1.95,
        Math.cos(this.garageOrbitAngle) * radius
      );
      this.camera.lookAt(0, targetY, 0);
      this.playerRig.root.position.set(0, 0, 0);
      this.playerRig.root.rotation.set(0, 0, 0);
      return;
    }

    this.camera.position.lerp(new THREE.Vector3(0, 3.85, 8.4), Math.min(1, rawDt * 8));
    const lookCurve = evaluateRoadCurve(-28, this.worldScrollDist, this.currentCity.id);
    this.camera.lookAt(lookCurve.x * 0.55, 1.3 + lookCurve.y * 0.4, -22);

    if (!this.active) {
      this.playerRig.root.position.x = Math.sin(this.elapsed * 0.9) * 1.5;
      this.playerRig.root.rotation.z = -Math.cos(this.elapsed * 0.9) * 0.05;
      return;
    }

    if (this.turboTimer > 0) {
      this.turboTimer -= rawDt;
      if (this.turboTimer <= 0) this.audio.setTurbo(false);
    }
    if (this.slowMoTimer > 0) this.slowMoTimer -= rawDt;
    if (this.invulnTimer > 0) {
      this.invulnTimer -= rawDt;
      this.playerRig.root.visible = Math.floor(this.elapsed * 18) % 2 === 0;
    } else {
      this.playerRig.root.visible = true;
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= rawDt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    const handlingFactor = 10 + this.activeUpgrades.handling * 2;
    const targetX = LANE_X[this.targetLane] ?? 0;
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(this.playerX, targetX, Math.min(1, dt * handlingFactor));
    const vx = (this.playerX - prevX) / Math.max(dt, 0.001);
    this.playerRig.root.position.x = this.playerX;
    this.playerRig.root.rotation.z = THREE.MathUtils.clamp(-vx * 0.025, -0.24, 0.24);
    this.playerRig.root.rotation.y = THREE.MathUtils.clamp(-vx * 0.015, -0.15, 0.15);

    const maxSpeed = 68 + this.activeUpgrades.engine * 2.5 + this.activeUpgrades.aero * 1.5;
    this.speed = Math.min(maxSpeed, this.speed + dt * 0.42);
    const kmh = 180 + (this.speed - 36) * 3.2 + (turboActive ? 75 : 0);
    this.topSpeedKmh = Math.max(this.topSpeedKmh, kmh);
    this.audio.setEngineActive(true, kmh, turboActive);

    const stepKm = (kmh / 3600) * dt * 12;
    this.distanceKm += stepKm;

    // Auto Time-of-Day progression every 3 KM when set to 'auto'
    if (this.timeOfDayMode === 'auto') {
      const baseIdx = TOD_ORDER.indexOf(resolveLocalTimeOfDay());
      const phaseIdx = (baseIdx + Math.floor(this.distanceKm / 3)) % TOD_ORDER.length;
      const desiredTod = TOD_ORDER[phaseIdx] ?? 'day';
      if (desiredTod !== this.activeTimeOfDay) {
        this.activeTimeOfDay = desiredTod;
        this.rebuildCityWorld(this.currentCity, desiredTod);
        this.events.onCallout(`${TIME_PRESETS[desiredTod].label} SKY`);
      }
    }

    this.scoreD += stepKm * 600;
    if (kmh > 220) this.scoreR += stepKm * 180;
    if (Math.floor(this.distanceKm) > Math.floor(this.distanceKm - stepKm)) {
      this.scoreM += 350;
      this.audio.playMilestone();
      this.events.onCallout(`${Math.floor(this.distanceKm)} KM MILESTONE +350`);
    }

    this.cleanDrivePct = THREE.MathUtils.clamp(
      96 + this.nearMissCount * 0.4 - this.collisionsCount * 6.5,
      55,
      100
    );
    this.boostEnergy = Math.min(
      1,
      this.boostEnergy + dt * (0.04 + (this.activeUpgrades.turbo - 1) * 0.008)
    );

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTraffic();
      this.spawnTimer = Math.max(0.46, 1.16 - (this.speed - 36) * 0.016);
    }
    this.coinTimer -= dt;
    if (this.coinTimer <= 0) {
      this.spawnCollectible();
      this.coinTimer = 0.72;
    }

    const nearMissRange = 2.6 + (this.activeUpgrades.magnet - 1) * 0.35;
    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const car = this.traffic[i];
      if (!car) continue;
      const relSpeed = worldSpeed - car.speed;
      car.z += relSpeed * dt;
      const curve = evaluateRoadCurve(car.z, this.worldScrollDist, this.currentCity.id);
      car.mesh.position.set((LANE_X[car.lane] ?? 0) + curve.x, curve.y, car.z);
      car.wheels.forEach((w) => {
        w.rotation.x -= car.speed * dt * 1.4;
      });

      const dx = Math.abs((LANE_X[car.lane] ?? 0) - this.playerX);
      const dz = Math.abs(car.z);
      const hitHalfZ = car.length * 0.5 + 1.5;

      if (dz < hitHalfZ && dx < 1.38) {
        if (turboActive) {
          this.scene.remove(car.mesh);
          this.traffic.splice(i, 1);
          this.scoreC += 280 * this.combo;
          this.audio.playShockwave();
          continue;
        } else if (this.invulnTimer <= 0) {
          this.scene.remove(car.mesh);
          this.traffic.splice(i, 1);
          this.handleHit();
          continue;
        }
      } else if (!car.nearMissed && car.z > 1.2 && car.z < 5.0 && dx < nearMissRange && relSpeed > 6) {
        car.nearMissed = true;
        this.nearMissCount += 1;
        this.combo = Math.min(12, this.combo + 1);
        this.comboTimer = 3.2;
        this.slowMoTimer = 0.22;
        this.boostEnergy = Math.min(1, this.boostEnergy + 0.16);
        this.scoreN += 240;
        this.scoreC += 120 * (this.combo - 1);
        this.audio.playNearMiss(this.combo);
        this.events.onCallout(`NEAR MISS x${this.combo}`);
      }

      if (car.z > 16) {
        this.scene.remove(car.mesh);
        this.traffic.splice(i, 1);
      }
    }

    const magnetRange = 1.65 + (this.activeUpgrades.magnet - 1) * 0.42;
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const item = this.collectibles[i];
      if (!item) continue;
      item.z += worldSpeed * dt;
      const curve = evaluateRoadCurve(item.z, this.worldScrollDist, this.currentCity.id);
      item.mesh.position.set((LANE_X[item.lane] ?? 0) + curve.x, curve.y + 0.85, item.z);
      item.mesh.rotation.y += dt * 3.5;

      const dx = Math.abs((LANE_X[item.lane] ?? 0) - this.playerX);
      const dz = Math.abs(item.z);
      if (dz < 2.2 && dx < magnetRange) {
        if (item.kind === 'boost') {
          this.boostEnergy = Math.min(1, this.boostEnergy + 0.35);
          this.events.onCallout('NITRO +35%');
        } else {
          this.runCredits += 20;
        }
        this.audio.playPickup();
        this.scene.remove(item.mesh);
        this.collectibles.splice(i, 1);
        continue;
      }
      if (item.z > 14) {
        this.scene.remove(item.mesh);
        this.collectibles.splice(i, 1);
      }
    }

    this.emitTelemetry();
  }

  private handleHit(): void {
    this.hp -= 1;
    this.collisionsCount += 1;
    this.combo = 1;
    const penalty = Math.max(250, 750 - (this.activeUpgrades.chassis - 1) * 80);
    this.scoreP += penalty;
    this.invulnTimer = 1.5;
    this.audio.playCrash();
    this.events.onCallout(`COLLISION -${penalty}`);

    if (this.hp <= 0) {
      this.active = false;
      this.audio.stopMusic();
      const totalScore = this.totalScore;
      this.events.onGameOver({
        distancePoints: Math.floor(this.scoreD),
        nearMissPoints: Math.floor(this.scoreN),
        comboDriftPoints: Math.floor(this.scoreC),
        speedRewardPoints: Math.floor(this.scoreR),
        missionBonusPoints: Math.floor(this.scoreM),
        collisionPenaltyPoints: Math.floor(this.scoreP),
        totalScore,
        distanceKm: this.distanceKm,
        topSpeedKmh: this.topSpeedKmh,
        nearMisses: this.nearMissCount,
        collisions: this.collisionsCount,
        cleanDrivePct: this.cleanDrivePct,
        xpEarned: Math.floor(this.distanceKm * 60 + totalScore * 0.015),
        creditsEarned: Math.floor(this.runCredits + this.distanceKm * 35 + this.nearMissCount * 10)
      });
    }
  }

  private emitTelemetry(): void {
    const kmh = 180 + (this.speed - 36) * 3.2 + (this.turboTimer > 0 ? 75 : 0);
    const speedDisplay = this.currentCity.speedUnit === 'MPH' ? kmh * 0.621371 : kmh;
    const lookAhead = evaluateRoadCurve(-38, this.worldScrollDist, this.currentCity.id);
    const curveHint = lookAhead.x > 1.2 ? 'CURVE R' : lookAhead.x < -1.2 ? 'CURVE L' : 'STRAIGHT';

    this.events.onTelemetry({
      score: this.totalScore,
      distanceKm: this.distanceKm,
      cleanDrivePct: this.cleanDrivePct,
      credits: this.save.credits + this.runCredits,
      speedDisplay,
      speedUnit: this.currentCity.speedUnit,
      boostPct: this.boostEnergy,
      boostReady: this.boostEnergy >= 0.99,
      combo: this.combo,
      hp: this.hp,
      maxHp: this.maxHp,
      curveHint,
      timeLabel: TIME_PRESETS[this.activeTimeOfDay].label,
      city: this.currentCity
    });
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.stopMusic();
    this.renderer.dispose();
  }
}
