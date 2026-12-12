// Video "Căn Duyên Tiền Định" — phong cách Sài Gòn xưa: giấy ngà, viền đỏ, triện đỏ, chỉ đỏ
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadDancing} from '@remotion/google-fonts/DancingScript';
import {Book3D, CartIcon, fadeInOut} from '../Art';
import {sans} from '../fonts';
import {makeTiming} from '../makeTiming';
import timeline from '../../public/cdtd/vo/timeline.json';

const playfair = loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin', 'vietnamese']}).fontFamily;
const playfairItalic = loadPlayfair('italic', {weights: ['400', '700'], subsets: ['latin', 'vietnamese']}).fontFamily;
const hand = loadDancing('normal', {weights: ['600', '700'], subsets: ['latin', 'vietnamese']}).fontFamily;
const han = '"Songti TC", "STSong", "Songti SC", "SimSun", "MingLiU", "Microsoft JhengHei", serif'; // font chữ Hán có sẵn trên macOS / Windows

export const T = makeTiming(timeline, {lead: 0.9, gapLine: 0.25, gapScene: 0.6, tail: 2.0});
const {lines, sceneById, f, lineAt, scenes, TOTAL} = T;

const PAPER = '#f3e4c2';
const RED = '#c62f36';
const RED_DEEP = '#9e1f26';
const INK = '#2a1d14';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------------- Nền giấy cũ ----------------
const Flower: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke="#c9a46a" strokeWidth={2}>
    {[0, 45, 90, 135].map((a) => (
      <ellipse key={a} rx={6} ry={22} transform={`rotate(${a})`} />
    ))}
  </g>
);
const PaperBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const flick = 1 + 0.015 * Math.sin(frame * 0.9) + 0.01 * Math.sin(frame * 2.3);
  return (
    <AbsoluteFill style={{background: PAPER, filter: `brightness(${flick})`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.35}}>
        {Array.from({length: 7}).map((_, r) =>
          Array.from({length: 5}).map((__, c) => <Flower key={`${r}-${c}`} x={110 + c * 215 + (r % 2 ? 107 : 0)} y={150 + r * 280} s={1.4} />),
        )}
      </svg>
      <svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.45}}>
        <filter id="paper">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={2} seed={3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper)" />
      </svg>
      {/* hạt bụi phim */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={random(`gx${i}-${frame}`) * 1080} cy={random(`gy${i}-${frame}`) * 1920} r={1 + random(`gr${i}-${frame}`) * 2} fill={INK} opacity={0.25} />
        ))}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(120,70,20,0.45) 100%)'}} />
      {/* viền đỏ đôi như bìa sách */}
      <div style={{position: 'absolute', inset: 34, border: `8px solid ${RED}`}} />
      <div style={{position: 'absolute', inset: 54, border: `3px solid ${RED}`}} />
    </AbsoluteFill>
  );
};

