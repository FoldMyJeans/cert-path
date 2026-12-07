// One illustrated character, drawn in SVG: soft cartoon shapes, one shadow tone, blinking eyes, a
// slow idle bob, and three moods that cross fade. No images, no downloads, sharp at any size.
//
// variant 'bust' is the full 200x240 card for story and dialogue screens.
// variant 'badge' is the head in a circle, for 24 to 64 pixel avatars inside levels.
import { useId, type ReactElement } from 'react';
import type { CharacterSpec, Extra, Mood, Skin } from './types';
import { MOODS } from './types';

const SKIN: Record<Skin, { base: string; shade: string; line: string; blush: string; mouth: string }> = {
  fair: { base: '#F2CDB4', shade: '#E4B597', line: '#C48B6C', blush: '#E9787A', mouth: '#6B2A2A' },
  light: { base: '#E9B99A', shade: '#DCA787', line: '#B57F62', blush: '#E07A6A', mouth: '#5A2A22' },
  tan: { base: '#D9A27C', shade: '#C88E68', line: '#A06A4C', blush: '#D9604F', mouth: '#5A2A22' },
  medium: { base: '#C98463', shade: '#B57355', line: '#8E5A44', blush: '#D9576B', mouth: '#5A2A22' },
  deep: { base: '#8D5A3B', shade: '#7A4A2E', line: '#5E3822', blush: '#C0504D', mouth: '#4A1F18' },
  dark: { base: '#6B4226', shade: '#58351E', line: '#3F2414', blush: '#B04848', mouth: '#3A1812' },
};

const HEAD = 'M58 100 C58 66 76 50 100 50 C124 50 142 66 142 100 C142 132 124 152 100 152 C76 152 58 132 58 100 Z';
const HEAD_SHADE = 'M100 50 C124 50 142 66 142 100 C142 132 124 152 100 152 C118 140 130 122 130 100 C130 74 118 58 100 50 Z';
const BODY = 'M28 240 C30 196 62 176 100 176 C138 176 170 196 172 240 Z';
const BODY_SHADE = 'M100 176 C138 176 170 196 172 240 L140 240 C140 210 126 190 100 186 Z';

const CSS = `.tyc-eye{transform-box:fill-box;transform-origin:center;animation:tyc-blink 5.2s infinite}
@keyframes tyc-blink{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.08)}}
.tyc-bob{animation:tyc-bob 3.4s ease-in-out infinite}@keyframes tyc-bob{50%{transform:translateY(-2.5px)}}
.tyc-m{transition:opacity .18s}.tyc-still .tyc-eye,.tyc-still .tyc-bob{animation:none}
@media (prefers-reduced-motion:reduce){.tyc-eye,.tyc-bob{animation:none}.tyc-m{transition:none}}`;

