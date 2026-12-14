export type VehicleId = 'shuto-gt' | 'mumbai-ev' | 'autobahn-rs' | 'dubai-hyper';

export type UpgradeKey = 'engine' | 'turbo' | 'handling' | 'aero' | 'magnet' | 'chassis';

export interface VehicleDefinition {
  id: VehicleId;
  tier: 1 | 2 | 3 | 4;
  name: string;
  subtitle: string;
  unlockCredits: number;
  baseSpeed: number;
  baseAccel: number;
  baseHandling: number;
  baseNitro: number;
  defaultColor: number;
  wheelStyle: 'street' | 'ev-aero' | 'track' | 'hyper';
}

export const PLAYER_VEHICLES: VehicleDefinition[] = [
  {
    id: 'shuto-gt',
    tier: 1,
    name: "'94 SHUTO GT",
    subtitle: 'Balanced starter coupe with responsive drift',
    unlockCredits: 0,
    baseSpeed: 74,
    baseAccel: 76,
    baseHandling: 82,
    baseNitro: 72,
    defaultColor: 0xe8edf5,
    wheelStyle: 'street'
  },
  {
    id: 'mumbai-ev',
    tier: 2,
    name: 'MUMBAI APEX EV',
    subtitle: 'Instant electric torque & fast nitro regen',
    unlockCredits: 1200,
    baseSpeed: 79,
    baseAccel: 88,
    baseHandling: 86,
    baseNitro: 85,
    defaultColor: 0x0ea5e9,
    wheelStyle: 'ev-aero'
  },
  {
    id: 'autobahn-rs',
    tier: 3,
    name: 'AUTOBAHN RS',
    subtitle: 'High top speed & razor-sharp aero stability',
    unlockCredits: 2600,
    baseSpeed: 92,
    baseAccel: 82,
    baseHandling: 80,
    baseNitro: 82,
    defaultColor: 0xc91834,
    wheelStyle: 'track'
  },
  {
    id: 'dubai-hyper',
    tier: 4,
    name: 'DUBAI MIRAGE HYPER',
    subtitle: 'Active carbon aero & max nitro capacity',
    unlockCredits: 4500,
    baseSpeed: 95,
    baseAccel: 90,
    baseHandling: 88,
    baseNitro: 96,
    defaultColor: 0xd4a028,
    wheelStyle: 'hyper'
  }
];

export const UPGRADE_CATALOG: Array<{
  key: UpgradeKey;
  title: string;
  effect: string;
  visual3D: string;
  baseCost: number;
}> = [
  {
    key: 'engine',
    title: 'ENGINE',
    effect: '+Top Speed & Acceleration',
    visual3D: 'Twin Exhaust Tips',
    baseCost: 220
  },
  {
    key: 'turbo',
    title: 'TURBO',
    effect: '+Faster Nitro Charge & Duration',
    visual3D: 'Larger Nitro Thrusters',
    baseCost: 260
  },
  {
    key: 'handling',
    title: 'HANDLING',
    effect: '+Snappier Lane Steer & Drift',
    visual3D: 'Sport Alloy Calipers',
    baseCost: 210
  },
  {
    key: 'aero',
    title: 'AERO',
    effect: '+High-Speed Stability & Speed Bonus',
    visual3D: 'Carbon GT Wing & Splitter',
    baseCost: 280
  },
  {
    key: 'magnet',
    title: 'MAGNET',
    effect: '+Credit Pickup & Near-Miss Window',
    visual3D: 'Side Aero Canards',
    baseCost: 200
  },
  {
    key: 'chassis',
    title: 'CHASSIS',
    effect: '+Armor Bars & Lower Penalty',
    visual3D: 'Reinforced Side Skirts',
    baseCost: 300
  }
];

export function getVehicleById(id: string): VehicleDefinition {
  return PLAYER_VEHICLES.find((v) => v.id === id) ?? PLAYER_VEHICLES[0]!;
}