// ---------------- Triện con giáp ----------------
const Seal: React.FC<{hanChar: string; name: string; size: number; glow?: number; dim?: number}> = ({hanChar, name, size, glow = 0, dim = 0}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - dim * 0.6}}>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle at 40% 35%, ${RED}, ${RED_DEEP})`,
        border: `${size * 0.04}px solid ${PAPER}`,
        outline: `${size * 0.03}px solid ${RED}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 0 ${40 * glow}px rgba(198,47,54,${0.8 * glow}), 0 6px 14px rgba(60,20,10,0.35)`,
        transform: `scale(${1 + 0.12 * glow})`,
      }}
    >
      <span style={{fontFamily: han, fontWeight: 700, fontSize: size * 0.55, color: PAPER, lineHeight: 1}}>{hanChar}</span>
    </div>
    <div style={{fontFamily: playfair, fontWeight: 900, fontSize: size * 0.24, color: RED_DEEP, marginTop: size * 0.08, letterSpacing: 2}}>{name}</div>
  </div>
);

// ---------------- Cảnh 1–3: SO TUỔI → chỉ đỏ → tên sách ----------------
const Opening: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame: frame - 4, fps: 30, config: {damping: 14, stiffness: 90}});
  const stampAt = f(sceneById(2).lines[0].start) - 2;
  const stamp = spring({frame: frame - stampAt, fps: 30, config: {damping: 9, stiffness: 220}});
  const s3 = f(sceneById(3).start);
  const threadAt = f(sceneById(3).lines[0].start);
  const thread = interpolate(frame, [threadAt, threadAt + 40], [0, 1], clamp);
  const stampFade = interpolate(frame, [s3, s3 + 10], [1, 0], clamp);
  const lift = spring({frame: frame - s3, fps: 30, config: {damping: 200}});
  const titleAt = f(sceneById(3).lines[1].start);
  const shake = frame >= stampAt + 3 && frame < stampAt + 10 ? Math.sin(frame * 9) * 8 : 0;
  const sealY = 760 - lift * 330;
  const qOpacity = interpolate(frame, [stampAt, stampAt + 4], [1, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 1, 10), transform: `translate(${shake}px, ${shake * 0.5}px)`}}>
      <div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center', fontFamily: playfair, fontWeight: 700, fontSize: 40, letterSpacing: 12, color: RED_DEEP, opacity: enter * (1 - lift)}}>
        CHUYỆN NGÀY XƯA
      </div>
      {/* chỉ đỏ nối hai tuổi */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path
          d={`M250,${sealY + 110} C420,${sealY + 260} 470,${sealY - 40} 540,${sealY + 110} C610,${sealY + 260} 660,${sealY - 40} 830,${sealY + 110}`}
          fill="none"
          stroke={RED}
          strokeWidth={9}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - thread}
        />
        {thread > 0.95 && <circle cx={540} cy={sealY + 110} r={18} fill={RED} />}
      </svg>
      <div style={{position: 'absolute', left: 130, top: sealY, transform: `translateX(${(1 - enter) * -500}px)`}}>
        <Seal hanChar="子" name="TÝ" size={240} />
      </div>
      <div style={{position: 'absolute', right: 130, top: sealY, transform: `translateX(${(1 - enter) * 500}px)`}}>
        <Seal hanChar="午" name="NGỌ" size={240} />
      </div>
      <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: playfair, fontWeight: 900, fontSize: 220, color: RED, opacity: enter * qOpacity, lineHeight: 1}}>?</div>
      {/* con dấu SO TUỔI */}
      <div
        style={{
          position: 'absolute',
          top: 1010,
          left: 540,
          transform: `translate(-50%, -50%) rotate(-8deg) scale(${frame < stampAt ? 0 : 2.2 - 1.2 * stamp})`,
          opacity: (frame < stampAt ? 0 : 1) * stampFade,
          padding: '20px 50px',
          border: `10px double ${RED}`,
          borderRadius: 14,
          fontFamily: playfair,
          fontWeight: 900,
          fontSize: 130,
          color: RED,
          letterSpacing: 6,
          whiteSpace: 'nowrap',
          mixBlendMode: 'multiply',
        }}
      >
        SO TUỔI
      </div>
      {/* tên sách */}
      <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center'}}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 10}}>
          {'根緣前定'.split('').map((c, i) => {
            const o = interpolate(frame, [titleAt + i * 6, titleAt + i * 6 + 8], [0, 1], clamp);
            return (
              <span key={i} style={{fontFamily: han, fontWeight: 700, fontSize: 150, color: RED, opacity: o, transform: `scale(${1.3 - 0.3 * o})`, display: 'inline-block'}}>
                {c}
              </span>
            );
          })}
        </div>
        <div
          style={{
            fontFamily: playfair,
            fontWeight: 900,
            fontSize: 70,
            whiteSpace: 'nowrap',
            color: RED,
            marginTop: 10,
            opacity: interpolate(frame, [titleAt + 26, titleAt + 38], [0, 1], clamp),
            letterSpacing: 2,
          }}
        >
          CĂN DUYÊN TIỀN ĐỊNH
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 4: giới thiệu sách ----------------
const BookIntro: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const drop = spring({frame, fps: 30, config: {damping: 13, stiffness: 80}});
  const badgeAt = lineAt(4, 2);
  const badge = spring({frame: frame - badgeAt, fps: 30, config: {damping: 9, stiffness: 220}});
  const zoom = interpolate(frame, [0, dur], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <div style={{position: 'absolute', left: 540, top: 170, transform: `translateX(-50%) translateY(${(1 - drop) * -900}px) rotate(${(1 - drop) * -10 - 2}deg) scale(${zoom})`, transformOrigin: '50% 0%'}}>
        <Img src={staticFile('cdtd/img/cover-front.png')} style={{width: 620, boxShadow: '0 30px 50px rgba(70,35,10,0.45)'}} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 95,
          top: 900,
          width: 230,
          height: 230,
          borderRadius: '50%',
          border: `8px double ${RED}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: playfair,
          fontWeight: 900,
          color: RED,
          background: 'rgba(243,228,194,0.92)',
          transform: `rotate(12deg) scale(${frame < badgeAt ? 0 : 2 - badge})`,
          opacity: frame < badgeAt ? 0 : 1,
          lineHeight: 1.05,
          textAlign: 'center',
        }}
      >
        <span style={{fontSize: 34}}>HƠN</span>
        <span style={{fontSize: 64}}>NỬA</span>
        <span style={{fontSize: 34}}>THẾ KỶ</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 5: bốn câu hỏi ----------------
