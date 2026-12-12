import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BellIcon, Book3D, CartIcon, Cathedral, CrossIcon, Dust, fadeInOut, flicker, GOLD, GOLD_DEEP, PARCHMENT, RoseIcon, StoneBackground, SwordIcon} from './Art';
import {display, sans, serif, serifItalic} from './fonts';
import {f, lines, sceneById, scenes, TOTAL} from './timing';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const goldText: React.CSSProperties = {
  background: `linear-gradient(180deg, #fff1cf 0%, ${GOLD} 45%, ${GOLD_DEEP} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

/** Mốc bắt đầu của câu thứ i trong cảnh, tính theo frame cục bộ của cảnh */
const lineAt = (sceneId: number, i: number) => {
  const s = sceneById(sceneId);
  return f(s.lines[i].start - s.start);
};

// ---------------- Cảnh 1 + 2: chữ khắc ANANKE ----------------
const GREEK = 'ΑΝΑΓΚΗ'.split('');
const Engraving: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const s1 = sceneById(1);
  const s2 = sceneById(2);
  const glowStart = f(s2.lines[0].start - s1.start); // lúc đọc "Anankê"
  const glow = interpolate(frame, [glowStart - 4, glowStart + 10], [0, 1], clamp);
  const meaningAt = f(s2.lines[1].start - s1.start);
  const meaning = spring({frame: frame - meaningAt, fps: 30, config: {damping: 200}});
  const zoom = interpolate(frame, [0, dur], [1.08, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 1, 10), transform: `scale(${zoom})`}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', paddingBottom: 260}}>
        <div style={{fontFamily: display, fontSize: 34, letterSpacing: 14, color: GOLD, opacity: interpolate(frame, [20, 40], [0, 0.75], clamp) * (1 - glow), marginBottom: 40}}>
          NOTRE-DAME · TOUR SUD
        </div>
        <div style={{display: 'flex', gap: 6}}>
          {GREEK.map((ch, i) => {
            const at = 6 + i * 9;
            const o = interpolate(frame, [at, at + 6], [0, 1], clamp);
            const sc = interpolate(frame, [at, at + 6], [1.25, 1], clamp);
            const carved: React.CSSProperties = {
              color: '#2c2219',
              textShadow: '0 -3px 2px rgba(0,0,0,0.9), 0 3px 2px rgba(255,214,160,0.28)',
            };
            const lit: React.CSSProperties = {
              ...goldText,
              filter: `drop-shadow(0 0 ${18 * flicker(frame, i)}px rgba(255,190,90,0.8))`,
            };
            return (
              <span key={i} style={{position: 'relative', fontFamily: serif, fontWeight: 700, fontSize: 190, opacity: o, transform: `scale(${sc})`, display: 'inline-block'}}>
                <span style={carved}>{ch}</span>
                <span style={{...lit, position: 'absolute', left: 0, top: 0, opacity: glow}}>{ch}</span>
              </span>
            );
          })}
        </div>
        <div style={{marginTop: 70, opacity: meaning, transform: `translateY(${(1 - meaning) * 30}px)`, textAlign: 'center'}}>
          <div style={{fontFamily: display, fontSize: 64, letterSpacing: 18, color: PARCHMENT, opacity: 0.85}}>ANANKÊ</div>
          <div style={{width: 380, height: 2, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, margin: '26px auto'}} />
          <div style={{fontFamily: serif, fontWeight: 700, fontSize: 110, letterSpacing: 4, ...goldText}}>ĐỊNH MỆNH</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 3: nhà thờ ----------------
const CathedralScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const rise = spring({frame, fps: 30, config: {damping: 200}, durationInFrames: 40});
  const drift = interpolate(frame, [0, dur], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 10, 10)}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #120c1c 0%, #1f1426 40%, transparent 75%)', opacity: 0.8}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
        <div style={{fontFamily: display, fontWeight: 700, fontSize: 52, letterSpacing: 10, ...goldText, opacity: rise}}>NOTRE-DAME DE PARIS</div>
        <div style={{fontFamily: serifItalic, fontSize: 40, color: PARCHMENT, opacity: 0.7 * rise, marginTop: 8}}>Victor Hugo · 1831</div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 470}}>
        <div style={{transform: `translateY(${(1 - rise) * 160}px) scale(${drift})`, transformOrigin: '50% 100%'}}>
          <Cathedral width={860} roseGlow={interpolate(frame, [10, 40], [0.2, 1], clamp)} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, #070504 26%, transparent 42%)'}} />
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 4: ba người đàn ông ----------------
const CHARACTERS = [
  {name: 'QUASIMODO', role: 'người kéo chuông gù lưng', love: 'yêu bằng cả trái tim', Icon: BellIcon},
  {name: 'FROLLO', role: 'vị phó giám mục', love: 'yêu đến hoá điên', Icon: CrossIcon},
  {name: 'PHOEBUS', role: 'chàng đại uý ngự lâm', love: 'chỉ yêu cho vui', Icon: SwordIcon},
];
const CharactersScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const head = spring({frame, fps: 30, config: {damping: 200}});
  const activeIdx = CHARACTERS.reduce((acc, _, i) => (frame >= lineAt(4, i) ? i : acc), -1);
  // câu "Còn nàng… lại trao trái tim cho người sai": Esmeralda sáng lên, trái tim bay về Phoebus
  const esm = spring({frame: frame - lineAt(4, 3) + 3, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
        <div style={{width: 130, height: 130, opacity: head}}>
          <RoseIcon />
        </div>
        <div style={{fontFamily: serifItalic, fontSize: 40, color: PARCHMENT, opacity: 0.75 * head, marginTop: 6}}>cùng yêu nàng</div>
        <div style={{fontFamily: display, fontWeight: 700, fontSize: 88, letterSpacing: 10, ...goldText, opacity: head, transform: `scale(${0.9 + 0.1 * head + 0.1 * esm})`, filter: `drop-shadow(0 0 ${28 * esm}px rgba(255,190,90,0.85))`}}>ESMERALDA</div>
      </AbsoluteFill>
      {CHARACTERS.map((c, i) => {
        const at = lineAt(4, i);
        const sp = spring({frame: frame - at + 4, fps: 30, config: {damping: 16, stiffness: 120}});
        const dir = i % 2 === 0 ? -1 : 1;
        const active = i === activeIdx;
        const chosen = i === 2 ? esm : 0; // Phoebus = "người sai"
        const dimmed = i < 2 ? 1 - 0.55 * esm : 1;
        return (
          <div
            key={c.name}
            style={{
              position: 'absolute',
              left: 70,
              width: 940,
              top: 520 + i * 245,
              height: 215,
              display: 'flex',
              alignItems: 'center',
              gap: 34,
              padding: '0 40px',
              borderRadius: 18,
              border: `2px solid ${chosen > 0.05 ? `rgba(230,70,60,${0.6 + 0.4 * chosen})` : `rgba(232,194,122,${active ? 0.9 : 0.35})`}`,
              background: active ? 'linear-gradient(90deg, rgba(70,40,18,0.85), rgba(25,15,8,0.85))' : 'rgba(18,12,8,0.7)',
              boxShadow: chosen > 0.05 ? `0 0 ${60 * chosen}px rgba(230,60,50,0.55)` : active ? '0 0 50px rgba(232,170,80,0.35)' : 'none',
              opacity: sp * (active ? 1 : 0.55) * dimmed,
              transform: `translateX(${(1 - sp) * 700 * dir}px) scale(${active ? 1.03 : 0.97})`,
            }}
          >
            <div style={{width: 130, height: 130, flexShrink: 0, borderRadius: '50%', border: `2px solid ${GOLD}`, padding: 20}}>
              <c.Icon />
            </div>
            <div>
              <div style={{fontFamily: display, fontWeight: 700, fontSize: 60, letterSpacing: 6, ...goldText}}>{c.name}</div>
              <div style={{fontFamily: serifItalic, fontSize: 44, color: PARCHMENT, marginTop: 4}}>{c.love}</div>
            </div>
            {i === 2 && (
              <svg viewBox="0 0 100 90" width={110} height={99} style={{marginLeft: 'auto', opacity: chosen, transform: `scale(${0.4 + 0.6 * chosen + 0.05 * Math.sin(frame / 3) * chosen})`, filter: 'drop-shadow(0 0 16px rgba(255,60,50,0.8))'}}>
                <path d="M50,86 C20,62 4,46 4,26 C4,12 15,4 27,4 C37,4 45,10 50,18 C55,10 63,4 73,4 C85,4 96,12 96,26 C96,46 80,62 50,86 Z" fill="#d63a2f" stroke="#ffd0b0" strokeWidth={3} />
              </svg>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 5: vụ cháy 2019 ----------------
const FireScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const fire = interpolate(frame, [0, 25], [0, 1], clamp) * flicker(frame * 1.6, 5);
  const year = spring({frame: frame - 6, fps: 30, config: {damping: 12, stiffness: 90}});
  const badgeAt = lineAt(5, 2);
  const badge = spring({frame: frame - badgeAt, fps: 30, config: {damping: 14}});
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 520}}>
        <div style={{filter: `sepia(0.6) saturate(1.6) brightness(${0.8 + 0.3 * fire})`}}>
          <Cathedral width={640} rim="#ff9a3c" roseGlow={0.6} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 90% 45% at 50% 62%, rgba(255,120,20,${0.55 * fire}) 0%, rgba(200,50,0,${0.3 * fire}) 40%, transparent 75%)`,
          mixBlendMode: 'screen',
        }}
      />
      <Dust count={70} color="255,140,40" rise={2.4} seed="ember" />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, #070504 24%, transparent 40%)'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
        <div
          style={{
            fontFamily: display,
            fontWeight: 700,
            fontSize: 230,
            lineHeight: 1,
            letterSpacing: 8,
            ...goldText,
            background: 'linear-gradient(180deg, #fff3c4 0%, #ffb347 50%, #d9480f 100%)',
            WebkitBackgroundClip: 'text',
            filter: 'drop-shadow(0 0 30px rgba(255,120,30,0.7))',
            transform: `scale(${year})`,
          }}
        >
          2019
        </div>
        <div
          style={{
            marginTop: 30,
            padding: '18px 40px',
            borderRadius: 60,
            background: 'linear-gradient(90deg, #8c1b1b, #c2410c)',
            border: '2px solid #ffd08a',
            fontFamily: sans,
            fontWeight: 800,
            fontSize: 50,
            color: '#fff6e5',
            opacity: badge,
            transform: `scale(${0.6 + 0.4 * badge})`,
            boxShadow: '0 0 40px rgba(255,120,30,0.5)',
          }}
        >
          #1 BÁN CHẠY TẠI PHÁP
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 6: sách ----------------
const BookScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 18, stiffness: 70}});
  const rot = interpolate(enter, [0, 1], [70, 24]) + Math.sin(frame / 22) * 4;
  const sweep = interpolate(frame, [10, 55], [-0.4, 1.4], clamp);
  const chips = spring({frame: frame - 18, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 33%, rgba(255,190,100,${0.35 * flicker(frame)}) 0%, transparent 45%)`}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 170, perspective: 2200}}>
        <div style={{transform: `translateY(${(1 - enter) * -200}px)`}}>
          <Book3D width={540} rotateY={rot} sweep={sweep} />
        </div>
        <div style={{width: 520, height: 40, marginTop: 18, borderRadius: '50%', background: 'rgba(0,0,0,0.65)', filter: 'blur(14px)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', top: 1050, opacity: chips, transform: `translateY(${(1 - chips) * 40}px)`}}>
        <div style={{display: 'flex', gap: 18}}>
          {['BÌA CỨNG', '692 TRANG', 'NXB DÂN TRÍ'].map((t) => (
            <div key={t} style={{padding: '12px 26px', borderRadius: 40, border: `2px solid ${GOLD}`, fontFamily: sans, fontWeight: 600, fontSize: 34, color: PARCHMENT, background: 'rgba(30,18,10,0.75)'}}>
              {t}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 7: kêu gọi mua ----------------
const CtaScene: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 200}});
  const btn = spring({frame: frame - 8, fps: 30, config: {damping: 10, stiffness: 120}});
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  const qAt = lineAt(7, 1);
  const q = spring({frame: frame - qAt, fps: 30, config: {damping: 200}});
  const bounce = Math.abs(Math.sin(frame / 6)) * 34;
  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 1)}}>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 140, perspective: 2200, opacity: enter}}>
        <Book3D width={360} rotateY={22 + Math.sin(frame / 20) * 5} sweep={interpolate(frame, [0, 40], [-0.4, 1.4], clamp)} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', top: 760, opacity: q, transform: `translateY(${(1 - q) * 30}px)`}}>
        <div style={{fontFamily: serifItalic, fontSize: 74, ...goldText, textAlign: 'center', lineHeight: 1.2}}>
          Định mệnh
          <br />
          đã chọn ai?
        </div>
      </AbsoluteFill>
      {/* nút + mũi tên chỉ xuống giỏ hàng góc trái */}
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
          background: `linear-gradient(180deg, #ffe3a3, ${GOLD} 50%, ${GOLD_DEEP})`,
          boxShadow: `0 0 ${50 * pulse}px rgba(255,190,90,0.6)`,
          transform: `scale(${btn * pulse})`,
          transformOrigin: '0% 50%',
        }}
      >
        <div style={{width: 76, height: 76}}>
          <CartIcon />
        </div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 64, color: '#1a0f08'}}>MUA NGAY</div>
      </div>
      <div style={{position: 'absolute', left: 150, top: 1220, width: 800, fontFamily: sans, fontWeight: 600, fontSize: 42, color: PARCHMENT, opacity: btn, lineHeight: 1.35}}>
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
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cur = lines.find((l) => l.scene !== 7 && t >= l.start - 0.05 && t < l.start + l.duration + 0.12);
  if (!cur) return null;
  const local = frame - f(cur.start);
  const pop = spring({frame: local, fps: 30, config: {damping: 15, stiffness: 160}});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 1250}}>
      <div
        style={{
          maxWidth: 960,
          padding: '16px 34px',
          textWrap: 'balance',
          borderRadius: 18,
          background: 'rgba(8,5,3,0.62)',
          border: '1px solid rgba(232,194,122,0.35)',
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.3,
          color: '#fff4dc',
          textAlign: 'center',
          textShadow: '0 2px 6px rgba(0,0,0,0.8)',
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
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
);

const Sound: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  const s = (id: number) => sceneById(id);
  return (
    <>
      {lines.map((l) => (
        <Sequence key={l.file} from={f(l.start)} layout="none">
          <Audio src={staticFile(l.file)} volume={1} />
        </Sequence>
      ))}
      <Audio
        src={staticFile('sfx/music.wav')}
        volume={(fr) => interpolate(fr, [0, 45, durationInFrames - 50, durationInFrames], [0, 0.28, 0.28, 0], clamp)}
      />
      <Sfx at={0} src="sfx/wind.wav" volume={0.3} />
      <Sfx at={0.15} src="sfx/chisel.wav" volume={0.45} />
      <Sfx at={s(2).lines[0].start - 0.05} src="sfx/bell.wav" volume={0.75} />
      <Sfx at={s(3).start} src="sfx/whoosh.wav" volume={0.35} />
      {s(4).lines.map((l) => (
        <Sfx key={l.file} at={l.start - 0.12} src="sfx/whoosh.wav" volume={0.45} />
      ))}
      <Sfx at={s(5).start} src="sfx/fire.wav" volume={0.5} />
      <Sfx at={s(6).start} src="sfx/bell.wav" volume={0.45} />
      <Sfx at={s(7).start + 0.25} src="sfx/ting.wav" volume={0.55} />
    </>
  );
};

