export interface ScoreBreakdown {
  distancePoints: number; // D
  nearMissPoints: number; // N
  comboDriftPoints: number; // C
  speedRewardPoints: number; // R
  missionBonusPoints: number; // M
  collisionPenaltyPoints: number; // P
  totalScore: number; // D + N + C + R + M - P
  distanceKm: number;
  topSpeedKmh: number;
  nearMisses: number;
  collisions: number;
  cleanDrivePct: number;
  xpEarned: number;
  creditsEarned: number;
}

export interface MissionDef {
  id: string;
  title: string;
  target: number;
  metric: 'distanceKm' | 'nearMisses' | 'runsCompleted';
  rewardCredits: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  check: (stats: {
    totalKm: number;
    bestScore: number;
    bestCleanDrive: number;
    level: number;
    unlockedCars: number;
  }) => boolean;
}

export const ACTIVE_MISSIONS: MissionDef[] = [
  {
    id: 'm-mumbai-km',
    title: 'Drive 15 KM on Midnight Highways',
    target: 15,
    metric: 'distanceKm',
    rewardCredits: 600
  },
  {
    id: 'm-nearmiss',
    title: 'Score 25 Clean Near-Misses',
    target: 25,
    metric: 'nearMisses',
    rewardCredits: 850
  },
  {
    id: 'm-runs',
    title: 'Complete 5 Highway Runs',
    target: 5,
    metric: 'runsCompleted',
    rewardCredits: 500
  }
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'a-first', title: 'FIRST IGNITION', desc: 'Complete 1st run', check: (s) => s.bestScore > 0 },
  { id: 'a-10km', title: 'HIGHWAY CRUISER', desc: '10+ KM total odometer', check: (s) => s.totalKm >= 10 },
  { id: 'a-50km', title: 'MIDNIGHT COURIER', desc: '50+ KM total odometer', check: (s) => s.totalKm >= 50 },
  { id: 'a-clean', title: 'PRECISION DRIVER', desc: '98%+ Clean Drive', check: (s) => s.bestCleanDrive >= 98 },
  { id: 'a-score25', title: 'APEX RUNNER', desc: '25,000+ run score', check: (s) => s.bestScore >= 25000 },
  { id: 'a-lvl5', title: 'SEASONED PRO', desc: 'Reach Driver LVL 5', check: (s) => s.level >= 5 },
  { id: 'a-fleet', title: 'COLLECTOR', desc: 'Unlock 2+ cars', check: (s) => s.unlockedCars >= 2 },
  { id: 'a-score100', title: 'LEGEND 2094', desc: '100,000+ run score', check: (s) => s.bestScore >= 100000 }
];