const QUESTIONS = [
  {num: '一', text: 'Giàu hay nghèo?'},
  {num: '二', text: 'Hào con, hào của?'},
  {num: '三', text: 'Xung khắc hay hoà hợp?'},
  {num: '四', text: 'Có đặng hạnh phúc?'},
];
const Questions: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const head = spring({frame, fps: 30, config: {damping: 200}});
  const active = QUESTIONS.reduce((acc, _, i) => (frame >= lineAt(5, i) - 3 ? i : acc), -1);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', opacity: head}}>
        <div style={{fontFamily: playfairItalic, fontSize: 52, color: INK}}>Ở với nhau…</div>
        <div style={{width: 300, height: 3, background: RED, margin: '18px auto 0'}} />
      </div>
      {QUESTIONS.map((q, i) => {
        const at = lineAt(5, i) - 4;
        const flip = spring({frame: frame - at, fps: 30, config: {damping: 14, stiffness: 120}});
        const isActive = i === active;
        return (
          <div
            key={q.num}
            style={{
              position: 'absolute',
              left: 110,
              width: 860,
              top: 390 + i * 270,
              height: 220,
              perspective: 1200,
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 36,
                padding: '0 44px',
                background: isActive ? '#fbf1da' : '#efdcb4',
                border: `4px solid ${isActive ? RED : 'rgba(158,31,38,0.45)'}`,
                boxShadow: isActive ? '0 16px 30px rgba(120,50,20,0.35)' : '0 6px 12px rgba(120,50,20,0.15)',
                transform: `rotateX(${(1 - flip) * 90}deg) scale(${isActive ? 1.03 : 0.98})`,
                transformOrigin: '50% 0%',
                opacity: frame < at ? 0 : isActive ? 1 : 0.7,
              }}
            >
              <div style={{width: 130, height: 130, flexShrink: 0, borderRadius: 12, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <span style={{fontFamily: han, fontWeight: 700, fontSize: 84, color: PAPER}}>{q.num}</span>
              </div>
              <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 58, color: isActive ? RED : INK, lineHeight: 1.1}}>{q.text}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 6: vòng 12 con giáp ----------------
const ZODIAC: [string, string][] = [
  ['子', 'TÝ'], ['丑', 'SỬU'], ['寅', 'DẦN'], ['卯', 'MÃO'], ['辰', 'THÌN'], ['巳', 'TỴ'],
  ['午', 'NGỌ'], ['未', 'MÙI'], ['申', 'THÂN'], ['酉', 'DẬU'], ['戌', 'TUẤT'], ['亥', 'HỢI'],
];
const PAIR = [4, 9]; // Thìn – Dậu: một cặp "lục hợp"
const Wheel: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const linkAt = lineAt(6, 1);
  const link = interpolate(frame, [linkAt, linkAt + 30], [0, 1], clamp);
  const rot = interpolate(frame, [0, dur], [-12, 6]);
  const R = 370;
  const cx = 540;
  const cy = 760;
  const pos = (i: number) => {
    const a = ((i * 30 + rot - 90) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const [ax, ay] = pos(PAIR[0]);
  const [bx, by] = pos(PAIR[1]);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={RED} strokeOpacity={0.35} strokeWidth={3} strokeDasharray="10 14" />
        <circle cx={cx} cy={cy} r={120} fill="none" stroke={RED} strokeOpacity={0.5} strokeWidth={4} />
        <path
          d={`M${ax},${ay} Q${cx},${cy + 330} ${bx},${by}`}
          fill="none"
          stroke={RED}
          strokeWidth={9}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - link}
        />
      </svg>
      <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * link})`, opacity: link, fontFamily: han, fontWeight: 700, fontSize: 120, color: RED}}>
        合
      </div>
      {ZODIAC.map(([h, n], i) => {
        const [x, y] = pos(i);
        const appear = spring({frame: frame - i * 2, fps: 30, config: {damping: 14}});
        const chosen = PAIR.includes(i);
        return (
          <div key={h} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -38%) scale(${appear})`}}>
            <Seal hanChar={h} name={n} size={108} glow={chosen ? link : 0} dim={!chosen ? link : 0} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 7: sách 3D ----------------
const BOOK = {front: 'cdtd/img/cover-front.png', spine: 'cdtd/img/cover-spine.png', ratio: 957 / 638, thickness: 0.15, backColor: '#e8a75a'};
const BookSpin: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 18, stiffness: 70}});
  const rot = interpolate(enter, [0, 1], [70, 22]) + Math.sin(frame / 22) * 4;
  const chips = spring({frame: frame - 14, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 170, perspective: 2200}}>
        <div style={{transform: `translateY(${(1 - enter) * -200}px)`}}>
          <Book3D width={540} rotateY={rot} sweep={interpolate(frame, [8, 50], [-0.4, 1.4], clamp)} {...BOOK} />
        </div>
        <div style={{width: 520, height: 40, marginTop: 14, borderRadius: '50%', background: 'rgba(90,45,15,0.45)', filter: 'blur(14px)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', top: 1085, opacity: chips, transform: `translateY(${(1 - chips) * 40}px)`}}>
        <div style={{display: 'flex', gap: 16}}>
          {['444 TRANG', 'KHỔ 16×24', 'NXB TRI THỨC'].map((t) => (
            <div key={t} style={{padding: '12px 24px', border: `3px solid ${RED}`, fontFamily: sans, fontWeight: 800, fontSize: 34, color: RED, background: 'rgba(251,241,218,0.9)'}}>
              {t}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 8: lời nhắn viết tay ----------------
const Handwriting: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const pic = spring({frame, fps: 30, config: {damping: 200}});
  const l1 = interpolate(frame, [4, 40], [0, 100], clamp);
  const at2 = lineAt(8, 1);
  const l2 = interpolate(frame, [at2, at2 + 60], [0, 100], clamp);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 170,
          transform: `translateX(-50%) rotate(-2deg) scale(${0.9 + 0.1 * pic})`,
          opacity: pic,
          padding: 18,
          background: '#fbf3df',
          boxShadow: '0 14px 30px rgba(90,45,15,0.35)',
        }}
      >
        <Img src={staticFile('cdtd/img/couple.png')} style={{width: 440, display: 'block', filter: 'sepia(0.35)'}} />
      </div>
      <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: hand, fontWeight: 700, color: INK}}>
        <div style={{fontSize: 84, clipPath: `inset(0 ${100 - l1}% 0 0)`}}>Tin hay không là tuỳ bạn…</div>
        <div style={{fontSize: 70, color: RED, marginTop: 24, lineHeight: 1.25, clipPath: `inset(0 ${100 - l2}% 0 0)`, padding: '0 90px'}}>
          nhưng đọc rồi, bạn sẽ hiểu
          <br />
          vì sao ông bà ta tin.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 9: kêu gọi mua ----------------
