import { WORLD_CITIES } from './worldCities';

export interface RankingEntry {
  rank: number;
  handle: string;
  countryCode: string;
  cityId: string;
  level: number;
  mileageKm: number;
  efficiencyPct: number;
  isYou?: boolean;
}

const HANDLES = [
  'KAI_94_TOKYO',
  'NEON_VIKRAM',
  'ZARA_DRIFT',
  'AKIRA_EXPRESS',
  'MIRA_SYNTH',
  'ROHAN_TURBO',
  'YUKI_NITRO',
  'SORA_SHUTO',
  'ARJUN_SEALINK',
  'LIAM_THAMES',
  'CYBER_DEV_09',
  'VAPOR_KINGS',
  'SHIBUYA_GHOST',
  'ARJUN_VELOCITY',
  'NOVA_CHROME',
  'KABIR_MUMBAI',
  'ELENA_PARIS',
  'MINHO_SEOUL',
  'MAX_AUTOBAHN',
  'CHLOE_PCH'
];

// Deterministic Top 100 seasonal rival ladder compliant with YouTube Playables' no-external-network sandbox.
// Automatically merges the active player by live Mileage + Level.
export function buildTop100Board(params: {
  scope: 'global' | 'country' | 'city';
  countryCode: string;
  cityId: string;
  playerHandle: string;
  playerLevel: number;
  playerMileageKm: number;
  playerEfficiencyPct: number;
}): RankingEntry[] {
  const entries: Omit<RankingEntry, 'rank'>[] = [];

  for (let i = 0; i < 99; i++) {
    const city = WORLD_CITIES[i % WORLD_CITIES.length]!;
    const baseHandle = HANDLES[i % HANDLES.length]!;
    const suffix = i >= HANDLES.length ? `_${i + 1}` : '';
    const mileageKm = Math.max(42, Math.round((9200 * Math.pow(0.955, i) + (i % 7) * 14) * 10) / 10);
    const level = Math.max(2, Math.round(45 - i * 0.42));
    const efficiencyPct = Math.round((98.6 - i * 0.14) * 10) / 10;

    entries.push({
      handle: `${baseHandle}${suffix}`,
      countryCode: city.countryCode,
      cityId: city.id,
      level,
      mileageKm,
      efficiencyPct
    });
  }

  // Add the active player into their selected country/city
  entries.push({
    handle: params.playerHandle,
    countryCode: params.countryCode,
    cityId: params.cityId,
    level: params.playerLevel,
    mileageKm: Math.round(params.playerMileageKm * 10) / 10,
    efficiencyPct: Math.round(params.playerEfficiencyPct * 10) / 10,
    isYou: true
  });

  const filtered = entries.filter((item) => {
    if (params.scope === 'country') return item.countryCode === params.countryCode;
    if (params.scope === 'city') return item.cityId === params.cityId;
    return true;
  });

  filtered.sort((a, b) => b.mileageKm - a.mileageKm || b.level - a.level);

  return filtered.slice(0, 100).map((item, idx) => ({
    ...item,
    rank: idx + 1
  }));
}
