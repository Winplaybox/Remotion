import { getCityById, WORLD_CITIES, type CityConfig } from '../data/worldCities';
import {
  getVehicleById,
  PLAYER_VEHICLES,
  UPGRADE_CATALOG,
  type UpgradeKey,
  type VehicleId
} from '../data/vehicles';
import { ACHIEVEMENTS, ACTIVE_MISSIONS, type ScoreBreakdown } from '../data/career';
import { CAR_PAINTS, type CarPaintId } from '../game/vehicleBuilder';
import { xpForLevel, type ControlMode, type GraphicsQuality, type TimeOfDayMode, type YTGameSave } from '../sdk/ytPlayables';

export type GameScreen =
  | 'hub'      // 01 — MAIN HUB
  | 'sectors'  // 02 — WORLD SECTORS
  | 'garage'   // 03 — HYPER GARAGE (360° 3D Orbit)
  | 'racing'   // 04 — RACING HUD
  | 'results'  // 05 — RACE RESULTS
  | 'career'   // 06 — DRIVER CAREER
  | 'settings'; // 07 — SETTINGS & PAUSE

export interface HudCallbacks {
  onSelectCity: (cityId: string) => void;
  onStartRun: () => void;
  onRestartRun: () => void;
  onResume: () => void;
  onPauseToggle: () => void;
  onTriggerBoost: () => void;
  onNavigate: (screen: GameScreen) => void;
  onSelectVehicle: (vehicleId: VehicleId) => void;
  onUnlockVehicle: (vehicleId: VehicleId) => void;
  onSelectPaint: (paintId: CarPaintId) => void;
  onBuyUpgrade: (key: UpgradeKey) => void;
  onClaimMission: (missionId: string) => void;
  onUpdateSettings: (
    patch: Partial<{
      controlMode: ControlMode;
      quality: GraphicsQuality;
      timeOfDay: TimeOfDayMode;
      reducedMotion: boolean;
      masterVolume: number;
      sfxVolume: number;
    }>
  ) => void;
  onReviveWithAd: () => void;
  onDoubleCreditsWithAd: () => void;
  onMuteToggle: () => void;
}

export class HudController {
  private readonly root: HTMLElement;
  private readonly cb: HudCallbacks;

  private hubEl!: HTMLElement;
  private sectorsEl!: HTMLElement;
  private garageEl!: HTMLElement;
  private hudEl!: HTMLElement;
  private resultsEl!: HTMLElement;
  private careerEl!: HTMLElement;
  private settingsEl!: HTMLElement;

  private scoreEl!: HTMLElement;
  private runDistEl!: HTMLElement;
  private cleanDriveEl!: HTMLElement;
  private creditsEl!: HTMLElement;
  private comboEl!: HTMLElement;
  private curveEl!: HTMLElement;
  private calloutEl!: HTMLElement;
  private speedEl!: HTMLElement;
  private speedUnitEl!: HTMLElement;
  private boostFillEl!: HTMLElement;
  private boostBtnEl!: HTMLButtonElement;
  private chassisSegs: HTMLElement[] = [];

  private sectorFilter = 'ALL';
  private careerTab: 'stats' | 'achievements' | 'records' = 'stats';
  private latestSave: YTGameSave | null = null;
  private isPausedMidRun = false;
  private isMuted = false;
  private calloutTimer: number | null = null;

  constructor(root: HTMLElement, callbacks: HudCallbacks) {
    this.root = root;
    this.cb = callbacks;
    this.render();
  }