const has = (s: CharacterSpec, e: Extra) => s.extras?.includes(e) ?? false;
/** A stable offset per name, so a cast on one screen never blinks in unison. */
const offset = (name: string, span: number) => -([...name].reduce((a, c) => a + c.charCodeAt(0), 0) % (span * 10)) / 10;
const mix = (hex: string, f: (v: number) => number) => {
  const n = parseInt(hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(f(v)))).toString(16).padStart(2, '0')).join('')}`;
};
const lighten = (hex: string, amt: number) => mix(hex, (v) => v + (255 - v) * amt);
const darken = (hex: string, amt: number) => mix(hex, (v) => v * (1 - amt));

function hairBack(s: CharacterSpec): ReactElement | null {
  const c = s.hair.color;
  switch (s.hair.style) {
    case 'bun': return <><circle cx="100" cy="40" r="19" fill={c} /><path d="M90 30 Q98 24 108 28" stroke={lighten(c, 0.18)} strokeWidth="3" fill="none" strokeLinecap="round" /></>;
    case 'bob': return <path d="M50 152 L50 96 C50 62 72 42 100 42 C128 42 150 62 150 96 L150 152 Q140 160 130 152 L70 152 Q60 160 50 152 Z" fill={c} />;
    case 'long': return <path d="M48 190 L48 96 C48 60 72 40 100 40 C128 40 152 60 152 96 L152 190 Z" fill={c} />;
    case 'ponytail': return <path d="M134 66 C164 66 172 112 158 156 C152 134 146 112 128 92 Z" fill={c} />;
    case 'afro': return <ellipse cx="100" cy="80" rx="58" ry="48" fill={c} />;
    case 'curls': return <g fill={c}>{[[62, 88], [70, 66], [86, 52], [100, 47], [114, 52], [130, 66], [138, 88]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="15" />)}</g>;
    case 'hijab': return <path d="M42 214 C36 150 46 62 100 42 C154 62 164 150 158 214 Z" fill={s.hair.wear ?? c} />;
    default: return null;
  }
}

function hairFront(s: CharacterSpec): ReactElement | null {
  const c = s.hair.color;
  const hi = lighten(c, 0.18);
  const shine = (d: string) => <path d={d} stroke={hi} strokeWidth="4" fill="none" strokeLinecap="round" />;
  switch (s.hair.style) {
    case 'bun': return <><path d="M57 98 C55 62 76 46 100 46 C124 46 145 62 143 98 C136 80 120 68 100 68 C80 68 64 80 57 98 Z" fill={c} />{shine('M74 60 Q90 52 108 54')}</>;
    case 'bob': return <><path d="M57 100 C56 64 76 48 100 48 C126 48 144 64 143 100 C136 84 124 74 108 72 C96 82 80 92 57 100 Z" fill={c} />{shine('M76 60 Q92 52 110 56')}</>;
    case 'long': return <><path d="M57 100 C56 62 78 46 100 46 C122 46 144 62 143 100 C136 76 118 62 100 60 C82 62 64 76 57 100 Z" fill={c} />{shine('M78 58 Q90 51 100 50')}</>;
    case 'ponytail': return <><path d="M57 98 C55 62 76 46 100 46 C124 46 145 62 143 98 C140 82 128 66 110 64 C96 74 78 82 57 98 Z" fill={c} />{shine('M76 60 Q90 52 106 53')}</>;
    case 'short': return <><path d="M58 94 C56 60 78 44 102 44 C128 44 146 62 142 94 C138 80 132 72 124 68 C108 74 84 70 72 62 C64 70 60 80 58 94 Z" fill={c} />{shine('M84 52 Q100 47 116 50')}</>;
    case 'buzz': return <path d="M60 92 C60 62 78 50 100 50 C122 50 140 62 140 92 C134 76 118 66 100 66 C82 66 66 76 60 92 Z" fill={c} opacity="0.9" />;
    case 'afro': return <path d="M60 96 C60 72 78 60 100 60 C122 60 140 72 140 96 C132 82 118 74 100 74 C82 74 68 82 60 96 Z" fill={c} />;
    case 'curls': return <path d="M60 92 C62 70 78 60 100 60 C122 60 138 70 140 92 C132 80 118 74 100 74 C82 74 68 80 60 92 Z" fill={c} />;
    case 'beanie': {
      const w = s.hair.wear ?? '#475569';
      return <>
        <path d="M58 80 L58 104 L64 96 L64 80 Z M142 80 L142 104 L136 96 L136 80 Z" fill={c} />
        <path d="M57 82 C57 52 78 34 100 34 C122 34 143 52 143 82 Z" fill={w} />
        <path d="M80 42 L77 70 M100 34 L100 70 M120 42 L123 70" stroke={darken(w, 0.25)} strokeWidth="2" opacity="0.6" />
        <rect x="54" y="70" width="92" height="15" rx="7.5" fill="#1E293B" /><rect x="127" y="73" width="11" height="9" rx="2" fill="#38BDF8" />
      </>;
    }
    case 'cap': {
      const w = s.hair.wear ?? '#A2470F';
      return <>
        <path d="M58 84 L58 104 L64 96 L64 84 Z M142 84 L142 104 L136 96 L136 84 Z" fill={c} />
        <path d="M58 86 C58 56 78 40 100 40 C122 40 142 56 142 86 Z" fill={w} />
        <path d="M57 84 Q100 74 162 88 Q154 97 100 92 Q72 92 57 90 Z" fill={darken(w, 0.2)} />
        <circle cx="100" cy="40" r="3.5" fill={darken(w, 0.2)} /><path d="M100 42 L100 84" stroke={lighten(w, 0.2)} strokeWidth="1.5" opacity="0.6" />
      </>;
    }
    case 'hijab': return <path d="M58 100 C56 60 76 44 100 44 C124 44 144 60 142 100 C136 78 120 66 100 66 C80 66 64 78 58 100 Z" fill={s.hair.wear ?? c} />;
    default: return null;
  }
}

function clothes(s: CharacterSpec): ReactElement {
  const { style, color, shade } = s.outfit;
  const inner = s.outfit.inner ?? '#F8FAFC';
  const base = <><path d={BODY} fill={color} /><path d={BODY_SHADE} fill={shade} /></>;
  switch (style) {
    case 'jacket': return <>{base}<path d="M84 177 C88 194 112 194 116 177 Z" fill={inner} /><path d="M84 177 L72 183 L92 216 Z" fill={shade} /><path d="M116 177 L128 183 L108 216 Z" fill={darken(shade, 0.15)} /></>;
    case 'blazer': return <>{base}<path d="M86 177 L100 204 L114 177 Z" fill={inner} /><path d="M86 177 L72 184 L94 222 Z" fill={shade} /><path d="M114 177 L128 184 L106 222 Z" fill={darken(shade, 0.15)} /></>;
    case 'hoodie': return <>{base}<path d="M62 190 C64 168 82 160 100 170 C118 160 136 168 138 190 C128 180 114 176 100 182 C86 176 72 180 62 190 Z" fill={lighten(color, 0.12)} /><path d="M92 182 L90 212 M108 182 L110 212" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" /></>;
    case 'sweater': return <>{base}<path d="M80 178 C86 194 114 194 120 178" stroke={shade} strokeWidth="7" fill="none" strokeLinecap="round" /></>;
    case 'shirt': return <>{base}<path d="M84 176 L100 192 L90 202 L76 182 Z" fill={inner} /><path d="M116 176 L100 192 L110 202 L124 182 Z" fill={darken(inner, 0.06)} /><path d="M100 194 L100 240" stroke={shade} strokeWidth="1.5" /></>;
    case 'tee': return <>{base}<path d="M84 177 C88 190 112 190 116 177 Z" fill={shade} /></>;
    case 'vest': return <>
      <path d={BODY} fill={inner} /><path d={BODY_SHADE} fill={darken(inner, 0.15)} />
      <path d="M28 240 C30 196 62 176 88 178 L94 240 Z" fill={color} /><path d="M172 240 C170 196 138 176 112 178 L106 240 Z" fill={shade} />
      <path d="M36 212 L91 212 L92 219 L34 219 Z M164 212 L109 212 L108 219 L166 219 Z" fill="#F5F5F4" opacity="0.9" />
    </>;
  }
}

function extrasOver(s: CharacterSpec, k: ReturnType<typeof skinOf>): ReactElement {
  return <>
    {has(s, 'glasses') && <g fill="none" stroke="#2A1F2D" strokeWidth="3.5"><circle cx="82" cy="107" r="15" /><circle cx="118" cy="107" r="15" /><path d="M97 105 Q100 101 103 105" /></g>}
    {has(s, 'squareGlasses') && <g fill="none" stroke="#1F2937" strokeWidth="3.5"><rect x="67" y="96" width="30" height="22" rx="6" /><rect x="103" y="96" width="30" height="22" rx="6" /><path d="M97 104 L103 104" /></g>}
    {(has(s, 'glasses') || has(s, 'squareGlasses')) && <path d="M73 100 L78 95 M109 100 L114 95" stroke="#fff" strokeWidth="2" opacity="0.75" strokeLinecap="round" />}
    {has(s, 'headset') && <>
      <path d="M54 106 C50 50 150 50 146 106" stroke="#1F2937" strokeWidth="5" fill="none" />
      <rect x="47" y="96" width="13" height="23" rx="5" fill="#1F2937" /><rect x="140" y="96" width="13" height="23" rx="5" fill="#1F2937" />
      <path d="M54 118 Q60 138 84 140" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="86" cy="140" r="4" fill="#1F2937" />
    </>}
    <path d="M100 112 Q96 121 102 122" stroke={k.line} strokeWidth="2" fill="none" strokeLinecap="round" />
  </>;
}

const skinOf = (s: CharacterSpec) => SKIN[s.skin];

function face(s: CharacterSpec, mood: Mood): ReactElement {
  const k = skinOf(s);
  const lift = has(s, 'glasses') || has(s, 'squareGlasses') ? -4 : 0;
  const brow = s.hair.style === 'hijab' || s.hair.style === 'beanie' || s.hair.style === 'cap' ? '#3E2B20' : s.hair.color;
  const y = (n: number) => n + lift;
  const brows: Record<Mood, string> = {
    calm: `M70 ${y(90)} Q82 ${y(85)} 94 ${y(89)} M106 ${y(89)} Q118 ${y(85)} 130 ${y(90)}`,
    worried: `M70 ${y(90)} Q82 ${y(89)} 94 ${y(83)} M106 ${y(83)} Q118 ${y(89)} 130 ${y(90)}`,
    pleased: `M70 ${y(88)} Q82 ${y(80)} 94 ${y(86)} M106 ${y(86)} Q118 ${y(80)} 130 ${y(88)}`,
  };
  const mouth: Record<Mood, ReactElement> = {
    calm: <path d="M90 133 Q100 138 110 133" stroke={k.mouth} strokeWidth="3" fill="none" strokeLinecap="round" />,
    worried: <path d="M91 137 Q100 130 109 137" stroke={k.mouth} strokeWidth="3" fill="none" strokeLinecap="round" />,
    pleased: <><path d="M86 129 Q100 148 114 129 Z" fill={k.mouth} /><path d="M89 130 L111 130 L109 134 Q100 136 91 134 Z" fill="#fff" /></>,
  };
  const eye = (cx: number) => (
    <g className="tyc-eye" style={{ animationDelay: `${offset(s.name, 5)}s` }}>
      <ellipse cx={cx} cy="107" rx="10" ry="11" fill="#fff" /><circle cx={cx + 1} cy="108" r="6.5" fill={s.iris} />
      <circle cx={cx + 1} cy="108" r="3.2" fill="#111" /><circle cx={cx + 3.5} cy="105.5" r="2" fill="#fff" />
    </g>
  );
  return <>
    <ellipse cx="73" cy="125" rx="7" ry="4" fill={k.blush} opacity="0.3" /><ellipse cx="127" cy="125" rx="7" ry="4" fill={k.blush} opacity="0.3" />
    {eye(82)}{eye(118)}
    {extrasOver(s, k)}
    {MOODS.map((m) => (
      <g key={m} className="tyc-m" opacity={m === mood ? 1 : 0} aria-hidden={m !== mood}>
        <path d={brows[m]} stroke={brow} strokeWidth="4.5" fill="none" strokeLinecap="round" />{mouth[m]}
      </g>
    ))}
  </>;
}

export interface PortraitProps {
  spec: CharacterSpec;
  mood?: Mood;
  /** Width in CSS pixels. A bust is 1.2 times as tall as wide; a badge is square. */
  size?: number;
  variant?: 'bust' | 'badge';
  /** false holds the pose: the game's Reduced motion setting. The OS reduced motion setting is always honoured. */
  animate?: boolean;
  /** Accessible name. Leave out when a visible name sits next to the portrait. */
  label?: string;
}

export function Portrait({ spec, mood = 'calm', size = 48, variant = 'badge', animate = true, label }: PortraitProps) {
  const k = skinOf(spec);
  const clip = `tyc${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const bust = variant === 'bust';
  const box = bust ? '0 0 200 240' : '36 30 128 128';
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  const beard = has(spec, 'beard') || has(spec, 'stubble');
  const figure = (
    <g className={bust ? 'tyc-bob' : undefined} style={bust ? { animationDelay: `${offset(spec.name, 3)}s` } : undefined}>
      {hairBack(spec)}
      {spec.hair.style !== 'hijab' && <rect x="88" y="140" width="24" height="40" fill={k.shade} />}
      {clothes(spec)}
      {has(spec, 'pen') && <rect x="134" y="196" width="3.5" height="15" rx="1.5" fill="#E5B83B" />}
      {has(spec, 'lanyard') && <><path d="M88 178 L98 208 M112 178 L102 208" stroke="#111827" strokeWidth="2" /><rect x="91" y="206" width="18" height="22" rx="2.5" fill="#fff" stroke="#CBD5E1" /><rect x="95" y="211" width="10" height="3" rx="1" fill={spec.outfit.color} /></>}
      {spec.hair.style === 'long' && <path d="M58 100 C54 140 56 170 66 196 L80 192 C70 168 68 140 70 104 Z M142 100 C146 140 144 170 134 196 L120 192 C130 168 132 140 130 104 Z" fill={spec.hair.color} />}
      {spec.hair.style !== 'hijab' && <><ellipse cx="59" cy="106" rx="7" ry="11" fill={k.shade} /><ellipse cx="141" cy="106" rx="7" ry="11" fill={k.shade} /></>}
      {has(spec, 'earrings') && spec.hair.style !== 'hijab' && <><circle cx="58" cy="121" r="3.5" fill="#E5B83B" /><circle cx="142" cy="121" r="3.5" fill="#E5B83B" /></>}
      <path d={HEAD} fill={k.base} /><path d={HEAD_SHADE} fill={k.shade} />
      {spec.hair.style === 'hijab' && <path d="M62 132 C74 162 126 162 138 132 C136 176 64 176 62 132 Z" fill={darken(spec.hair.wear ?? spec.hair.color, 0.12)} />}
      {beard && <path d="M62 112 C64 148 84 162 100 162 C116 162 136 148 138 112 C132 128 124 140 112 142 C106 137 94 137 88 142 C76 140 68 128 62 112 Z" fill={spec.hair.color} opacity={has(spec, 'beard') ? 1 : 0.3} />}
      {hairFront(spec)}
      {face(spec, mood)}
    </g>
  );
  return (
    <svg width={size} height={bust ? size * 1.2 : size} viewBox={box} className={animate ? undefined : 'tyc-still'} {...a11y} style={{ flex: 'none', display: 'block' }}>
      <style>{CSS}</style>
      {bust ? <>
        <rect width="200" height="240" rx="12" fill={spec.bg} /><circle cx="100" cy="104" r="80" fill={spec.ring} />{figure}
      </> : <>
        <defs><clipPath id={clip}><circle cx="100" cy="94" r="64" /></clipPath></defs>
        <circle cx="100" cy="94" r="64" fill={spec.ring} />
        <g clipPath={`url(#${clip})`}>{figure}</g>
      </>}
    </svg>
  );
}