const Cta: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 200}});
  const btn = spring({frame: frame - 8, fps: 30, config: {damping: 10, stiffness: 120}});
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  const qAt = lineAt(9, 1);
  const q = spring({frame: frame - qAt, fps: 30, config: {damping: 200}});
  const bounce = Math.abs(Math.sin(frame / 6)) * 34;
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 1)}}>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 150, perspective: 2200, opacity: enter}}>
        <Book3D width={350} rotateY={22 + Math.sin(frame / 20) * 5} sweep={interpolate(frame, [0, 40], [-0.4, 1.4], clamp)} {...BOOK} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 745, width: '100%', textAlign: 'center', opacity: q, transform: `translateY(${(1 - q) * 30}px)`, fontFamily: playfairItalic, fontWeight: 700, fontSize: 70, color: RED, lineHeight: 1.2}}>
        Hai bạn có phải
        <br />
        duyên tiền định?
      </div>
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 1060,
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '26px 46px',
          borderRadius: 80,
          background: `linear-gradient(180deg, #e04a50, ${RED} 50%, ${RED_DEEP})`,
          border: `4px solid ${PAPER}`,
          outline: `3px solid ${RED}`,
          boxShadow: `0 0 ${40 * pulse}px rgba(198,47,54,0.5)`,
          transform: `scale(${btn * pulse})`,
          transformOrigin: '0% 50%',
        }}
      >
        <div style={{width: 76, height: 76}}>
          <CartIcon color={PAPER} />
        </div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 64, color: PAPER}}>MUA NGAY</div>
      </div>
      <div style={{position: 'absolute', left: 150, top: 1220, fontFamily: sans, fontWeight: 800, fontSize: 42, color: INK, opacity: btn, lineHeight: 1.35}}>
        ở giỏ hàng góc trái
        <br />
        để được giá tốt
      </div>
      <svg width={200} height={260} style={{position: 'absolute', left: 20, top: 1345 + bounce, opacity: btn}} viewBox="0 0 200 260">
        <path d="M120,10 C120,120 90,170 40,220" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <path d="M30,160 L36,232 L104,214" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- Phụ đề ----------------
