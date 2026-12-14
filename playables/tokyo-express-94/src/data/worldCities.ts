export type DrivingSide = 'LHT' | 'RHT';
export type SpeedUnit = 'KM/H' | 'MPH';
export type LandmarkStyle = 'spire' | 'bridge-pylons' | 'monolith' | 'arch' | 'clock-tower';
export type TrafficArchetype = 'coupe' | 'suv' | 'cab' | 'bus' | 'pod' | 'truck' | 'hypercar';

export interface CityConfig {
  id: string;
  countryCode: string;
  country: string;
  city: string;
  roadName: string;
  coords: string;
  drivingSide: DrivingSide;
  speedUnit: SpeedUnit;
  skyColor: number;
  fogColor: number;
  roadColor: number;
  railColor: number;
  accentColor: number;
  centerLineColor: number;
  weather: 'rain' | 'mist' | 'clear';
  landmark: LandmarkStyle;
  trafficMix: TrafficArchetype[];
  speedMultiplier: number;
  gripLabel: string;
}

export const WORLD_CITIES: CityConfig[] = [
  {
    id: 'tokyo-2094',
    countryCode: 'JP',
    country: 'Japan',
    city: 'Tokyo Shuto 2094',
    roadName: 'Shuto C1 Cyber-Loop',
    coords: '35.6762° N, 139.6503° E',
    drivingSide: 'LHT',
    speedUnit: 'KM/H',
    skyColor: 0x070614,
    fogColor: 0x160a2c,
    roadColor: 0x100d22,
    railColor: 0x00f0ff,
    accentColor: 0xff2e93,
    centerLineColor: 0xdfe8ff,
    weather: 'rain',
    landmark: 'spire',
    trafficMix: ['coupe', 'suv', 'cab', 'truck', 'hypercar'],
    speedMultiplier: 1.0,
    gripLabel: 'WET // 88% GRIP'
  },
  {
    id: 'mumbai-2094',
    countryCode: 'IN',
    country: 'India',
    city: 'Mumbai Sea-Link 2094',
    roadName: 'Bandra-Worli Sky-Link',
    coords: '19.0368° N, 72.8172° E',
    drivingSide: 'LHT',
    speedUnit: 'KM/H',
    skyColor: 0x08101c,
    fogColor: 0x102238,
    roadColor: 0x121826,
    railColor: 0xffb800,
    accentColor: 0x00f0ff,
    centerLineColor: 0xffb800,
    weather: 'rain',
    landmark: 'bridge-pylons',
    trafficMix: ['pod', 'cab', 'coupe', 'suv', 'truck', 'bus'],
    speedMultiplier: 1.02,
    gripLabel: 'MONSOON // 84% GRIP'
  },
  {
    id: 'bengaluru-2094',
    countryCode: 'IN',
    country: 'India',
    city: 'Bengaluru Sky-Deck 2094',
    roadName: 'Outer Ring Hyper-Deck',
    coords: '12.9716° N, 77.5946° E',
    drivingSide: 'LHT',
    speedUnit: 'KM/H',
    skyColor: 0x071314,
    fogColor: 0x0d2629,
    roadColor: 0x111a1e,
    railColor: 0x00f0ff,
    accentColor: 0x4dffb8,
    centerLineColor: 0xffffff,
    weather: 'mist',
    landmark: 'arch',
    trafficMix: ['pod', 'coupe', 'bus'],
    speedMultiplier: 0.98,
    gripLabel: 'TECH-MIST // 92% GRIP'
  },
  {
    id: 'dubai-2094',
    countryCode: 'AE',
    country: 'UAE',
    city: 'Dubai Sheikh Zayed 2094',
    roadName: 'E11 Hyper-Corridor',
    coords: '25.2048° N, 55.2708° E',
    drivingSide: 'RHT',
    speedUnit: 'KM/H',
    skyColor: 0x1a0b16,
    fogColor: 0x3b1822,
    roadColor: 0x19121f,
    railColor: 0xffb800,
    accentColor: 0xff2e93,
    centerLineColor: 0xffb800,
    weather: 'clear',
    landmark: 'spire',
    trafficMix: ['hypercar', 'suv', 'coupe', 'truck'],
    speedMultiplier: 1.12,
    gripLabel: 'DESERT DUSK // 98% GRIP'
  },
  {
    id: 'nyc-2094',
    countryCode: 'US',
    country: 'USA',
    city: 'New York FDR 2094',
    roadName: 'Manhattan East Skyway',
    coords: '40.7128° N, 74.0060° W',
    drivingSide: 'RHT',
    speedUnit: 'MPH',
    skyColor: 0x090b16,
    fogColor: 0x181c33,
    roadColor: 0x131522,
    railColor: 0xffb800,
    accentColor: 0x00f0ff,
    centerLineColor: 0xffb800,
    weather: 'mist',
    landmark: 'monolith',
    trafficMix: ['cab', 'coupe', 'bus'],
    speedMultiplier: 1.0,
    gripLabel: 'HUDSON FOG // 90% GRIP'
  },
  {
    id: 'la-2094',
    countryCode: 'US',
    country: 'USA',
    city: 'Los Angeles PCH 2094',
    roadName: 'Pacific Neon Highway',
    coords: '34.0522° N, 118.2437° W',
    drivingSide: 'RHT',
    speedUnit: 'MPH',
    skyColor: 0x1d0924,
    fogColor: 0x451238,
    roadColor: 0x151024,
    railColor: 0xff2e93,
    accentColor: 0xffb800,
    centerLineColor: 0xffb800,
    weather: 'clear',
    landmark: 'arch',
    trafficMix: ['coupe', 'hypercar', 'cab'],
    speedMultiplier: 1.06,
    gripLabel: 'SUNSET // 97% GRIP'
  },
  {
    id: 'london-2094',
    countryCode: 'GB',
    country: 'UK',
    city: 'London Thames 2094',
    roadName: 'Canary Cyber-Embankment',
    coords: '51.5072° N, 0.1276° W',
    drivingSide: 'LHT',
    speedUnit: 'MPH',
    skyColor: 0x070c14,
    fogColor: 0x142030,
    roadColor: 0x10141f,
    railColor: 0x00f0ff,
    accentColor: 0xff2e93,
    centerLineColor: 0xffffff,
    weather: 'rain',
    landmark: 'clock-tower',
    trafficMix: ['bus', 'cab', 'coupe'],
    speedMultiplier: 0.96,
    gripLabel: 'THAMES RAIN // 85% GRIP'
  },
  {
    id: 'seoul-2094',
    countryCode: 'KR',
    country: 'South Korea',
    city: 'Seoul Gangnam 2094',
    roadName: 'Teheran-ro Mag-Deck',
    coords: '37.5665° N, 126.9780° E',
    drivingSide: 'RHT',
    speedUnit: 'KM/H',
    skyColor: 0x080718,
    fogColor: 0x1b103a,
    roadColor: 0x110e24,
    railColor: 0xff2e93,
    accentColor: 0x00f0ff,
    centerLineColor: 0x00f0ff,
    weather: 'clear',
    landmark: 'spire',
    trafficMix: ['coupe', 'pod', 'hypercar'],
    speedMultiplier: 1.08,
    gripLabel: 'DRY NEON // 96% GRIP'
  },
  {
    id: 'munich-2094',
    countryCode: 'DE',
    country: 'Germany',
    city: 'Munich Autobahn 2094',
    roadName: 'A99 Aero-Sector',
    coords: '48.1351° N, 11.5820° E',
    drivingSide: 'RHT',
    speedUnit: 'KM/H',
    skyColor: 0x070a12,
    fogColor: 0x111a2e,
    roadColor: 0x10131d,
    railColor: 0x00f0ff,
    accentColor: 0xffb800,
    centerLineColor: 0xffffff,
    weather: 'clear',
    landmark: 'arch',
    trafficMix: ['hypercar', 'coupe', 'hypercar'],
    speedMultiplier: 1.18,
    gripLabel: 'NO LIMIT // 99% GRIP'
  },
  {
    id: 'paris-2094',
    countryCode: 'FR',
    country: 'France',
    city: 'Paris Etoile 2094',
    roadName: 'Champs Cyber-Ring',
    coords: '48.8566° N, 2.3522° E',
    drivingSide: 'RHT',
    speedUnit: 'KM/H',
    skyColor: 0x0c081a,
    fogColor: 0x261438,
    roadColor: 0x130f22,
    railColor: 0xffb800,
    accentColor: 0x00f0ff,
    centerLineColor: 0xffffff,
    weather: 'mist',
    landmark: 'spire',
    trafficMix: ['coupe', 'pod', 'cab'],
    speedMultiplier: 1.0,
    gripLabel: 'NIGHT MIST // 91% GRIP'
  }
];

export function getCityById(id: string): CityConfig {
  return WORLD_CITIES.find((c) => c.id === id) ?? WORLD_CITIES[0]!;
}
