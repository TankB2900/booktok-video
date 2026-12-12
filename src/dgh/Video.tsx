// Video "Đồi Gió Hú" — Gothic lãng mạn: 5 đoạn AI (Google Flow / Veo) + đồ hoạ teal & kem
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {Book3D, CartIcon, fadeInOut} from '../Art';
import {sans} from '../fonts';
import {makeTiming} from '../makeTiming';
import timeline from '../../public/dgh/vo/timeline.json';

const playfair = loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin', 'vietnamese']}).fontFamily;
const playfairItalic = loadPlayfair('italic', {weights: ['400', '700'], subsets: ['latin', 'vietnamese']}).fontFamily;

export const T = makeTiming(timeline, {lead: 0.7, gapLine: 0.25, gapScene: 0.6, tail: 2.0});
const {lines, sceneById, f, lineAt, scenes, TOTAL} = T;

const TEAL = '#163c47';
const TEAL_DEEP = '#0c2730';
const CREAM = '#f1e6cc';
const GOLD = '#e3bf6a';
const EMBER = '#ff8a3d';
const BLOOD = '#c2413a';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CLIP_LEN = 8; // giây — mọi đoạn Veo 3.1 Lite dài 8 giây

// ---------------- Đoạn AI (tự chậm lại nếu cảnh dài hơn 8 giây) ----------------
// KHÔNG zoom/crop đoạn AI: watermark "Veo" ở góc phải dưới phải luôn hiện đủ
const Clip: React.FC<{src: string; dur: number; from?: number; zoom?: number}> = ({src, dur, from = 0, zoom = 0}) => {
  const frame = useCurrentFrame();
  const avail = CLIP_LEN - from;
  const rate = Math.min(1, Math.max(0.7, avail / (dur / 30)));
  const z = 1 + zoom * (frame / dur);
  return (
    <AbsoluteFill style={{transform: `scale(${z})`}}>
      <OffthreadVideo src={staticFile(`dgh/clips/${src}.mp4`)} muted playbackRate={rate} trimBefore={Math.round(from * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};
/** dải tối ở trên để chữ dễ đọc */
const TopShade: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(5,18,24,${strength}) 0%, rgba(5,18,24,${strength * 0.5}) 22%, transparent 38%)`}} />
);

// ---------------- Cảnh 1: "hãy đốt cuốn sách này" ----------------
const Embers: React.FC<{amount: number}> = ({amount}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {Array.from({length: 80}).map((_, i) => {
        const speed = 3 + random(`s${i}`) * 5;
        const y = 1920 - ((frame * speed + random(`y${i}`) * 1920) % 1920);
        const x = random(`x${i}`) * 1080 + Math.sin((frame + i * 13) / 14) * 18;
        const life = y / 1920;
        return <circle key={i} cx={x} cy={y} r={3 + random(`r${i}`) * 6} fill={i % 3 ? EMBER : GOLD} opacity={amount * life * (0.5 + 0.5 * random(`o${i}-${Math.floor(frame / 3)}`))} />;
      })}
    </svg>
  );
};
const BurnOpening: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const card = spring({frame: frame - 4, fps: 30, config: {damping: 16, stiffness: 110}});
  const burnAt = lineAt(1, 1) - 12;
  const burn = interpolate(frame, [burnAt, burnAt + 24], [0, 1], clamp);
  const flick = 0.85 + 0.15 * Math.sin(frame * 1.7) * Math.sin(frame * 0.63);
  const word = spring({frame: frame - lineAt(1, 1), fps: 30, config: {damping: 9, stiffness: 200}});
  const out = interpolate(frame, [dur - 9, dur], [1, 0], clamp); // lửa & mẩu báo tắt dần → nối liền vào đoạn D
  return (
    <AbsoluteFill>
      <Img src={staticFile('dgh/img/d-first.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill style={{opacity: out}}>
      {/* lửa liếm từ dưới lên và mép cháy xém */}
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${220 * burn}px ${70 * burn}px rgba(25,8,0,${0.95 * burn})`}} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 140% ${30 + 45 * burn}% at 50% 108%, rgba(255,200,90,${burn * flick}) 0%, rgba(255,110,30,${0.95 * burn * flick}) 30%, rgba(170,40,10,${0.75 * burn}) 60%, transparent 85%)`,
          mixBlendMode: 'screen',
        }}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'screen', opacity: burn}}>
        <defs>
          <filter id="flame" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={3} seed={Math.floor(frame / 2)} />
            <feDisplacementMap in="SourceGraphic" scale={90} />
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fff2b0" />
            <stop offset="0.35" stopColor="#ff9a2e" />
            <stop offset="1" stopColor="#c42a0a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect x={-60} y={1920 - 520 * burn * flick} width={1200} height={600} fill="url(#fl)" filter="url(#flame)" />
        <rect x={-80} y={0} width={140} height={1920} fill="url(#fl)" filter="url(#flame)" opacity={0.5 * burn} />
        <rect x={1020} y={0} width={140} height={1920} fill="url(#fl)" filter="url(#flame)" opacity={0.5 * burn} />
      </svg>
      <Embers amount={burn} />
      {/* mẩu báo 1848 */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 190,
          padding: '34px 40px 30px',
          background: '#efe2c4',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
          transform: `rotate(-2deg) translateY(${(1 - card) * -500}px)`,
          textAlign: 'center',
          color: '#2a1d14',
        }}
      >
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 28, letterSpacing: 6, opacity: 0.7}}>TẠP CHÍ PATTERSON'S · 1848</div>
        <div style={{width: '100%', height: 2, background: '#2a1d14', opacity: 0.4, margin: '16px 0 18px'}} />
        <div style={{fontFamily: playfairItalic, fontSize: 54, lineHeight: 1.25}}>
          “Hãy đọc Jane Eyre…
          <br />
          nhưng hãy{' '}
          <span style={{fontFamily: playfair, fontWeight: 900, fontStyle: 'normal', color: BLOOD, display: 'inline-block', transform: `scale(${frame < lineAt(1, 1) ? 1 : 1.35 - 0.35 * word})`}}>ĐỐT</span> Đồi Gió Hú.”
        </div>
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 2: bìa sách sống dậy + tên sách ----------------
const CoverAlive: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const titleAt = lineAt(2, 2) - 4;
  const title = spring({frame: frame - titleAt, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 1, 8)}}>
      <Clip src="D" dur={dur} />
      <TopShade strength={0.85 * title} />
      <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: title, transform: `translateY(${(1 - title) * 30}px)`}}>
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 132, color: GOLD, letterSpacing: 4, whiteSpace: 'nowrap', textShadow: '0 6px 24px rgba(0,0,0,0.7)'}}>ĐỒI GIÓ HÚ</div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 36, color: CREAM, letterSpacing: 14, marginTop: 6}}>EMILY BRONTË · 1847</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 3, 4, 6: đoạn AI toàn màn hình ----------------
const ClipScene: React.FC<{dur: number; src: string; from?: number}> = ({dur, src, from}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 8)}}>
      <Clip src={src} dur={dur} from={from} />
      <TopShade strength={0.6} />
    </AbsoluteFill>
  );
};
const Window: React.FC<{dur: number}> = ({dur}) => <ClipScene dur={dur} src="E" />;
const Lovers: React.FC<{dur: number}> = ({dur}) => <ClipScene dur={dur} src="C" />;
const BoxOffice: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const badge = spring({frame: frame - 6, fps: 30, config: {damping: 11, stiffness: 160}});
  const up = spring({frame: frame - lineAt(6, 1), fps: 30, config: {damping: 12, stiffness: 140}});
  return (
    <AbsoluteFill>
      <ClipScene dur={dur} src="B" />
      <div style={{position: 'absolute', top: 470, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
        <div style={{padding: '16px 34px', background: GOLD, color: TEAL_DEEP, fontFamily: sans, fontWeight: 800, fontSize: 46, borderRadius: 10, transform: `scale(${badge})`, boxShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>
          #1 PHÒNG VÉ BẮC MỸ · 2026
        </div>
        <div style={{padding: '12px 28px', background: 'rgba(12,39,48,0.85)', border: `3px solid ${GOLD}`, color: CREAM, fontFamily: sans, fontWeight: 800, fontSize: 40, borderRadius: 10, opacity: up, transform: `translateY(${(1 - up) * 30}px)`}}>
          DOANH SỐ SÁCH ↑ TĂNG VỌT
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 5: hai cái tên bị tách đôi ----------------
const Split: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 200}});
  const crackAt = lineAt(5, 0) + 4;
  const crack = interpolate(frame, [crackAt, crackAt + 8], [0, 1], clamp);
  const apart = spring({frame: frame - crackAt, fps: 30, config: {damping: 14, stiffness: 60}});
  const revAt = lineAt(5, 1);
  const rev = spring({frame: frame - revAt, fps: 30, config: {damping: 10, stiffness: 160}});
  const shake = frame >= crackAt && frame < crackAt + 8 ? Math.sin(frame * 11) * 10 : 0;
  const cold = interpolate(frame, [crackAt, crackAt + 30], [0, 1], clamp);
  const name: React.CSSProperties = {fontFamily: playfair, fontWeight: 900, fontSize: 104, color: CREAM, letterSpacing: 6, whiteSpace: 'nowrap', textShadow: '0 6px 20px rgba(0,0,0,0.6)'};
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 8), transform: `translateX(${shake}px)`}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${TEAL} 0%, ${TEAL_DEEP} 70%, #050f13 100%)`}} />
      <AbsoluteFill style={{background: `rgba(40,70,110,${0.35 * cold})`, mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', opacity: enter}}>
        <div style={{...name, transform: `translate(${-apart * 90}px, ${apart * -30}px) rotate(${-apart * 4}deg)`}}>CATHERINE</div>
        <div style={{fontFamily: playfairItalic, fontSize: 80, color: GOLD, margin: '10px 0', opacity: 1 - crack}}>&amp;</div>
        <div style={{...name, transform: `translate(${apart * 90}px, ${apart * 30}px) rotate(${apart * 4}deg)`}}>HEATHCLIFF</div>
      </div>
      {/* vết nứt */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path
          d="M560,330 L520,470 L590,560 L505,660 L575,760 L515,860 L560,980"
          fill="none"
          stroke={CREAM}
          strokeWidth={6}
          strokeLinejoin="bevel"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - crack}
          style={{filter: 'drop-shadow(0 0 10px rgba(241,230,204,0.8))'}}
        />
      </svg>
      <div style={{position: 'absolute', top: 1030, width: '100%', textAlign: 'center', opacity: frame < revAt ? 0 : 1, transform: `scale(${frame < revAt ? 0 : 1.6 - 0.6 * rev})`}}>
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 96, color: BLOOD, letterSpacing: 8, textShadow: '0 0 30px rgba(194,65,58,0.55)'}}>BÁO THÙ</div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 38, color: CREAM, letterSpacing: 10, marginTop: 4}}>HAI THẾ HỆ</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 7: cô gái mở sách + thông tin ấn bản ----------------
const Edition: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const chips = ['BÌA CỨNG', 'GẦN 500 TRANG', 'NXB VĂN HỌC'];
  const at2 = lineAt(7, 1);
  const tr = spring({frame: frame - at2, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill>
      <ClipScene dur={dur} src="A" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,18,24,0.8) 0%, rgba(5,18,24,0.4) 26%, transparent 40%)'}} />
      <div style={{position: 'absolute', top: 200, width: '100%', display: 'flex', justifyContent: 'center', gap: 14}}>
        {chips.map((c, i) => {
          const s = spring({frame: frame - 6 - i * 7, fps: 30, config: {damping: 12, stiffness: 150}});
          return (
            <div key={c} style={{padding: '12px 22px', border: `3px solid ${GOLD}`, background: 'rgba(12,39,48,0.85)', color: GOLD, fontFamily: sans, fontWeight: 800, fontSize: 36, borderRadius: 8, transform: `scale(${s})`}}>
              {c}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: playfairItalic, fontWeight: 700, fontSize: 50, color: CREAM, opacity: tr, transform: `translateY(${(1 - tr) * 20}px)`, textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>
        Dịch giả Mạnh Chương
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 8: kêu gọi mua ----------------
const BOOK = {front: 'dgh/img/cover-front.png', spine: 'dgh/img/cover-spine.png', ratio: 1160 / 776, thickness: 0.13, backColor: '#1B4655'};
const Cta: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 200}});
  const btn = spring({frame: frame - 8, fps: 30, config: {damping: 10, stiffness: 120}});
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  const qAt = lineAt(8, 1);
  const q = spring({frame: frame - qAt, fps: 30, config: {damping: 200}});
  const bounce = Math.abs(Math.sin(frame / 6)) * 34;
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 1)}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 30%, ${TEAL} 0%, ${TEAL_DEEP} 70%, #050f13 100%)`}} />
      <Embers amount={0.35} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 140, perspective: 2200, opacity: enter}}>
        <Book3D width={370} rotateY={22 + Math.sin(frame / 20) * 5} sweep={interpolate(frame, [0, 40], [-0.4, 1.4], clamp)} {...BOOK} />
        <div style={{width: 360, height: 34, marginTop: 14, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(14px)'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 790, width: '100%', textAlign: 'center', opacity: q, transform: `translateY(${(1 - q) * 30}px)`, fontFamily: playfairItalic, fontWeight: 700, fontSize: 64, color: CREAM, lineHeight: 1.2}}>
        Vì sao người ta
        <br />
        từng muốn <span style={{color: EMBER}}>đốt</span> nó?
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
          background: `linear-gradient(180deg, #f3d48a, ${GOLD} 50%, #b98f3c)`,
          border: `4px solid ${TEAL_DEEP}`,
          outline: `3px solid ${GOLD}`,
          boxShadow: `0 0 ${40 * pulse}px rgba(227,191,106,0.5)`,
          transform: `scale(${btn * pulse})`,
          transformOrigin: '0% 50%',
        }}
      >
        <div style={{width: 76, height: 76}}>
          <CartIcon color={TEAL_DEEP} />
        </div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 64, color: TEAL_DEEP}}>MUA NGAY</div>
      </div>
      <div style={{position: 'absolute', left: 150, top: 1220, fontFamily: sans, fontWeight: 800, fontSize: 42, color: CREAM, opacity: btn, lineHeight: 1.35}}>
        ở giỏ hàng góc trái
        <br />
        để được giá tốt
      </div>
      <svg width={200} height={260} style={{position: 'absolute', left: 20, top: 1345 + bounce, opacity: btn}} viewBox="0 0 200 260">
        <path d="M120,10 C120,120 90,170 40,220" fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
        <path d="M30,160 L36,232 L104,214" fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- Phụ đề ----------------