const SCENE_COMPONENTS: Record<number, React.FC<{dur: number}>> = {
  3: CathedralScene,
  4: CharactersScene,
  5: FireScene,
  6: BookScene,
  7: CtaScene,
};

export const Video: React.FC = () => {
  const s1 = sceneById(1);
  const s2 = sceneById(2);
  const engraveDur = f(s2.end - s1.start);
  return (
    <AbsoluteFill style={{background: '#070504'}}>
      <StoneBackground />
      <Dust />
      <Sequence from={0} durationInFrames={engraveDur} name="1-2 ANANKE">
        <Engraving dur={engraveDur} />
      </Sequence>
      {scenes
        .filter((sc) => SCENE_COMPONENTS[sc.id])
        .map((sc) => {
          const Comp = SCENE_COMPONENTS[sc.id];
          const from = f(sc.start);
          const dur = f(sc.end) - from + (sc.id === 7 ? 0 : 6); // chồng 6 frame để chuyển cảnh mượt
          return (
            <Sequence key={sc.id} from={from} durationInFrames={dur} name={`Cảnh ${sc.id}`}>
              <Comp dur={dur} />
            </Sequence>
          );
        })}
      <Subtitles />
      <Sound />
      {/* fade đen cuối video */}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(useCurrentFrame(), [f(TOTAL) - 12, f(TOTAL)], [0, 1], clamp)}} />
    </AbsoluteFill>
  );
};
