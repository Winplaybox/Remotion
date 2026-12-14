import './styles/anime90s.css';
import { computeLevelFromXp, YTPlayablesAdapter, type YTGameSave } from './sdk/ytPlayables';
import { RetroSynthAudio } from './audio/synthAudio';
import { HudController, type GameScreen } from './ui/hud';
import { TokyoExpressGame } from './game/TokyoExpressGame';
import { getVehicleById, UPGRADE_CATALOG } from './data/vehicles';
import { ACTIVE_MISSIONS, type ScoreBreakdown } from './data/career';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const hudRoot = document.getElementById('hud-root');
  if (!canvas || !hudRoot) return;

  const yt = new YTPlayablesAdapter();
  const audio = new RetroSynthAudio();
  const initialAudioEnabled = yt.isAudioEnabled();
  audio.setMuted(!initialAudioEnabled);

  let save: YTGameSave = await yt.loadSave();
  audio.setVolumes(save.settings.masterVolume / 100, save.settings.sfxVolume / 100);
  let lastBreakdown: ScoreBreakdown | null = null;
  let lastWasRecord = false;
  let usedRevive = false;
  let usedDouble = false;
  let runsPlayed = 0;

  let game: TokyoExpressGame;

  const navigate = (screen: GameScreen) => {
    audio.playUiClick();
    if (screen === 'hub') {
      game.stopToMenu();
      game.setGarageOrbitMode(false);
    } else if (screen === 'garage') {
      game.stopToMenu();
      game.setGarageOrbitMode(true);
    } else if (screen === 'sectors' || screen === 'career' || screen === 'settings') {
      game.setGarageOrbitMode(false);
    }
    hud.updateSaveDisplay(save);
    hud.setScreen(screen, false);
  };

  const hud = new HudController(hudRoot, {
    onSelectCity: (cityId) => {
      audio.playUiClick();
      save = { ...save, selectedCityId: cityId };
      game.setCity(cityId);
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onStartRun: () => {
      usedRevive = false;
      usedDouble = false;
      hud.setScreen('racing');
      game.setSave(save);
      game.startRun();
    },
    onRestartRun: () => {
      usedRevive = false;
      usedDouble = false;
      hud.setScreen('racing');
      game.setSave(save);
      game.startRun();
    },
    onResume: () => {
      hud.setScreen('racing');
      game.setPaused(false);
    },
    onPauseToggle: () => {
      game.setPaused(true);
      hud.setScreen('settings', true);
    },
    onTriggerBoost: () => game.triggerBoost(),
    onNavigate: navigate,
    onSelectVehicle: (vehicleId) => {
      if (!save.unlockedVehicles.includes(vehicleId)) return;
      save = { ...save, selectedVehicleId: vehicleId };
      game.setVehicleBuild(vehicleId, save.carPaint, save.upgrades);
      audio.playPickup();
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onUnlockVehicle: (vehicleId) => {
      const veh = getVehicleById(vehicleId);
      if (save.credits < veh.unlockCredits) return;
      save = {
        ...save,
        credits: save.credits - veh.unlockCredits,
        unlockedVehicles: [...save.unlockedVehicles, vehicleId],
        selectedVehicleId: vehicleId
      };
      game.setVehicleBuild(vehicleId, save.carPaint, save.upgrades);
      audio.playPickup();
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onSelectPaint: (paintId) => {
      save = { ...save, carPaint: paintId };
      game.setVehicleBuild(save.selectedVehicleId, paintId, save.upgrades);
      audio.playPickup();
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onBuyUpgrade: (key) => {
      const def = UPGRADE_CATALOG.find((u) => u.key === key);
      if (!def) return;
      const lvl = save.upgrades[key];
      const cost = lvl * def.baseCost;
      if (save.credits < cost) return;
      const nextUpgrades = { ...save.upgrades, [key]: lvl + 1 };
      save = {
        ...save,
        credits: save.credits - cost,
        upgrades: nextUpgrades
      };
      game.setVehicleBuild(save.selectedVehicleId, save.carPaint, nextUpgrades);
      audio.playPickup();
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onClaimMission: (missionId) => {
      const m = ACTIVE_MISSIONS.find((x) => x.id === missionId);
      if (!m || save.claimedMissions.includes(missionId)) return;
      save = {
        ...save,
        credits: save.credits + m.rewardCredits,
        claimedMissions: [...save.claimedMissions, missionId]
      };
      audio.playPickup();
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onUpdateSettings: (patch) => {
      save = {
        ...save,
        settings: { ...save.settings, ...patch }
      };
      audio.setVolumes(save.settings.masterVolume / 100, save.settings.sfxVolume / 100);
      game.setSave(save);
      hud.updateSaveDisplay(save);
      void yt.save(save);
    },
    onReviveWithAd: async () => {
      const ok = await yt.showRewarded('second_wind_revive');
      if (!ok) return;
      usedRevive = true;
      hud.setScreen('racing');
      game.reviveRun();
    },
    onDoubleCreditsWithAd: async () => {
      if (!lastBreakdown || usedDouble) return;
      const ok = await yt.showRewarded('double_credits_bonus');
      if (!ok) return;
      usedDouble = true;
      save = { ...save, credits: save.credits + lastBreakdown.creditsEarned };
      lastBreakdown = { ...lastBreakdown, creditsEarned: lastBreakdown.creditsEarned * 2 };
      audio.playPickup();
      void yt.save(save);
      hud.showResults(lastBreakdown, lastWasRecord, !usedRevive, false);
    },
    onMuteToggle: () => {
      const btnText = hudRoot.querySelector('#btn-set-audio')?.textContent ?? '';
      const nextMuted = !btnText.includes('MUTED');
      audio.setMuted(nextMuted);
      hud.setMuteLabel(nextMuted);
    }
  });

  hud.setMuteLabel(!initialAudioEnabled);
  hud.updateSaveDisplay(save);
  hud.setScreen('hub');

  game = new TokyoExpressGame(canvas, audio, {
    onFirstFrame: () => {
      yt.notifyFirstFrameReady();
      yt.notifyGameReady();
    },
    onTelemetry: (data) => hud.updateTelemetry(data),
    onCallout: (text) => hud.showCallout(text),
    onGameOver: (breakdown) => {
      runsPlayed += 1;
      lastBreakdown = breakdown;
      lastWasRecord = breakdown.totalScore > save.bestScore;
      const nextXp = save.xp + breakdown.xpEarned;
      save = {
        ...save,
        xp: nextXp,
        level: computeLevelFromXp(nextXp),
        totalOdometerKm: save.totalOdometerKm + breakdown.distanceKm,
        totalNearMisses: save.totalNearMisses + breakdown.nearMisses,
        runsCompleted: save.runsCompleted + 1,
        bestRunKm: Math.max(save.bestRunKm, breakdown.distanceKm),
        bestScore: Math.max(save.bestScore, breakdown.totalScore),
        bestCleanDrivePct: Math.max(save.bestCleanDrivePct, breakdown.cleanDrivePct),
        credits: save.credits + breakdown.creditsEarned
      };
      void yt.save(save);
      void yt.submitScore(breakdown.totalScore);
      if (runsPlayed % 3 === 0) {
        void yt.showInterstitial();
      }
      hud.showResults(breakdown, lastWasRecord, !usedRevive, !usedDouble);
    }
  });

  game.setSave(save);

  yt.subscribeLifecycle({
    onPause: () => {
      game.setPaused(true);
      hud.setScreen('settings', true);
    },
    onResume: () => {
      // Wait for player tap on RESUME RACE
    },
    onAudioChange: (enabled) => {
      audio.setMuted(!enabled);
      hud.setMuteLabel(!enabled);
    }
  });
}

void bootstrap();
