// Every person in every Tycho game, drawn with <Portrait>. Keys match each game's Owner ids, so a
// game swaps its old flat Avatar for <Portrait spec={CASTS.pde[who]} />. Colours keep each game's
// existing character colour as the outfit, so nothing a player already learned changes.
import type { CharacterSpec } from './types';

export const CASTS = {
  pde: {
    dana: { name: 'Dana', skin: 'deep', hair: { style: 'bun', color: '#1B1420' }, iris: '#3B2418', outfit: { style: 'jacket', color: '#4338CA', shade: '#3730A3' }, extras: ['earrings'], bg: '#E0E7FF', ring: '#C7D2FE' },
    priya: { name: 'Priya', skin: 'medium', hair: { style: 'bob', color: '#2A1F2D' }, iris: '#2E1B12', outfit: { style: 'blazer', color: '#9D2E6B', shade: '#7E2355', inner: '#F5EBDD' }, extras: ['glasses', 'pen'], bg: '#F9E3EF', ring: '#F3C6DD' },
    theo: { name: 'Theo', skin: 'light', hair: { style: 'beanie', color: '#5B4030', wear: '#475569' }, iris: '#4A6B8A', outfit: { style: 'hoodie', color: '#334155', shade: '#1E293B' }, extras: ['stubble'], bg: '#E2E8F0', ring: '#CBD5E1' },
  },
  adp: {
    ines: { name: 'Ines', skin: 'tan', hair: { style: 'long', color: '#3A2418' }, iris: '#3B2A1A', outfit: { style: 'shirt', color: '#1E3A5F', shade: '#152B47', inner: '#DCE6F1' }, extras: ['lanyard'], bg: '#DCE6F1', ring: '#BCCDE3' },
    gus: { name: 'Gus', skin: 'fair', hair: { style: 'cap', color: '#6B4A2E', wear: '#A2470F' }, iris: '#4B5E3A', outfit: { style: 'vest', color: '#EA7A2C', shade: '#C2410C', inner: '#57534E' }, extras: ['beard'], bg: '#FCE6D8', ring: '#F8CBB0' },
    nell: { name: 'Nell', skin: 'light', hair: { style: 'curls', color: '#A8A29E' }, iris: '#5B6B4A', outfit: { style: 'sweater', color: '#5B4636', shade: '#45352A' }, extras: ['earrings'], bg: '#EFE6DC', ring: '#DECDBA' },
    bea: { name: 'Bea', skin: 'dark', hair: { style: 'afro', color: '#1C1410' }, iris: '#3B2418', outfit: { style: 'blazer', color: '#6E3A93', shade: '#57297A', inner: '#F5EEFA' }, extras: ['earrings'], bg: '#EFE5F7', ring: '#DCC8EE' },
    kofi: { name: 'Kofi', skin: 'deep', hair: { style: 'buzz', color: '#1B1420' }, iris: '#3B2418', outfit: { style: 'tee', color: '#4A5A14', shade: '#39460F' }, extras: ['headset', 'stubble'], bg: '#EDF2DA', ring: '#D5E0B0' },
  },
  pmle: {
    quality: { name: 'Mirae', skin: 'fair', hair: { style: 'ponytail', color: '#1A1A1F' }, iris: '#2B2118', outfit: { style: 'sweater', color: '#5B21B6', shade: '#4C1D95' }, extras: ['earrings'], bg: '#EDE9FE', ring: '#DDD6FE' },
    speed: { name: 'Tobi', skin: 'dark', hair: { style: 'short', color: '#1C1410' }, iris: '#3B2418', outfit: { style: 'hoodie', color: '#9A3412', shade: '#7C2D12' }, bg: '#FFEDD5', ring: '#FED7AA' },
    cost: { name: 'Oskar', skin: 'fair', hair: { style: 'short', color: '#C8A165' }, iris: '#4A6B8A', outfit: { style: 'shirt', color: '#334155', shade: '#1E293B', inner: '#E2E8F0' }, extras: ['squareGlasses', 'beard'], bg: '#E2E8F0', ring: '#CBD5E1' },
    risk: { name: 'Yara', skin: 'tan', hair: { style: 'hijab', color: '#9D2E6B', wear: '#9D2E6B' }, iris: '#2E1B12', outfit: { style: 'blazer', color: '#3F3F46', shade: '#27272A', inner: '#F5EBDD' }, bg: '#F9E3EF', ring: '#F3C6DD' },
  },
} satisfies Record<string, Record<string, CharacterSpec>>;

export type GameId = keyof typeof CASTS;
