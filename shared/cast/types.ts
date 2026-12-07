// The look of one character. Every Tycho game describes its people with this and draws them with
// <Portrait>, so all casts share one illustrated style.

export type Mood = 'calm' | 'worried' | 'pleased';
export const MOODS: Mood[] = ['calm', 'worried', 'pleased'];

export type Skin = 'fair' | 'light' | 'tan' | 'medium' | 'deep' | 'dark';
export type HairStyle = 'bun' | 'bob' | 'long' | 'ponytail' | 'short' | 'buzz' | 'afro' | 'curls' | 'beanie' | 'cap' | 'hijab';
export type Outfit = 'jacket' | 'blazer' | 'hoodie' | 'sweater' | 'shirt' | 'tee' | 'vest';
export type Extra = 'glasses' | 'squareGlasses' | 'earrings' | 'beard' | 'stubble' | 'headset' | 'pen' | 'lanyard';

export interface CharacterSpec {
  name: string;
  skin: Skin;
  hair: { style: HairStyle; color: string; /** hat, hijab or headwear colour where the style has one */ wear?: string };
  iris: string;
  outfit: { style: Outfit; color: string; shade: string; inner?: string };
  extras?: Extra[];
  /** Card background and the soft circle behind the head. */
  bg: string;
  ring: string;
}
