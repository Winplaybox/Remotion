import * as THREE from 'three';
import type { CityConfig } from '../data/worldCities';

export function evaluateRoadCurve(
  z: number,
  worldDistance: number,
  cityId: string
): { x: number; y: number } {
  const phase = (worldDistance - z) * 0.018;
  const ampX =
    cityId === 'munich-2094'
      ? 2.8
      : cityId === 'mumbai-2094'
        ? 4.4
        : cityId === 'tokyo-2094'
          ? 5.2
          : 3.6;
  const distFactor = Math.min(1, Math.max(0, (-z + 6) / 65));
  const x = Math.sin(phase) * ampX * distFactor;
  const y = Math.sin(phase * 0.65) * 0.75 * distFactor;
  return { x, y };
}

interface HoardingSpec {
  badge: string;
  headline: string;
  subline: string;
  bg: string;
  accent: string;
}

function getCityHoardingSpecs(city: CityConfig): HoardingSpec[] {
  const customMap: Record<string, HoardingSpec[]> = {
    'mumbai-2094': [
      { badge: 'IN', headline: 'BANDRA-WORLI SEA LINK', subline: 'WORLI EXIT 1.5 KM • KEEP LEFT', bg: '#0a3d2e', accent: '#fbbf24' },
      { badge: '80', headline: 'TOLL & E-TAG LANES', subline: 'COASTAL EXPRESSWAY • 80 KM/H', bg: '#13315c', accent: '#38bdf8' },
      { badge: 'T2', headline: 'MUMBAI AIRPORT / BKC ↗', subline: 'NARIMAN POINT 6 KM • LHT', bg: '#0a3d2e', accent: '#fbbf24' },
      { badge: 'EV', headline: 'APEX EV CHARGING HUB', subline: 'NEXT SERVICE BAY 2.0 KM', bg: '#1e1b4b', accent: '#00d9ff' }
    ],
    'tokyo-2094': [
      { badge: 'C1', headline: 'SHUTO EXPWY • GINZA', subline: 'SHIBUYA / ROPPONGI 1.8 KM', bg: '#0a3d2e', accent: '#fbbf24' },
      { badge: 'ETC', headline: 'RAINBOW BRIDGE BAYSIDE', subline: 'ODAIBA / HANEDA ↗ 5 KM', bg: '#0f294a', accent: '#38bdf8' },
      { badge: '60', headline: 'TOKYO TOWER JUNCTION', subline: 'EXPRESS LANE • KEEP LEFT', bg: '#0a3d2e', accent: '#fbbf24' },
      { badge: 'GT', headline: 'MIDNIGHT CLUB TUNING', subline: 'SHINKJUKU SECTOR 3.2 KM', bg: '#26143b', accent: '#e2c275' }
    ],
    'dubai-2094': [
      { badge: 'E11', headline: 'SHEIKH ZAYED CORRIDOR', subline: 'DOWNTOWN / BURJ ↗ 2.0 KM', bg: '#0f2e4a', accent: '#fbbf24' },
      { badge: '120', headline: 'DUBAI MARINA / JBR', subline: 'PALM JUMEIRAH 4 KM • RHT', bg: '#0f2e4a', accent: '#38bdf8' },
      { badge: 'DXB', headline: 'TERMINAL 3 EXPRESS ↗', subline: 'ABU DHABI 110 KM', bg: '#0a3d2e', accent: '#fbbf24' },
      { badge: 'VIP', headline: 'MIRAGE HYPER SHOWROOM', subline: 'DIFC GATE 1.2 KM', bg: '#2c1e12', accent: '#e2c275' }
    ]
  };

  const specific = customMap[city.id];
  if (specific) return specific;

  return [
    { badge: city.countryCode, headline: city.roadName.toUpperCase().slice(0, 22), subline: `${city.city.toUpperCase()} • ${city.drivingSide}`, bg: '#0a3d2e', accent: '#fbbf24' },
    { badge: city.speedUnit === 'MPH' ? '65' : '100', headline: 'CITY CENTER EXPRESS ↗', subline: `EXIT 1.8 KM • ${city.speedUnit}`, bg: '#0f2e4a', accent: '#38bdf8' },
    { badge: 'H24', headline: 'METRO TRANSIT HUB', subline: 'AIRPORT LINK 4.5 KM', bg: '#0a3d2e', accent: '#fbbf24' },
    { badge: 'GT', headline: 'HORIZON MOTORSPORT', subline: 'CLEAN DRIVE BONUS ACTIVE', bg: '#1e1b4b', accent: '#00d9ff' }
  ];
}

/**
 * Generates multiple distinct, crisp Canvas2D highway gantry & hoarding textures per city
 * so consecutive hoardings never look identical.
 */
export function createHighwaySignVariants(city: CityConfig): THREE.CanvasTexture[] {
  const specs = getCityHoardingSpecs(city);
  return specs.map((spec) => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 224;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = spec.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    // Shield / Route badge
    ctx.fillStyle = spec.accent;
    ctx.fillRect(28, 36, 108, 60);
    ctx.fillStyle = '#071019';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(spec.badge, 82, 78);

    // Headline & subline
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(spec.headline, 158, 80);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(spec.subline, 32, 168);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}