// cảnh có người (đoạn AI) → phụ đề đặt cao để không che người/cuốn sách; cảnh đồ hoạ → đặt thấp
const NO_SUB_SCENES = [1, 7, 8];
const SUB_TOP: Record<number, number> = {2: 300, 3: 300, 4: 300, 5: 1300, 6: 300};
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cur = lines.find((l) => !NO_SUB_SCENES.includes(l.scene) && t >= l.start - 0.05 && t < l.start + l.duration + 0.12);
  if (!cur) return null;
  // cảnh 2: khi tên sách đã hiện thì không cần phụ đề câu cuối
  if (cur.scene === 2 && cur === sceneById(2).lines[2]) return null;
  const pop = spring({frame: frame - f(cur.start), fps: 30, config: {damping: 15, stiffness: 160}});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: SUB_TOP[cur.scene] ?? 300}}>
      <div
        style={{
          maxWidth: 940,
          padding: '16px 34px',
          borderRadius: 14,
          background: 'rgba(12,39,48,0.88)',
          border: `2px solid ${GOLD}`,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 48,
          lineHeight: 1.3,
          color: CREAM,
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
    <Audio src={staticFile(`dgh/sfx/${src}`)} volume={volume} />
  </Sequence>
);
const Sound: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  const s = sceneById;
  return (
    <>
      {lines.map((l) => (
        <Sequence key={l.file} from={f(l.start)} layout="none">
          <Audio src={staticFile(`dgh/${l.file}`)} />
        </Sequence>
      ))}
      <Audio src={staticFile('dgh/sfx/music.wav')} volume={(fr) => interpolate(fr, [0, 20, durationInFrames - 50, durationInFrames], [0, 0.42, 0.42, 0], clamp)} />
      <Sfx at={s(1).lines[1].start - 0.3} src="match.wav" volume={0.7} />
      <Sfx at={s(2).start} src="gust.wav" volume={0.45} />
      <Sfx at={s(2).lines[2].start - 0.1} src="boom.wav" volume={0.8} />
      <Sfx at={s(3).lines[1].start - 0.1} src="knock.wav" volume={0.8} />
      <Sfx at={s(4).start} src="gust.wav" volume={0.35} />
      <Sfx at={s(5).lines[0].start + 0.12} src="crack.wav" volume={0.8} />
      <Sfx at={s(5).lines[1].start} src="boom.wav" volume={0.55} />
      <Sfx at={s(7).start} src="page.wav" volume={0.5} />
      <Sfx at={s(8).start + 0.25} src="ting.wav" volume={0.5} />
    </>
  );
};

const SCENES: Record<number, React.FC<{dur: number}>> = {1: BurnOpening, 2: CoverAlive, 3: Window, 4: Lovers, 5: Split, 6: BoxOffice, 7: Edition, 8: Cta};

export const DoiGioHuVideo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: TEAL_DEEP}}>
      {scenes.map((sc) => {
        const Comp = SCENES[sc.id];
        const from = f(sc.start);
        // cảnh 1 → 2 nối liền (khung cuối cảnh 1 trùng khung đầu đoạn D), các cảnh khác chồng 6 khung để chuyển mượt
        const dur = f(sc.end) - from + (sc.id === 8 || sc.id === 1 ? 0 : 6);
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