  private render(): void {
    this.root.innerHTML = `
      <!-- 01 — MAIN HUB -->
      <div id="scr-hub" class="home-shell interactive">
        <div class="hub-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="avatar-crest" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00d9ff" stroke-width="2">
                <path d="M12 2L4 7v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V7l-8-5z"/>
                <path d="M8 12h8"/>
              </svg>
            </div>
            <div>
              <div style="font-size:20px;font-weight:900;letter-spacing:0.04em;">HORIZON 2094</div>
              <div style="font-size:11px;color:var(--text-muted);">GLOBAL MIDNIGHT EXPRESS</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span id="hub-credits" class="credit-pill">450 CR</span>
            <div>
              <span id="hub-lvl" class="lvl-badge">LVL 1</span>
              <div class="xp-micro-track"><div id="hub-xp-fill" class="xp-micro-fill" style="width:10%;"></div></div>
            </div>
          </div>
        </div>

        <div style="margin-top:auto;">
          <div class="glass-panel" style="padding:12px 14px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div id="hub-car-name" style="font-size:14px;font-weight:800;color:var(--cyan);">'94 SHUTO GT</div>
                <div id="hub-city-name" style="font-size:12px;color:var(--text-main);">Mumbai Sea-Link 2094 • LHT • KM/H</div>
              </div>
              <div id="hub-mission-pill" style="font-size:10px;color:var(--gold);text-align:right;">MISSION READY</div>
            </div>
          </div>

          <button id="btn-hub-drive" class="drive-cta" type="button">DRIVE</button>

          <div class="hub-nav">
            <button data-nav="sectors" class="nav-tab" type="button">SECTORS</button>
            <button data-nav="garage" class="nav-tab" type="button">GARAGE</button>
            <button data-nav="career" class="nav-tab" type="button">CAREER</button>
            <button data-nav="settings" class="nav-tab" type="button">SETTINGS</button>
          </div>
        </div>
      </div>

      <!-- 02 — WORLD SECTORS -->
      <div id="scr-sectors" class="modal-backdrop interactive hidden">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div class="hud-label">02 // WORLD SECTORS</div>
              <div style="font-size:18px;font-weight:800;">SELECT HIGHWAY</div>
            </div>
            <button data-nav="hub" class="icon-btn" type="button">✕</button>
          </div>
          <div id="sector-chips" class="chip-row"></div>
          <div id="sector-list" class="card-list" style="max-height:58vh;overflow-y:auto;margin-top:6px;"></div>
        </div>
      </div>

      <!-- 03 — HYPER GARAGE (360° 3D inspection on top, compact dock below) -->
      <div id="scr-garage" class="garage-shell hidden">
        <div class="hub-header interactive">
          <div class="glass-panel" style="padding:6px 12px;">
            <div class="hud-label">03 // HYPER GARAGE</div>
            <div style="font-size:11px;color:var(--text-muted);">Drag 3D car to inspect 360°</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span id="garage-credits" class="credit-pill">450 CR</span>
            <button data-nav="hub" class="icon-btn" type="button">DONE</button>
          </div>
        </div>

        <div class="garage-dock">
          <div style="font-size:11px;font-weight:700;color:var(--text-muted);">VEHICLES (4 TIERS)</div>
          <div id="garage-cars" class="chip-row"></div>
          <div id="garage-car-stats" class="veh-stat-grid"></div>

          <div style="font-size:11px;font-weight:700;color:var(--text-muted);">PAINT SPEC</div>
          <div id="garage-paints" class="chip-row"></div>

          <div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-top:6px;">PERFORMANCE &amp; 3D UPGRADES</div>
          <div id="garage-upgrades" class="upgrade-grid"></div>
        </div>
      </div>

      <!-- 04 — RACING HUD -->
      <div id="scr-racing" class="hud-shell hidden">
        <div class="hud-row">
          <div class="glass-panel score-card">
            <div id="hud-sector" class="hud-label">IN // LHT</div>
            <div id="hud-score" class="score-val">000,000</div>
            <div class="odometer-line">
              <span id="hud-dist">0.0 KM</span> • <span id="hud-clean">100% CLEAN DRIVE</span>
            </div>
          </div>

          <div class="top-right-col interactive">
            <div class="pill-row">
              <div id="hud-credits" class="credit-pill">0 CR</div>
              <button id="btn-hud-pause" class="icon-btn" type="button">II</button>
            </div>
            <div id="hud-combo" class="combo-badge hidden">NEAR MISS x2</div>
            <div id="hud-curve" class="curve-pill">STRAIGHT</div>
          </div>
        </div>

        <div class="callout-wrap">
          <div id="hud-callout" class="callout-banner">NEAR MISS</div>
        </div>

        <div class="hud-row hud-row-bottom">
          <div class="glass-panel chassis-box">
            <div class="curve-radar">
              <svg id="hud-radar-svg" width="26" height="26" viewBox="0 0 28 28" fill="none">
                <rect x="1" y="1" width="26" height="26" rx="5" fill="#0b1019" stroke="rgba(255,255,255,0.16)"/>
                <path id="hud-radar-path" d="M14 23 L14 6" stroke="#00d9ff" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="14" cy="21" r="2.2" fill="#e2c275"/>
              </svg>
              <div>
                <div class="hud-label">RADAR</div>
                <div id="hud-radar-label" style="font-size:10px;color:var(--text-main);font-family:monospace;">STRAIGHT</div>
              </div>
            </div>
            <div class="chassis-label">CHASSIS</div>
            <div id="chassis-bars" class="chassis-bars"></div>
          </div>

          <div class="glass-panel speed-card interactive">
            <div class="speed-row">
              <span id="hud-speed" class="speed-num">180</span>
              <span id="hud-speed-unit" style="font-size:11px;color:var(--text-muted);">KM/H</span>
            </div>
            <div class="boost-track">
              <div id="hud-boost-fill" class="boost-fill"></div>
            </div>
            <button id="btn-boost" class="boost-btn" type="button">NITRO [SPACE]</button>
          </div>
        </div>
      </div>

      <!-- 05 — RACE RESULTS (Exact Score = D + N + C + R + M - P) -->
      <div id="scr-results" class="modal-backdrop interactive hidden">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div class="hud-label">05 // RUN COMPLETE</div>
            <span id="res-record" class="lvl-badge hidden" style="color:var(--gold);border-color:var(--gold);">NEW RECORD</span>
          </div>
          <div id="res-hero-box" style="text-align:center;margin:10px 0;padding:10px;border-radius:10px;border:1px solid transparent;">
            <div id="res-total" style="font-size:34px;font-weight:900;font-family:monospace;">0</div>
            <div id="res-clean" style="font-size:12px;color:var(--cyan);font-weight:700;">96.0% CLEAN DRIVE</div>
          </div>

          <div class="glass-panel" style="padding:10px 12px;">
            <div class="breakdown-row"><span>Distance (D)</span><span id="res-d">+0</span></div>
            <div class="breakdown-row"><span>Near Misses (N)</span><span id="res-n">+0</span></div>
            <div class="breakdown-row"><span>Combo &amp; Drift (C)</span><span id="res-c">+0</span></div>
            <div class="breakdown-row"><span>Speed Reward (R)</span><span id="res-r">+0</span></div>
            <div class="breakdown-row"><span>Milestone Bonus (M)</span><span id="res-m" style="color:var(--gold);">+0</span></div>
            <div class="breakdown-row" style="border-bottom:none;"><span>Collision Penalties (P)</span><span id="res-p" style="color:var(--danger);">-0</span></div>
          </div>

          <div class="stat-grid">
            <div class="stat-tile"><div class="hud-label">DISTANCE</div><div id="res-km" style="font-weight:800;">0.0 KM</div></div>
            <div class="stat-tile"><div class="hud-label">TOP SPEED</div><div id="res-spd" style="font-weight:800;">0 KM/H</div></div>
            <div class="stat-tile"><div class="hud-label">NEAR MISSES</div><div id="res-nm" style="font-weight:800;">0</div></div>
          </div>

          <div id="res-rewards" style="text-align:center;font-size:12px;color:var(--gold);margin-bottom:10px;">+0 XP • +0 CR</div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <button id="btn-res-revive" class="btn-gold hidden" type="button">SECOND WIND REVIVE (REWARD AD)</button>
            <button id="btn-res-double" class="btn-secondary hidden" type="button">CLAIM 2X CREDITS (REWARD AD)</button>
            <button id="btn-res-retry" class="btn-primary" type="button">RACE AGAIN</button>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <button data-nav="garage" class="btn-secondary" type="button">GARAGE</button>
              <button data-nav="career" class="btn-secondary" type="button">CAREER</button>
              <button data-nav="hub" class="btn-secondary" type="button">HUB</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 06 — DRIVER CAREER (Stats, Missions, Achievements, Rankings, City Request) -->
      <div id="scr-career" class="modal-backdrop interactive hidden">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div class="hud-label">06 // DRIVER CAREER</div>
              <div id="career-callsign" style="font-size:18px;font-weight:800;">DRIVER PROFILE • LVL 1</div>
            </div>
            <button data-nav="hub" class="icon-btn" type="button">✕</button>
          </div>

          <div class="tab-strip">
            <button data-ctab="stats" class="chip active" type="button">STATS &amp; MISSIONS</button>
            <button data-ctab="achievements" class="chip" type="button">ACHIEVEMENTS</button>
            <button data-ctab="records" class="chip" type="button">PERSONAL BEST</button>
          </div>

          <div id="career-body" style="max-height:58vh;overflow-y:auto;"></div>
        </div>
      </div>

      <!-- 07 — SETTINGS & PAUSE -->
      <div id="scr-settings" class="modal-backdrop interactive hidden">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div>
              <div id="set-badge" class="hud-label">07 // SETTINGS</div>
              <div id="set-title" style="font-size:20px;font-weight:800;">SYSTEM &amp; CONTROLS</div>
            </div>
            <button id="btn-set-close" class="icon-btn" type="button">✕</button>
          </div>

          <div id="pause-actions" class="hidden" style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
            <button id="btn-set-resume" class="btn-primary" type="button">RESUME RACE</button>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button id="btn-set-restart" class="btn-secondary" type="button">RESTART RUN</button>
              <button id="btn-set-hub" class="btn-secondary" type="button">MAIN HUB</button>
            </div>
          </div>

          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">STEERING CONTROLS</div>
          <div id="set-controls" class="tab-strip"></div>

          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">TIME OF DAY LIGHTING</div>
          <div id="set-tod" class="chip-row"></div>

          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">GRAPHICS QUALITY</div>
          <div id="set-quality" class="tab-strip"></div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
            <button id="btn-set-audio" class="btn-secondary" type="button">AUDIO: ON</button>
            <button id="btn-set-motion" class="btn-secondary" type="button">REDUCED MOTION: OFF</button>
          </div>

          <div class="vol-row">
            <span style="min-width:68px;">MASTER</span>
            <input id="inp-master-vol" class="vol-slider" type="range" min="0" max="100" value="85" />
            <span id="lbl-master-vol" style="min-width:34px;text-align:right;font-family:monospace;">85%</span>
          </div>
          <div class="vol-row">
            <span style="min-width:68px;">SFX</span>
            <input id="inp-sfx-vol" class="vol-slider" type="range" min="0" max="100" value="80" />
            <span id="lbl-sfx-vol" style="min-width:34px;text-align:right;font-family:monospace;">80%</span>
          </div>

          <div style="margin-top:12px;font-size:11px;color:var(--cyan);text-align:center;">
            YT Playables Cloud Save Active • Android PGS v2 Compatible
          </div>
        </div>
      </div>
    `;

    this.hubEl = this.root.querySelector('#scr-hub')!;
    this.sectorsEl = this.root.querySelector('#scr-sectors')!;
    this.garageEl = this.root.querySelector('#scr-garage')!;
    this.hudEl = this.root.querySelector('#scr-racing')!;
    this.resultsEl = this.root.querySelector('#scr-results')!;
    this.careerEl = this.root.querySelector('#scr-career')!;
    this.settingsEl = this.root.querySelector('#scr-settings')!;

    this.scoreEl = this.root.querySelector('#hud-score')!;
    this.runDistEl = this.root.querySelector('#hud-dist')!;
    this.cleanDriveEl = this.root.querySelector('#hud-clean')!;
    this.creditsEl = this.root.querySelector('#hud-credits')!;
    this.comboEl = this.root.querySelector('#hud-combo')!;
    this.curveEl = this.root.querySelector('#hud-curve')!;
    this.calloutEl = this.root.querySelector('#hud-callout')!;
    this.speedEl = this.root.querySelector('#hud-speed')!;
    this.speedUnitEl = this.root.querySelector('#hud-speed-unit')!;
    this.boostFillEl = this.root.querySelector('#hud-boost-fill')!;
    this.boostBtnEl = this.root.querySelector('#btn-boost')!;

    this.root.querySelector('#btn-hub-drive')!.addEventListener('click', () => this.cb.onStartRun());
    this.root.querySelector('#btn-hud-pause')!.addEventListener('click', () => this.cb.onPauseToggle());
    this.root.querySelector('#btn-boost')!.addEventListener('click', () => this.cb.onTriggerBoost());
    this.root.querySelector('#btn-res-retry')!.addEventListener('click', () => this.cb.onStartRun());
    this.root.querySelector('#btn-res-revive')!.addEventListener('click', () => this.cb.onReviveWithAd());
    this.root.querySelector('#btn-res-double')!.addEventListener('click', () => this.cb.onDoubleCreditsWithAd());

    this.root.querySelector('#btn-set-resume')!.addEventListener('click', () => this.cb.onResume());
    this.root.querySelector('#btn-set-restart')!.addEventListener('click', () => this.cb.onRestartRun());
    this.root.querySelector('#btn-set-hub')!.addEventListener('click', () => this.cb.onNavigate('hub'));
    this.root.querySelector('#btn-set-close')!.addEventListener('click', () => {
      if (this.isPausedMidRun) this.cb.onResume();
      else this.cb.onNavigate('hub');
    });
    this.root.querySelector('#btn-set-audio')!.addEventListener('click', () => this.cb.onMuteToggle());
    this.root.querySelector('#btn-set-motion')!.addEventListener('click', () => {
      if (!this.latestSave) return;
      this.cb.onUpdateSettings({ reducedMotion: !this.latestSave.settings.reducedMotion });
    });
    this.root.querySelector('#inp-master-vol')!.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.cb.onUpdateSettings({ masterVolume: val });
    });
    this.root.querySelector('#inp-sfx-vol')!.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.cb.onUpdateSettings({ sfxVolume: val });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.nav as GameScreen;
        this.cb.onNavigate(target);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-ctab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.careerTab = btn.dataset.ctab as 'stats' | 'achievements' | 'records';
        this.root.querySelectorAll('[data-ctab]').forEach((b) => b.classList.toggle('active', b === btn));
        if (this.latestSave) this.renderCareer(this.latestSave);
      });
    });
  }

  public setScreen(screen: GameScreen, pausedMidRun = false): void {
    this.isPausedMidRun = pausedMidRun;
    this.hubEl.classList.toggle('hidden', screen !== 'hub');
    this.sectorsEl.classList.toggle('hidden', screen !== 'sectors');
    this.garageEl.classList.toggle('hidden', screen !== 'garage');
    this.hudEl.classList.toggle('hidden', screen !== 'racing');
    this.resultsEl.classList.toggle('hidden', screen !== 'results');
    this.careerEl.classList.toggle('hidden', screen !== 'career');
    this.settingsEl.classList.toggle('hidden', screen !== 'settings');

    const pauseBox = this.root.querySelector('#pause-actions')!;
    pauseBox.classList.toggle('hidden', !pausedMidRun);
    this.root.querySelector('#set-badge')!.textContent = pausedMidRun
      ? 'RACE PAUSED // STANDBY'
      : '07 // SETTINGS';
    this.root.querySelector('#set-title')!.textContent = pausedMidRun
      ? 'PAUSE & SETTINGS'
      : 'SYSTEM & CONTROLS';
  }

  public setMuteLabel(muted: boolean): void {
    this.isMuted = muted;
    this.root.querySelector('#btn-set-audio')!.textContent = muted ? 'AUDIO: MUTED' : 'AUDIO: ON';
  }

  public updateTelemetry(params: {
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
  }): void {
    this.scoreEl.textContent = Math.floor(params.score).toLocaleString();
    this.runDistEl.textContent = `${params.distanceKm.toFixed(1)} KM`;
    this.cleanDriveEl.textContent = `${params.cleanDrivePct.toFixed(0)}% CLEAN DRIVE`;
    this.root.querySelector('#hud-sector')!.textContent = `${params.city.countryCode} // ${params.city.drivingSide} • ${params.timeLabel}`;
    this.creditsEl.textContent = `${Math.floor(params.credits)} CR`;
    this.curveEl.textContent = params.curveHint;
    this.root.querySelector('#hud-radar-label')!.textContent = params.curveHint;
    const radarPath = this.root.querySelector('#hud-radar-path');
    if (radarPath) {
      const d =
        params.curveHint === 'CURVE L'
          ? 'M14 23 Q14 14 7 6'
          : params.curveHint === 'CURVE R'
            ? 'M14 23 Q14 14 21 6'
            : 'M14 23 L14 6';
      radarPath.setAttribute('d', d);
    }
    this.speedEl.textContent = `${Math.floor(params.speedDisplay)}`;
    this.speedUnitEl.textContent = params.speedUnit;
    this.boostFillEl.style.width = `${Math.max(0, Math.min(100, params.boostPct * 100))}%`;
    this.boostBtnEl.classList.toggle('ready', params.boostReady);
    this.boostBtnEl.textContent = params.boostReady ? 'NITRO READY [SPACE]' : 'CHARGE NITRO';

    if (params.combo > 1) {
      this.comboEl.classList.remove('hidden');
      this.comboEl.textContent = `NEAR MISS x${params.combo}`;
    } else {
      this.comboEl.classList.add('hidden');
    }

    if (this.chassisSegs.length !== params.maxHp) {
      const container = this.root.querySelector('#chassis-bars')!;
      container.innerHTML = '';
      this.chassisSegs = [];
      for (let i = 0; i < params.maxHp; i++) {
        const seg = document.createElement('span');
        seg.className = 'chassis-seg';
        container.appendChild(seg);
        this.chassisSegs.push(seg);
      }
    }
    this.chassisSegs.forEach((seg, i) => {
      seg.classList.toggle('active', i < params.hp);
    });
  }

  public showCallout(text: string): void {
    this.calloutEl.textContent = text;
    this.calloutEl.classList.add('visible');
    if (this.calloutTimer !== null) window.clearTimeout(this.calloutTimer);
    this.calloutTimer = window.setTimeout(() => {
      this.calloutEl.classList.remove('visible');
    }, 900);
  }

  public updateSaveDisplay(save: YTGameSave): void {
    this.latestSave = save;
    const city = getCityById(save.selectedCityId);
    const veh = getVehicleById(save.selectedVehicleId);

    this.root.querySelector('#hub-credits')!.textContent = `${save.credits} CR`;
    this.root.querySelector('#hub-lvl')!.textContent = `LVL ${save.level}`;
    const curLvlXp = xpForLevel(save.level);
    const nextLvlXp = xpForLevel(save.level + 1);
    const xpPct = nextLvlXp > curLvlXp ? ((save.xp - curLvlXp) / (nextLvlXp - curLvlXp)) * 100 : 100;
    const xpBar = this.root.querySelector('#hub-xp-fill') as HTMLElement | null;
    if (xpBar) xpBar.style.width = `${Math.max(8, Math.min(100, xpPct))}%`;
    this.root.querySelector('#hub-car-name')!.textContent = `${veh.name} • TIER ${veh.tier}`;
    this.root.querySelector('#hub-city-name')!.textContent = `${city.city} • ${city.drivingSide} • ${city.speedUnit}`;
    this.root.querySelector('#garage-credits')!.textContent = `${save.credits} CR`;

    this.renderSectors(save);
    this.renderGarage(save);
    this.renderCareer(save);
    this.renderSettings(save);
  }

  private renderSectors(save: YTGameSave): void {
    const chipsEl = this.root.querySelector('#sector-chips')!;
    const listEl = this.root.querySelector('#sector-list')!;
    const codes = ['ALL', ...Array.from(new Set(WORLD_CITIES.map((c) => c.countryCode)))];

    chipsEl.innerHTML = codes
      .map((code) => `<button data-sfilter="${code}" class="chip ${this.sectorFilter === code ? 'active' : ''}" type="button">${code === 'ALL' ? `ALL (${WORLD_CITIES.length})` : code}</button>`)
      .join('');
    chipsEl.querySelectorAll<HTMLButtonElement>('[data-sfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sectorFilter = btn.dataset.sfilter ?? 'ALL';
        this.renderSectors(save);
      });
    });

    const filtered = WORLD_CITIES.filter((c) => this.sectorFilter === 'ALL' || c.countryCode === this.sectorFilter);
    listEl.innerHTML = filtered
      .map((c) => {
        const bars =
          c.drivingSide === 'LHT'
            ? '<span class="lane-strip lht"></span><span class="lane-strip"></span><span class="lane-strip"></span>'
            : '<span class="lane-strip"></span><span class="lane-strip"></span><span class="lane-strip rht"></span>';
        return `
      <div class="item-card ${c.id === save.selectedCityId ? 'active' : ''}">
        <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--cyan);">
          <span>${c.country.toUpperCase()} • ${c.coords}</span>
          <span style="color:var(--gold);">${c.gripLabel}</span>
        </div>
        <div style="font-size:15px;font-weight:800;margin-top:2px;">${c.city}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;gap:8px;">
          <span style="font-size:11px;color:var(--text-muted);">${c.roadName}</span>
          <span class="lane-schematic">${bars}<span style="margin-left:3px;">${c.drivingSide} • ${c.speedUnit}</span></span>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <button data-sec-prev="${c.id}" class="btn-secondary" style="flex:1;min-height:36px;padding:6px;" type="button">PREVIEW</button>
          <button data-sec-race="${c.id}" class="btn-primary" style="flex:1;min-height:36px;padding:6px;" type="button">DRIVE</button>
        </div>
      </div>
    `;
      })
      .join('');

    listEl.querySelectorAll<HTMLButtonElement>('[data-sec-prev]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.secPrev) {
          this.cb.onSelectCity(b.dataset.secPrev);
          this.cb.onNavigate('hub');
        }
      });
    });
    listEl.querySelectorAll<HTMLButtonElement>('[data-sec-race]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.secRace) {
          this.cb.onSelectCity(b.dataset.secRace);
          this.cb.onStartRun();
        }
      });
    });
  }

  private renderGarage(save: YTGameSave): void {
    const carsEl = this.root.querySelector('#garage-cars')!;
    const statsEl = this.root.querySelector('#garage-car-stats')!;
    const paintsEl = this.root.querySelector('#garage-paints')!;
    const upgEl = this.root.querySelector('#garage-upgrades')!;

    carsEl.innerHTML = PLAYER_VEHICLES.map((v) => {
      const unlocked = save.unlockedVehicles.includes(v.id);
      const selected = save.selectedVehicleId === v.id;
      return `<button data-veh="${v.id}" class="chip ${selected ? 'active' : ''}" type="button">${v.name} ${unlocked ? '' : `(${v.unlockCredits} CR)`}</button>`;
    }).join('');

    carsEl.querySelectorAll<HTMLButtonElement>('[data-veh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.veh as VehicleId;
        if (save.unlockedVehicles.includes(id)) this.cb.onSelectVehicle(id);
        else this.cb.onUnlockVehicle(id);
      });
    });

    const activeVeh = getVehicleById(save.selectedVehicleId);
    const statRows = [
      { label: 'TOP SPEED', val: Math.min(100, activeVeh.baseSpeed + (save.upgrades.engine - 1) * 3) },
      { label: 'ACCEL', val: Math.min(100, activeVeh.baseAccel + (save.upgrades.engine - 1) * 3) },
      { label: 'HANDLING', val: Math.min(100, activeVeh.baseHandling + (save.upgrades.handling - 1) * 3) },
      { label: 'NITRO', val: Math.min(100, activeVeh.baseNitro + (save.upgrades.turbo - 1) * 3), gold: true }
    ];
    statsEl.innerHTML = statRows
      .map((row) => {
        const filled = Math.round((row.val / 100) * 8);
        const pips = Array.from({ length: 8 }, (_, i) => `<span class="seg-pip ${i < filled ? (row.gold ? 'gold' : 'on') : ''}"></span>`).join('');
        return `
          <div class="veh-stat-row">
            <div class="veh-stat-head"><span>${row.label}</span><span>${row.val}</span></div>
            <div class="seg-bar">${pips}</div>
          </div>
        `;
      })
      .join('');

    paintsEl.innerHTML = (Object.keys(CAR_PAINTS) as CarPaintId[])
      .map((pid) => `<button data-paint="${pid}" class="chip ${save.carPaint === pid ? 'active' : ''}" type="button">${CAR_PAINTS[pid].label}</button>`)
      .join('');
    paintsEl.querySelectorAll<HTMLButtonElement>('[data-paint]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.paint) this.cb.onSelectPaint(btn.dataset.paint as CarPaintId);
      });
    });

    upgEl.innerHTML = UPGRADE_CATALOG.map((u) => {
      const lvl = save.upgrades[u.key];
      const cost = lvl * u.baseCost;
      return `
        <div class="item-card">
          <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--cyan);">
            <span>${u.title}</span><span>LVL ${lvl}</span>
          </div>
          <div style="font-size:11px;color:var(--text-muted);margin:3px 0;">${u.visual3D}</div>
          <button data-upg="${u.key}" class="btn-secondary" style="width:100%;min-height:34px;padding:4px 8px;font-size:11px;${save.credits < cost ? 'opacity:.5;' : ''}" type="button">
            UPGRADE • ${cost} CR
          </button>
        </div>
      `;
    }).join('');

    upgEl.querySelectorAll<HTMLButtonElement>('[data-upg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onBuyUpgrade(btn.dataset.upg as UpgradeKey);
      });
    });
  }

  private renderCareer(save: YTGameSave): void {
    this.root.querySelector('#career-callsign')!.textContent = `DRIVER PROFILE • LVL ${save.level}`;
    const body = this.root.querySelector('#career-body')!;

    if (this.careerTab === 'stats') {
      const nextXp = xpForLevel(save.level + 1);
      const missionsHtml = ACTIVE_MISSIONS.map((m) => {
        const val =
          m.metric === 'distanceKm'
            ? save.totalOdometerKm
            : m.metric === 'nearMisses'
              ? save.totalNearMisses
              : save.runsCompleted;
        const done = val >= m.target;
        const claimed = save.claimedMissions.includes(m.id);
        return `
          <div class="item-card">
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
              <span>${m.title}</span>
              <span style="color:var(--gold);">+${m.rewardCredits} CR</span>
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${Math.min(m.target, Math.floor(val))} / ${m.target}</div>
            ${done && !claimed ? `<button data-claim="${m.id}" class="btn-gold" style="margin-top:6px;width:100%;min-height:34px;padding:6px;" type="button">CLAIM REWARD</button>` : claimed ? `<div style="font-size:10px;color:var(--cyan);margin-top:4px;">CLAIMED</div>` : ''}
          </div>
        `;
      }).join('');

      body.innerHTML = `
        <div class="stat-grid">
          <div class="stat-tile"><div class="hud-label">ODOMETER</div><div style="font-weight:800;">${save.totalOdometerKm.toFixed(1)} KM</div></div>
          <div class="stat-tile"><div class="hud-label">CLEAN AVG</div><div style="font-weight:800;">${save.bestCleanDrivePct.toFixed(1)}%</div></div>
          <div class="stat-tile"><div class="hud-label">BEST SCORE</div><div style="font-weight:800;">${save.bestScore.toLocaleString()}</div></div>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-bottom:8px;">XP: ${save.xp} / ${nextXp} • Cars Unlocked: ${save.unlockedVehicles.length}/4</div>
        <div class="card-list">${missionsHtml}</div>
      `;

      body.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.claim) this.cb.onClaimMission(btn.dataset.claim);
        });
      });
      return;
    }

    if (this.careerTab === 'achievements') {
      const stats = {
        totalKm: save.totalOdometerKm,
        bestScore: save.bestScore,
        bestCleanDrive: save.bestCleanDrivePct,
        level: save.level,
        unlockedCars: save.unlockedVehicles.length
      };
      body.innerHTML = `<div class="upgrade-grid">${ACHIEVEMENTS.map((a) => {
        const unlocked = a.check(stats);
        return `
          <div class="item-card" style="${unlocked ? 'border-color:var(--gold);' : 'opacity:0.6;'}">
            <div style="font-size:10px;color:${unlocked ? 'var(--gold)' : 'var(--text-muted)'};font-weight:800;">${unlocked ? 'UNLOCKED' : 'LOCKED'}</div>
            <div style="font-size:13px;font-weight:800;margin-top:2px;">${a.title}</div>
            <div style="font-size:11px;color:var(--text-muted);">${a.desc}</div>
          </div>
        `;
      }).join('')}</div>`;
      return;
    }

    // Personal Best + YouTube Playables Single-Score Sync (no PII or custom multi-board)
    body.innerHTML = `
      <div class="stat-grid">
        <div class="stat-tile"><div class="hud-label">BEST SCORE</div><div style="font-weight:800;color:var(--gold);">${save.bestScore.toLocaleString()}</div></div>
        <div class="stat-tile"><div class="hud-label">BEST RUN</div><div style="font-weight:800;">${save.bestRunKm.toFixed(1)} KM</div></div>
        <div class="stat-tile"><div class="hud-label">RUNS</div><div style="font-weight:800;">${save.runsCompleted}</div></div>
      </div>
      <div class="item-card" style="margin-top:8px;border-color:rgba(0,217,255,0.35);">
        <div class="hud-label">YOUTUBE PLAYABLES SCORE SYNC</div>
        <div style="font-size:12px;color:var(--text-main);margin-top:4px;">
          Single verified score dimension synced via <code>ytgame.engagement.sendScore()</code>.
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">
          Zero personal information collected • Progress persisted via <code>ytgame.game.saveData()</code>.
        </div>
      </div>
    `;
  }

  private renderSettings(save: YTGameSave): void {
    const controlsEl = this.root.querySelector('#set-controls')!;
    const qualityEl = this.root.querySelector('#set-quality')!;
    const motionBtn = this.root.querySelector('#btn-set-motion')!;

    controlsEl.innerHTML = (['tap', 'swipe', 'both'] as ControlMode[])
      .map((m) => `<button data-cmode="${m}" class="chip ${save.settings.controlMode === m ? 'active' : ''}" type="button">${m.toUpperCase()}</button>`)
      .join('');
    controlsEl.querySelectorAll<HTMLButtonElement>('[data-cmode]').forEach((b) => {
      b.addEventListener('click', () => {
        this.cb.onUpdateSettings({ controlMode: b.dataset.cmode as ControlMode });
      });
    });

    const todEl = this.root.querySelector('#set-tod')!;
    const todOptions: Array<{ id: TimeOfDayMode; label: string }> = [
      { id: 'auto', label: 'AUTO' },
      { id: 'dawn', label: 'DAWN' },
      { id: 'day', label: 'DAY' },
      { id: 'sunset', label: 'EVENING' },
      { id: 'night', label: 'NIGHT' }
    ];
    todEl.innerHTML = todOptions
      .map((t) => `<button data-tod="${t.id}" class="chip ${save.settings.timeOfDay === t.id ? 'active' : ''}" type="button">${t.label}</button>`)
      .join('');
    todEl.querySelectorAll<HTMLButtonElement>('[data-tod]').forEach((b) => {
      b.addEventListener('click', () => {
        this.cb.onUpdateSettings({ timeOfDay: b.dataset.tod as TimeOfDayMode });
      });
    });

    qualityEl.innerHTML = (['low', 'medium', 'high'] as GraphicsQuality[])
      .map((q) => `<button data-qual="${q}" class="chip ${save.settings.quality === q ? 'active' : ''}" type="button">${q.toUpperCase()}</button>`)
      .join('');
    qualityEl.querySelectorAll<HTMLButtonElement>('[data-qual]').forEach((b) => {
      b.addEventListener('click', () => {
        this.cb.onUpdateSettings({ quality: b.dataset.qual as GraphicsQuality });
      });
    });

    motionBtn.textContent = `REDUCED MOTION: ${save.settings.reducedMotion ? 'ON' : 'OFF'}`;
    const mSlider = this.root.querySelector('#inp-master-vol') as HTMLInputElement | null;
    const sSlider = this.root.querySelector('#inp-sfx-vol') as HTMLInputElement | null;
    if (mSlider) mSlider.value = String(save.settings.masterVolume);
    if (sSlider) sSlider.value = String(save.settings.sfxVolume);
    this.root.querySelector('#lbl-master-vol')!.textContent = `${save.settings.masterVolume}%`;
    this.root.querySelector('#lbl-sfx-vol')!.textContent = `${save.settings.sfxVolume}%`;
    this.setMuteLabel(this.isMuted);
  }

  public showResults(
    b: ScoreBreakdown,
    isNewRecord: boolean,
    canRevive: boolean,
    canDouble: boolean
  ): void {
    this.root.querySelector('#res-record')!.classList.toggle('hidden', !isNewRecord);
    const heroBox = this.root.querySelector('#res-hero-box') as HTMLElement | null;
    if (heroBox) {
      heroBox.style.borderColor = isNewRecord ? 'rgba(226,194,117,0.65)' : 'transparent';
      heroBox.style.background = isNewRecord ? 'rgba(226,194,117,0.08)' : 'transparent';
    }
    this.root.querySelector('#res-total')!.textContent = b.totalScore.toLocaleString();
    this.root.querySelector('#res-clean')!.textContent = `${b.cleanDrivePct.toFixed(1)}% CLEAN DRIVE`;
    this.root.querySelector('#res-d')!.textContent = `+${b.distancePoints.toLocaleString()}`;
    this.root.querySelector('#res-n')!.textContent = `+${b.nearMissPoints.toLocaleString()}`;
    this.root.querySelector('#res-c')!.textContent = `+${b.comboDriftPoints.toLocaleString()}`;
    this.root.querySelector('#res-r')!.textContent = `+${b.speedRewardPoints.toLocaleString()}`;
    this.root.querySelector('#res-m')!.textContent = `+${b.missionBonusPoints.toLocaleString()}`;
    this.root.querySelector('#res-p')!.textContent = `-${b.collisionPenaltyPoints.toLocaleString()}`;
    this.root.querySelector('#res-km')!.textContent = `${b.distanceKm.toFixed(1)} KM`;
    this.root.querySelector('#res-spd')!.textContent = `${Math.floor(b.topSpeedKmh)} KM/H`;
    this.root.querySelector('#res-nm')!.textContent = `${b.nearMisses}`;
    this.root.querySelector('#res-rewards')!.textContent = `+${b.xpEarned} XP • +${b.creditsEarned} CR`;

    this.root.querySelector('#btn-res-revive')!.classList.toggle('hidden', !canRevive);
    this.root.querySelector('#btn-res-double')!.classList.toggle('hidden', !canDouble || b.creditsEarned <= 0);
    this.setScreen('results');
  }
}
