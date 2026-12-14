import * as THREE from 'three';
import type { CityConfig } from '../data/worldCities';

export type TimeOfDay = 'dawn' | 'day' | 'sunset' | 'night';

export interface TimeLightingPreset {
  id: TimeOfDay;
  label: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogHex: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  windowLitRatio: number;
  headlightsOn: boolean;
}

export const TIME_PRESETS: Record<TimeOfDay, TimeLightingPreset> = {
  dawn: {
    id: 'dawn',
    label: 'DAWN',
    skyTop: '#1e3a5f',
    skyMid: '#6b4c7a',
    skyHorizon: '#f4a27e',
    fogHex: 0x8b7088,
    fogDensity: 0.0052,
    hemiSky: 0xffd1b3,
    hemiGround: 0x3b4254,
    hemiIntensity: 1.5,
    sunColor: 0xffb380,
    sunIntensity: 2.3,
    sunPos: [32, 16, -24],
    windowLitRatio: 0.35,
    headlightsOn: true
  },
  day: {
    id: 'day',
    label: 'AFTERNOON',
    skyTop: '#1d6fd6',
    skyMid: '#5aa9f5',
    skyHorizon: '#cfe8ff',
    fogHex: 0x9ec5e8,
    fogDensity: 0.0036,
    hemiSky: 0xdbeafe,
    hemiGround: 0x475569,
    hemiIntensity: 1.85,
    sunColor: 0xfff8eb,
    sunIntensity: 2.8,
    sunPos: [26, 46, 18],
    windowLitRatio: 0.0,
    headlightsOn: false
  },
  sunset: {
    id: 'sunset',
    label: 'EVENING',
    skyTop: '#1e2752',
    skyMid: '#914266',
    skyHorizon: '#f9944d',
    fogHex: 0x7c4855,
    fogDensity: 0.0048,
    hemiSky: 0xfdba74,
    hemiGround: 0x332b3d,
    hemiIntensity: 1.45,
    sunColor: 0xff8c42,
    sunIntensity: 2.5,
    sunPos: [-36, 14, -28],
    windowLitRatio: 0.55,
    headlightsOn: true
  },
  night: {
    id: 'night',
    label: 'MIDNIGHT',
    skyTop: '#070d1f',
    skyMid: '#132242',
    skyHorizon: '#2a3d66',
    fogHex: 0x16223b,
    fogDensity: 0.0068,
    hemiSky: 0x8cb4ff,
    hemiGround: 0x1e2533,
    hemiIntensity: 1.1,
    sunColor: 0xdbeafe,
    sunIntensity: 1.45,
    sunPos: [18, 30, 14],
    windowLitRatio: 0.72,
    headlightsOn: true
  }
};

export function createAsphaltTexture(city: CityConfig, tod: TimeOfDay): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const isDay = tod === 'day' || tod === 'dawn';
  ctx.fillStyle = isDay ? '#363c48' : city.weather === 'rain' ? '#1e2430' : '#262b36';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const base = isDay ? 48 : 28;
    const shade = base + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire wear tracks
  [104, 256, 408].forEach((cx) => {
    const grad = ctx.createLinearGradient(cx - 38, 0, cx + 38, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, isDay ? 'rgba(20,24,30,0.22)' : 'rgba(10,14,22,0.42)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 38, 0, 76, 512);
  });

  // Outer shoulder markings
  ctx.fillStyle = city.drivingSide === 'LHT' ? '#eab308' : '#e2e8f0';
  ctx.fillRect(16, 0, 8, 512);
  ctx.fillStyle = city.drivingSide === 'RHT' ? '#eab308' : '#e2e8f0';
  ctx.fillRect(488, 0, 8, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates realistic building facades that adapt to Time of Day:
 * - Day/Dawn: crisp glass curtain walls reflecting sky + limestone/concrete masonry
 * - Sunset: warm amber sky reflections + early interior lights
 * - Midnight: realistic lit interior office & apartment grids
 */
export function createBuildingFacadeTexture(
  variant: 'glass' | 'concrete' | 'limestone',
  tod: TimeOfDay,
  accentHex: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const preset = TIME_PRESETS[tod];
  const isBright = tod === 'day' || tod === 'dawn';

  const wallColor =
    variant === 'glass'
      ? isBright
        ? '#4c6d91'
        : '#1e2c40'
      : variant === 'limestone'
        ? isBright
          ? '#968b7c'
          : '#38322c'
        : isBright
          ? '#6b7280'
          : '#2b303a';

  ctx.fillStyle = wallColor;
  ctx.fillRect(0, 0, 512, 1024);

  const cols = 8;
  const rows = 24;
  const padX = 12;
  const padY = 10;
  const cellW = 512 / cols;
  const cellH = 1024 / rows;
  const accentCss = `#${accentHex.toString(16).padStart(6, '0')}`;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + padX * 0.5;
      const wy = r * cellH + padY * 0.5;
      const ww = cellW - padX;
      const wh = cellH - padY;

      if (tod === 'day') {
        // Bright sky-reflective architectural glass panes
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, variant === 'glass' ? '#88b9e6' : '#537396');
        grad.addColorStop(1, variant === 'glass' ? '#3d5f85' : '#2c4159');
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);
      } else {
        const lit = Math.random() < preset.windowLitRatio;
        if (lit) {
          const roll = Math.random();
          ctx.fillStyle = roll > 0.94 ? accentCss : roll > 0.45 ? '#ffe1a8' : '#b4ddf7';
        } else {
          ctx.fillStyle = tod === 'sunset' ? '#4a4359' : '#131b2b';
        }
        ctx.fillRect(wx, wy, ww, wh);
      }

      // Crisp window mullion frame
      ctx.strokeStyle = isBright ? 'rgba(30,41,59,0.45)' : 'rgba(8,12,20,0.6)';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, ww, wh);
    }

    // Structural floor slab ledge
    ctx.fillStyle = isBright ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, r * cellH, 512, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyDomeTexture(tod: TimeOfDay): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const preset = TIME_PRESETS[tod];

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, preset.skyTop);
  grad.addColorStop(0.55, preset.skyMid);
  grad.addColorStop(1.0, preset.skyHorizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft realistic cloud bands (brighter during day/dawn/sunset)
  const cloudAlpha = tod === 'day' ? 0.22 : tod === 'night' ? 0.05 : 0.14;
  for (let i = 0; i < 22; i++) {
    const cx = Math.random() * 512;
    const cy = 190 + Math.random() * 190;
    const r = 45 + Math.random() * 95;
    const puff = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    puff.addColorStop(0, `rgba(255,255,255,${cloudAlpha})`);
    puff.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = puff;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
