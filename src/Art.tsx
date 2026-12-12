// Đồ hoạ tự vẽ: nền đá, bụi, mặt tiền nhà thờ, icon nhân vật, sách 3D
import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';

export const GOLD = '#e8c27a';
export const GOLD_DEEP = '#b8862f';
export const PARCHMENT = '#f3e3c3';

/** Độ sáng ánh nến lập loè (0.85–1.05) */
export const flicker = (frame: number, seed = 0) =>
  0.93 + 0.06 * Math.sin(frame * 0.37 + seed) + 0.04 * Math.sin(frame * 1.31 + seed * 2) + 0.02 * Math.sin(frame * 2.7);

export const StoneBackground: React.FC<{warmth?: number}> = ({warmth = 1}) => {
  const frame = useCurrentFrame();
  const fl = flicker(frame);
  return (
    <AbsoluteFill style={{background: '#070504'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 55% at 50% 42%, rgba(92,62,36,${0.75 * fl * warmth}) 0%, rgba(40,27,18,0.85) 45%, rgba(8,6,5,1) 100%)`,
        }}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'overlay', opacity: 0.55}}>
        <filter id="stone">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves={5} seed={7} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#stone)" />
      </svg>
      {/* mạch vữa giữa các khối đá */}
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.18}}>
        {Array.from({length: 16}).map((_, r) => (
          <g key={r}>
            <line x1={0} x2={1080} y1={r * 128} y2={r * 128} stroke="#000" strokeWidth={4} />
            {Array.from({length: 5}).map((__, c) => {
              const x = c * 260 + (r % 2 ? 130 : 0);
              return <line key={c} x1={x} x2={x} y1={r * 128} y2={r * 128 + 128} stroke="#000" strokeWidth={4} />;
            })}
          </g>
        ))}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, transparent 40%, rgba(0,0,0,0.85) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Dust: React.FC<{count?: number; color?: string; rise?: number; seed?: string}> = ({
  count = 45,
  color = '255,225,170',
  rise = 0.6,
  seed = 'dust',
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: count}).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * 1080;
        const y0 = random(`${seed}y${i}`) * 1920;
        const speed = (0.3 + random(`${seed}s${i}`)) * rise;
        const size = 2 + random(`${seed}z${i}`) * 5;
        const y = ((y0 - frame * speed * 3) % 1920 + 1920) % 1920;
        const x = x0 + Math.sin(frame / 40 + i) * 18;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame / 12 + i * 1.7));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: `rgba(${color},${tw})`,
              boxShadow: `0 0 ${size * 3}px rgba(${color},${tw * 0.8})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Mặt tiền Nhà thờ Đức Bà vẽ bằng SVG (viewBox 900×1100) */
export const Cathedral: React.FC<{width: number; roseGlow?: number; rim?: string}> = ({width, roseGlow = 1, rim = GOLD}) => {
  const frame = useCurrentFrame();
  const dark = '#0b0806';
  const lancet = (x: number, y: number, w: number, h: number) =>
    `M${x},${y + h} L${x},${y + w * 0.6} Q${x},${y} ${x + w / 2},${y - w * 0.15} Q${x + w},${y} ${x + w},${y + w * 0.6} L${x + w},${y + h} Z`;
  const petals = 16;
  const palette = ['#8c1b1b', '#1d3f8a', '#c9902a', '#5a1f6e'];
  return (
    <svg width={width} height={(width * 1100) / 900} viewBox="0 0 900 1100">
      <defs>
        <radialGradient id="roseLight">
          <stop offset="0%" stopColor="#ffd98a" stopOpacity={0.9 * roseGlow} />
          <stop offset="100%" stopColor="#ffb347" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={450} cy={520} r={300} fill="url(#roseLight)" opacity={0.55 * flicker(frame, 3)} />
      {/* khối chính */}
      <path d="M60,1100 L60,100 L330,100 L330,260 L570,260 L570,100 L840,100 L840,1100 Z" fill={dark} stroke={rim} strokeOpacity={0.55} strokeWidth={3} />
      {/* lan can đỉnh tháp */}
      {[60, 570].map((x0) =>
        Array.from({length: 9}).map((_, i) => <rect key={`${x0}-${i}`} x={x0 + i * 30} y={84} width={16} height={16} fill={dark} stroke={rim} strokeOpacity={0.4} strokeWidth={2} />),
      )}
      {/* cửa sổ tháp */}
      {[95, 210, 605, 720].map((x) => (
        <path key={x} d={lancet(x, 170, 90, 250)} fill="#1d140e" stroke={rim} strokeOpacity={0.5} strokeWidth={2.5} />
      ))}
      {/* băng ngang */}
      {[440, 660, 760].map((y) => (
        <line key={y} x1={60} x2={840} y1={y} y2={y} stroke={rim} strokeOpacity={0.45} strokeWidth={3} />
      ))}
      {/* cửa sổ hoa hồng */}
      <g transform="translate(450,550)">
        {Array.from({length: petals}).map((_, i) => {
          const a0 = (i / petals) * Math.PI * 2;
          const a1 = ((i + 1) / petals) * Math.PI * 2;
          const r = 120;
          const glow = 0.55 + 0.45 * flicker(frame, i) * roseGlow;
          return (
            <path
              key={i}
              d={`M0,0 L${r * Math.cos(a0)},${r * Math.sin(a0)} A${r},${r} 0 0 1 ${r * Math.cos(a1)},${r * Math.sin(a1)} Z`}
              fill={palette[i % palette.length]}
              opacity={glow}
            />
          );
        })}
        {Array.from({length: petals}).map((_, i) => {
          const a = (i / petals) * Math.PI * 2;
          return <line key={i} x1={0} y1={0} x2={120 * Math.cos(a)} y2={120 * Math.sin(a)} stroke={dark} strokeWidth={6} />;
        })}
        <circle r={120} fill="none" stroke={rim} strokeWidth={6} strokeOpacity={0.8} />
        <circle r={70} fill="none" stroke={dark} strokeWidth={8} />
        <circle r={26} fill="#e9b44c" opacity={roseGlow} stroke={dark} strokeWidth={6} />
      </g>
      {/* hàng tượng các vua */}
      {Array.from({length: 26}).map((_, i) => (
        <path key={i} d={lancet(72 + i * 29.5, 690, 20, 60)} fill="#1d140e" stroke={rim} strokeOpacity={0.35} strokeWidth={1.5} />
      ))}
      {/* ba cổng vòm */}
      {[
        [115, 170],
        [350, 200],
        [615, 170],
      ].map(([x, w]) => (
        <g key={x}>
          <path d={lancet(x, 820, w, 280)} fill="#140e0a" stroke={rim} strokeOpacity={0.6} strokeWidth={3} />
          <path d={lancet(x + 22, 850, w - 44, 250)} fill="none" stroke={rim} strokeOpacity={0.3} strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
};

// ---------- Icon nhân vật (nét vàng) ----------
const iconProps = {fill: 'none', stroke: GOLD, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export const BellIcon = () => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <path {...iconProps} d="M50,14 C30,14 27,34 27,52 C27,64 20,70 16,76 L84,76 C80,70 73,64 73,52 C73,34 70,14 50,14 Z" />
    <line {...iconProps} x1={50} y1={6} x2={50} y2={14} />
    <circle {...iconProps} cx={50} cy={84} r={6} />
  </svg>
);
export const CrossIcon = () => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <path {...iconProps} d="M50,8 L50,92 M26,32 L74,32" />
    <circle {...iconProps} cx={50} cy={32} r={9} />
  </svg>
);
export const SwordIcon = () => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <path {...iconProps} d="M50,6 L57,18 L57,66 L43,66 L43,18 Z" />
    <path {...iconProps} d="M28,66 L72,66 M50,66 L50,86" />
    <circle {...iconProps} cx={50} cy={91} r={5} />
  </svg>
);
export const RoseIcon = () => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <path {...iconProps} d="M50,22 C66,22 72,36 64,46 C58,54 42,54 38,44 C34,34 44,28 52,32 C58,35 56,43 50,42" />
    <path {...iconProps} d="M36,40 C30,58 44,64 50,64 C56,64 70,58 64,40" />
    <path {...iconProps} d="M50,64 L50,94 M50,80 C40,74 32,76 28,70 M50,86 C60,80 68,82 72,76" />
  </svg>
);
export const CartIcon: React.FC<{color?: string}> = ({color = '#1a0f08'}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%">
    <path d="M6,18 L20,18 L32,64 L80,64 L90,30 L26,30" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={38} cy={82} r={8} fill={color} />
    <circle cx={74} cy={82} r={8} fill={color} />
  </svg>
);

/** Sách bìa cứng 3D: dùng ảnh bìa trước + gáy đã cắt từ ảnh sản phẩm */
export const Book3D: React.FC<{
  width: number;
  rotateY: number;
  rotateX?: number;
  sweep?: number;
  front?: string;
  spine?: string;
  ratio?: number; // cao / rộng
  thickness?: number; // dày / rộng
  backColor?: string;
}> = ({width, rotateY, rotateX = 4, sweep = -1, front = 'img/cover-front.png', spine = 'img/cover-spine.png', ratio = 598 / 402, thickness = 3.6 / 15, backColor = '#4a1d14'}) => {
  const W = width;
  const H = width * ratio;
  const T = W * thickness;
  const face: React.CSSProperties = {position: 'absolute', backfaceVisibility: 'hidden'};
  return (
    <div style={{width: W, height: H, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`}}>
      {/* bìa trước */}
      <div style={{...face, width: W, height: H, transform: `translateZ(${T / 2}px)`, overflow: 'hidden', borderRadius: '2px 6px 6px 2px'}}>
        <Img src={staticFile(front)} style={{width: '100%', height: '100%'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(105deg, transparent ${sweep * 100 - 25}%, rgba(255,230,180,0.45) ${sweep * 100}%, transparent ${sweep * 100 + 25}%)`,
            mixBlendMode: 'screen',
          }}
        />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.35), transparent 6%)'}} />
      </div>
      {/* bìa sau */}
      <div style={{...face, width: W, height: H, background: backColor, transform: `rotateY(180deg) translateZ(${T / 2}px)`}} />
      {/* gáy */}
      <div style={{...face, width: T, height: H, left: (W - T) / 2, transform: `rotateY(-90deg) translateZ(${W / 2}px)`, overflow: 'hidden'}}>
        <Img src={staticFile(spine)} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.25), rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.35))'}} />
      </div>
      {/* ruột sách (cạnh phải) */}
      <div
        style={{
          ...face,
          width: T,
          height: H - 10,
          top: 5,
          left: (W - T) / 2,
          transform: `rotateY(90deg) translateZ(${W / 2 - 6}px)`,
          background: 'repeating-linear-gradient(90deg, #efe4cc 0px, #efe4cc 3px, #d8cab0 4px)',
        }}
      />
      {/* cạnh trên */}
      <div
        style={{
          ...face,
          width: W - 10,
          height: T,
          left: 5,
          top: (H - T) / 2,
          transform: `rotateX(90deg) translateZ(${H / 2 - 4}px)`,
          background: 'repeating-linear-gradient(0deg, #efe4cc 0px, #efe4cc 3px, #d8cab0 4px)',
        }}
      />
    </div>
  );
};

export const fadeInOut = (frame: number, dur: number, fin = 8, fout = 8) =>
  interpolate(frame, [0, fin, dur - fout, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