const NO_SUB_SCENES = [2, 5, 8, 9]; // các cảnh đã có chữ lớn trùng lời đọc
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cur = lines.find((l) => !NO_SUB_SCENES.includes(l.scene) && t >= l.start - 0.05 && t < l.start + l.duration + 0.12);
  if (!cur) return null;
  const pop = spring({frame: frame - f(cur.start), fps: 30, config: {damping: 15, stiffness: 160}});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 1250}}>
      <div
        style={{
          maxWidth: 940,
          padding: '16px 34px',
          borderRadius: 14,
          background: 'rgba(42,29,20,0.86)',
          border: `2px solid ${RED}`,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.3,
          color: '#fbf1da',
          textAlign: 'center',
          textWrap: 'balance',
          opacity: pop,
          transform: `translateY(${(1 - pop) * 14}px) scale(${0.94 + 0.06 * pop})`,
        }}
      >
        {cur.sub}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Âm thanh ----------------
const Sfx: React.FC<{at: number; src: string; volume: number}> = ({at, src, volume}) => (
  <Sequence from={Math.max(0, f(at))} layout="none">
    <Audio src={staticFile(`cdtd/sfx/${src}`)} volume={volume} />
  </Sequence>
);
const Sound: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  // Nhạc chia 2 đoạn: chạy từ đầu → ngắt 0,5s trước con dấu "SO TUỔI" → vào lại khi chỉ đỏ nối hai tuổi
  const stampAt = sceneById(2).lines[0].start - 0.05;
  const musicA = f(0.3); // ngay sau tiếng đàn tranh rải
  const cutAt = f(stampAt - 0.5);
  const resumeAt = f(sceneById(3).lines[0].start);
  return (
    <>
      {lines.map((l) => (
        <Sequence key={l.file} from={f(l.start)} layout="none">
          <Audio src={staticFile(`cdtd/${l.file}`)} />
        </Sequence>
      ))}
      <Audio src={staticFile('cdtd/sfx/gliss.wav')} volume={0.75} />
      <Sequence from={musicA} durationInFrames={cutAt - musicA} layout="none">
        <Audio src={staticFile('cdtd/sfx/music.wav')} volume={(fr) => interpolate(fr, [0, 15, cutAt - musicA - 5, cutAt - musicA], [0, 0.4, 0.4, 0], clamp)} />
      </Sequence>
      <Sequence from={resumeAt} layout="none">
        <Audio
          src={staticFile('cdtd/sfx/music.wav')}
          trimBefore={resumeAt - musicA}
          volume={(fr) => interpolate(fr, [0, 12, durationInFrames - resumeAt - 50, durationInFrames - resumeAt], [0, 0.55, 0.55, 0], clamp)}
        />
      </Sequence>
      <Sfx at={stampAt} src="stamp.wav" volume={0.9} />
      <Sfx at={sceneById(4).start} src="page.wav" volume={0.6} />
      <Sfx at={sceneById(4).lines[2].start} src="stamp.wav" volume={0.6} />
      {sceneById(5).lines.map((l) => (
        <Sfx key={l.file} at={l.start - 0.15} src="flip.wav" volume={0.6} />
      ))}
      <Sfx at={sceneById(6).lines[1].start} src="chime.wav" volume={0.5} />
      <Sfx at={sceneById(7).start} src="page.wav" volume={0.45} />
      <Sfx at={sceneById(9).start + 0.25} src="ting.wav" volume={0.5} />
    </>
  );
};

const SCENES: Record<number, React.FC<{dur: number}>> = {4: BookIntro, 5: Questions, 6: Wheel, 7: BookSpin, 8: Handwriting, 9: Cta};

export const CanDuyenVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const openDur = f(sceneById(3).end) + 6;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <PaperBackground />
      <Sequence from={0} durationInFrames={openDur} name="1-3 So tuổi">
        <Opening dur={openDur} />
      </Sequence>
      {scenes
        .filter((sc) => SCENES[sc.id])
        .map((sc) => {
          const Comp = SCENES[sc.id];
          const from = f(sc.start);
          const dur = f(sc.end) - from + (sc.id === 9 ? 0 : 6);
          return (
            <Sequence key={sc.id} from={from} durationInFrames={dur} name={`Cảnh ${sc.id}`}>
              <Comp dur={dur} />
            </Sequence>
          );
        })}
      <Subtitles />
      <Sound />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(frame, [f(TOTAL) - 12, f(TOTAL)], [0, 1], clamp)}} />
    </AbsoluteFill>
  );
};
