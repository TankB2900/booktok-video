// Video "Đắc Nhân Tâm" — phong cách New York Editorial / Art Deco 1936: xanh navy trầm, vàng đồng, thẻ kem, đỏ son
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {Book3D, CartIcon, fadeInOut} from '../Art';
import {sans, serif} from '../fonts';
import {makeTiming} from '../makeTiming';
import timeline from '../../public/dnt/vo/timeline.json';

const playfair = loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin', 'vietnamese']}).fontFamily;
const playfairItalic = loadPlayfair('italic', {weights: ['400', '700'], subsets: ['latin', 'vietnamese']}).fontFamily;

export const T = makeTiming(timeline, {lead: 0.35, gapLine: 0.16, gapScene: 0.42, tail: 1.5});
const {lines, sceneById, f, lineAt, scenes, TOTAL} = T;

const NAVY = '#072833';
const NAVY_DEEP = '#041921';
const NAVY_CARD = '#0B3543';
const CREAM = '#FAF4E8';
const INK = '#102830';
const GOLD = '#D9A441';
const GOLD_LIGHT = '#F4D48A';
const RED = '#C92228';
const RED_DEEP = '#99161B';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------------- Nền Art Deco 1936 ----------------
const DecoBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = 0.85 + 0.15 * Math.sin(frame / 28);
  return (
    <AbsoluteFill style={{background: NAVY_DEEP}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 85% 65% at 50% 38%, rgba(16, 72, 90, ${0.85 * glow}) 0%, ${NAVY} 55%, ${NAVY_DEEP} 100%)`,
        }}
      />
      {/* đường kẻ Art Deco mảnh */}
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.14}}>
        {[240, 540, 840].map((x) => (
          <line key={x} x1={x} y1={60} x2={x} y2={1860} stroke={GOLD} strokeWidth={1.5} />
        ))}
        <circle cx={540} cy={620} r={420} fill="none" stroke={GOLD} strokeWidth={1.5} strokeDasharray="8 16" />
        <circle cx={540} cy={620} r={280} fill="none" stroke={GOLD} strokeWidth={1} />
      </svg>
      {/* khung viền đôi Art Deco vàng đồng */}
      <div style={{position: 'absolute', inset: 28, border: `3px solid rgba(217,164,65,0.55)`}} />
      <div style={{position: 'absolute', inset: 42, border: `1.5px solid rgba(217,164,65,0.32)`}} />
      {/* góc cắt Art Deco */}
      {[
        {top: 24, left: 24},
        {top: 24, right: 24},
        {bottom: 24, left: 24},
        {bottom: 24, right: 24},
      ].map((pos, i) => (
        <div key={i} style={{position: 'absolute', ...pos, width: 22, height: 22, background: GOLD, opacity: 0.75}} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 1–2: Hook kết nối → Mở tựa sách ----------------
const Opening: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame: frame - 2, fps: 30, config: {damping: 16, stiffness: 100}});
  const waveAt = f(sceneById(1).lines[1].start);
  const wave = interpolate(frame, [waveAt, waveAt + 42], [0, 1], clamp);
  const s2 = f(sceneById(2).start);
  const plaqueAt = f(sceneById(2).lines[1].start) - 4;
  const plaque = spring({frame: frame - plaqueAt, fps: 30, config: {damping: 14, stiffness: 110}});
  const phase2 = interpolate(frame, [s2, s2 + 12], [0, 1], clamp);
  const ringY = 580 - phase2 * 220;

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 1, 10)}}>
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: 140,
          width: 800,
          textAlign: 'center',
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 32,
          letterSpacing: 10,
          color: GOLD_LIGHT,
          opacity: enter * (1 - phase2 * 0.4),
        }}
      >
        NGHỆ THUẬT GIAO TIẾP
      </div>

      {/* Sóng kết nối giữa hai người */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[1, 2, 3].map((k) => {
          const r = 80 + k * 56 * wave;
          const op = Math.max(0, wave * (1 - phase2 * 0.45) * (0.55 - k * 0.12));
          return (
            <g key={k} opacity={op}>
              <circle cx={270} cy={ringY} r={r} fill="none" stroke={GOLD} strokeWidth={3} />
              <circle cx={810} cy={ringY} r={r} fill="none" stroke={GOLD} strokeWidth={3} />
            </g>
          );
        })}
        <line
          x1={270}
          y1={ringY}
          x2={270 + 540 * wave}
          y2={ringY}
          stroke={GOLD_LIGHT}
          strokeWidth={4}
          strokeDasharray="10 8"
          opacity={wave * (1 - phase2 * 0.5)}
        />
      </svg>

      {/* Hai điểm người nói & người nghe */}
      <div
        style={{
          position: 'absolute',
          left: 180,
          top: ringY - 90,
          width: 180,
          height: 180,
          borderRadius: '50%',
          background: NAVY_CARD,
          border: `4px solid ${GOLD}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${enter * (1 - phase2 * 0.25)})`,
          boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
        }}
      >
        <span style={{fontFamily: sans, fontWeight: 800, fontSize: 30, color: CREAM, textAlign: 'center'}}>NÓI ÍT</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 720,
          top: ringY - 90,
          width: 180,
          height: 180,
          borderRadius: '50%',
          background: NAVY_CARD,
          border: `4px solid ${GOLD}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${enter * (1 - phase2 * 0.25)})`,
          boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
        }}
      >
        <span style={{fontFamily: sans, fontWeight: 800, fontSize: 27, color: GOLD_LIGHT, textAlign: 'center', lineHeight: 1.2}}>
          LẮNG
          <br />
          NGHE
        </span>
      </div>

      {/* Dấu hỏi trung tâm ở Cảnh 1 */}
      <div
        style={{
          position: 'absolute',
          top: ringY - 95,
          left: 460,
          width: 160,
          textAlign: 'center',
          fontFamily: playfair,
          fontWeight: 900,
          fontSize: 185,
          lineHeight: 1,
          color: GOLD_LIGHT,
          opacity: enter * interpolate(frame, [waveAt, waveAt + 14], [1, 0], clamp),
        }}
      >
        ?
      </div>

      {/* Bảng tựa sách ĐẮC NHÂN TÂM (Cảnh 2) */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 560,
          width: 800,
          padding: '54px 42px',
          background: `linear-gradient(180deg, ${RED} 0%, ${RED_DEEP} 100%)`,
          border: `4px solid ${GOLD}`,
          outline: `2px solid rgba(244,212,138,0.5)`,
          outlineOffset: 10,
          textAlign: 'center',
          boxShadow: '0 28px 60px rgba(0,0,0,0.55)',
          opacity: frame < plaqueAt ? 0 : plaque,
          transform: `translateY(${(1 - plaque) * 50}px) scale(${0.92 + 0.08 * plaque})`,
        }}
      >
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 78, color: '#FFFFFF', whiteSpace: 'nowrap', letterSpacing: 2}}>
          ĐẮC NHÂN TÂM
        </div>
        <div style={{width: 220, height: 3, background: GOLD_LIGHT, margin: '26px auto'}} />
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 36, letterSpacing: 9, color: GOLD_LIGHT}}>
          DALE CARNEGIE
        </div>
        <div style={{fontFamily: playfairItalic, fontWeight: 700, fontSize: 32, color: CREAM, marginTop: 14}}>
          How to Win Friends &amp; Influence People
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 3: Tư liệu 1936 New York ----------------
const Origin1936: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const card = spring({frame, fps: 30, config: {damping: 16, stiffness: 90}});
  const count5kAt = lineAt(3, 2) - 4;
  const pop5k = spring({frame: frame - count5kAt, fps: 30, config: {damping: 13, stiffness: 130}});
  const count17At = lineAt(3, 3) - 4;
  const pop17 = spring({frame: frame - count17At, fps: 30, config: {damping: 12, stiffness: 140}});

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <div
        style={{
          position: 'absolute',
          top: 185,
          left: 140,
          width: 800,
          textAlign: 'center',
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: 10,
          color: GOLD_LIGHT,
          opacity: card,
        }}
      >
        1936 · NEW YORK
      </div>

      {/* Thẻ tư liệu màu kem */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 270,
          width: 800,
          padding: '44px 48px',
          background: CREAM,
          border: `4px solid ${GOLD}`,
          boxShadow: '0 24px 50px rgba(0,0,0,0.45)',
          transform: `translateY(${(1 - card) * 80}px)`,
          opacity: card,
          textAlign: 'center',
        }}
      >
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: RED_DEEP}}>
          SIMON &amp; SCHUSTER · THÁNG 10 / 1936
        </div>
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 48, color: INK, marginTop: 16, lineHeight: 1.2}}>
          Từ các bài giảng giao tiếp
          <br />
          tại New York
        </div>
        <div style={{height: 2, background: 'rgba(16,40,48,0.2)', margin: '34px 40px'}} />

        {/* 5.000 bản in đầu */}
        <div style={{opacity: frame < count5kAt ? 0.15 : pop5k, transform: `scale(${0.92 + 0.08 * pop5k})`}}>
          <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 112, color: INK, lineHeight: 1}}>5.000</div>
          <div style={{fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#45606A', marginTop: 8}}>
            BẢN IN LẦN ĐẦU TIÊN
          </div>
        </div>

        {/* 17 lần tái bản */}
        <div
          style={{
            marginTop: 42,
            padding: '24px 32px',
            background: RED,
            border: `3px solid ${GOLD}`,
            opacity: frame < count17At ? 0 : pop17,
            transform: `translateY(${(1 - pop17) * 28}px) scale(${0.92 + 0.08 * pop17})`,
          }}
        >
          <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 72, color: '#FFFFFF', lineHeight: 1.05, whiteSpace: 'nowrap'}}>
            17 LẦN TÁI BẢN
          </div>
          <div style={{fontFamily: sans, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: GOLD_LIGHT, marginTop: 10}}>
            NGAY TRONG NĂM ĐẦU TIÊN
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 4: 30+ triệu bản & bìa sách ----------------
const GlobalLegacy: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const drop = spring({frame, fps: 30, config: {damping: 15, stiffness: 85}});
  const prog = interpolate(frame, [6, 52], [0, 1], clamp);
  const stat = spring({frame: frame - 12, fps: 30, config: {damping: 16, stiffness: 100}});

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      {/* Trục thời gian 1936 -> NAY */}
      <div style={{position: 'absolute', left: 140, top: 185, width: 800, display: 'flex', alignItems: 'center', gap: 20}}>
        <span style={{fontFamily: sans, fontWeight: 800, fontSize: 32, color: GOLD_LIGHT}}>1936</span>
        <div style={{flex: 1, height: 5, background: 'rgba(217,164,65,0.25)', position: 'relative'}}>
          <div style={{width: `${prog * 100}%`, height: '100%', background: GOLD_LIGHT}} />
        </div>
        <span style={{fontFamily: sans, fontWeight: 800, fontSize: 32, color: GOLD_LIGHT}}>NAY</span>
      </div>

      {/* Ảnh bìa sách tách biệt hoàn toàn với banner thống kê */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 265,
          transform: `translateX(-50%) translateY(${(1 - drop) * -120}px) scale(${0.95 + 0.05 * drop})`,
          opacity: drop,
        }}
      >
        <Img
          src={staticFile('dnt/img/cover-front.png')}
          style={{
            width: 440,
            display: 'block',
            border: `3px solid ${GOLD}`,
            boxShadow: '0 28px 60px rgba(0,0,0,0.6)',
          }}
        />
      </div>

      {/* Banner thống kê nằm riêng bên dưới ảnh bìa (trên phụ đề) */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 950,
          width: 800,
          padding: '26px 36px',
          background: CREAM,
          border: `3px solid ${GOLD}`,
          textAlign: 'center',
          opacity: stat,
          transform: `translateY(${(1 - stat) * 30}px)`,
          boxShadow: '0 16px 36px rgba(0,0,0,0.4)',
        }}
      >
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 64, color: RED, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
          30+ TRIỆU BẢN
        </div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 28, color: INK, marginTop: 10, letterSpacing: 2}}>
          GẦN 90 NĂM ĐƯỢC ĐỘC GIẢ ĐÓN NHẬN
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 5: Bốn phần cốt lõi ----------------
const PARTS = [
  {num: 'I', title: 'Ứng xử căn bản', desc: 'Không vội chỉ trích hay oán trách'},
  {num: 'II', title: 'Sáu cách tạo thiện cảm', desc: 'Mỉm cười chân thành và biết lắng nghe'},
  {num: 'III', title: 'Mười hai cách thuyết phục', desc: 'Tôn trọng ý kiến, tránh tranh cãi'},
  {num: 'IV', title: 'Góp ý khéo léo', desc: 'Mở đường sửa sai, giữ thể diện'},
];

const PartIcon: React.FC<{idx: number; active: boolean}> = ({idx, active}) => {
  const c = active ? '#FFFFFF' : CREAM;
  const p = {fill: 'none', stroke: c, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (idx === 0) {
    return (
      <svg viewBox="0 0 80 80" width={64} height={64}>
        <circle cx={40} cy={40} r={26} {...p} />
        <path d="M28,40 L37,49 L54,31" {...p} />
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg viewBox="0 0 80 80" width={64} height={64}>
        <circle cx={40} cy={40} r={26} {...p} />
        <path d="M29,44 C33,52 47,52 51,44" {...p} />
        <circle cx={32} cy={33} r={2.5} fill={c} />
        <circle cx={48} cy={33} r={2.5} fill={c} />
      </svg>
    );
  }
  if (idx === 2) {
    return (
      <svg viewBox="0 0 80 80" width={64} height={64}>
        <path d="M18,22 H62 V50 H36 L22,62 V50 H18 Z" {...p} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" width={64} height={64}>
      <path d="M40,16 L47,30 L62,32 L51,43 L54,58 L40,51 L26,58 L29,43 L18,32 L33,30 Z" {...p} />
    </svg>
  );
};

const FourParts: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const head = spring({frame, fps: 30, config: {damping: 200}});
  const active = PARTS.reduce((acc, _, i) => (frame >= lineAt(5, i + 1) - 4 ? i : acc), -1);

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <div style={{position: 'absolute', top: 175, left: 140, width: 800, textAlign: 'center', opacity: head}}>
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 58, color: GOLD_LIGHT, whiteSpace: 'nowrap'}}>
          BỐN PHẦN CỐT LÕI
        </div>
        <div style={{fontFamily: sans, fontWeight: 600, fontSize: 30, color: CREAM, marginTop: 10}}>
          30 nguyên tắc ứng xử thực tế trong sách
        </div>
      </div>

      {PARTS.map((pt, i) => {
        const at = lineAt(5, i + 1) - 5;
        const flip = spring({frame: frame - at, fps: 30, config: {damping: 15, stiffness: 120}});
        const isActive = i === active;
        return (
          <div
            key={pt.num}
            style={{
              position: 'absolute',
              left: 140,
              width: 800,
              top: 335 + i * 272,
              height: 230,
              perspective: 1200,
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 30,
                padding: '0 36px',
                background: isActive ? CREAM : '#EAE1CE',
                border: `4px solid ${isActive ? RED : GOLD}`,
                boxShadow: isActive ? '0 18px 36px rgba(0,0,0,0.48)' : '0 8px 18px rgba(0,0,0,0.28)',
                transform: `rotateX(${(1 - flip) * 85}deg) scale(${isActive ? 1.025 : 0.985})`,
                transformOrigin: '50% 0%',
                opacity: frame < at ? 0 : isActive ? 1 : 0.72,
              }}
            >
              <div
                style={{
                  width: 118,
                  height: 118,
                  flexShrink: 0,
                  background: isActive ? RED : NAVY,
                  border: `3px solid ${GOLD}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PartIcon idx={i} active={isActive} />
                <span style={{fontFamily: serif, fontWeight: 700, fontSize: 22, color: GOLD_LIGHT, marginTop: 2}}>{pt.num}</span>
              </div>
              <div style={{flex: 1}}>
                <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 44, color: isActive ? RED_DEEP : INK, lineHeight: 1.15}}>
                  {pt.title}
                </div>
                <div style={{fontFamily: sans, fontWeight: 600, fontSize: 30, color: '#2F4852', marginTop: 10, lineHeight: 1.25}}>
                  {pt.desc}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 6: Sách 3D + thông số ấn bản ----------------
const BOOK = {
  front: 'dnt/img/cover-front.png',
  spine: 'dnt/img/cover-spine.png',
  ratio: 578 / 402,
  thickness: 0.14,
  backColor: '#072833',
};

const BookSpin: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 18, stiffness: 75}});
  const rot = interpolate(enter, [0, 1], [68, 22]) + Math.sin(frame / 22) * 4;
  const chips = spring({frame: frame - 12, fps: 30, config: {damping: 200}});

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 175, perspective: 2200}}>
        <div style={{transform: `translateY(${(1 - enter) * -160}px)`}}>
          <Book3D width={470} rotateY={rot} sweep={interpolate(frame, [6, 52], [-0.4, 1.4], clamp)} {...BOOK} />
        </div>
        <div style={{width: 460, height: 34, marginTop: 16, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(14px)'}} />
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 940,
          width: 800,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          opacity: chips,
          transform: `translateY(${(1 - chips) * 36}px)`,
        }}
      >
        <div style={{display: 'flex', gap: 16, justifyContent: 'center'}}>
          {['FIRST NEWS', 'NGUYỄN VÂN PHƯỚC DỊCH'].map((t) => (
            <div
              key={t}
              style={{
                padding: '12px 24px',
                border: `2.5px solid ${GOLD}`,
                background: CREAM,
                fontFamily: sans,
                fontWeight: 800,
                fontSize: 28,
                color: RED_DEEP,
                whiteSpace: 'nowrap',
              }}
            >
              {t}
            </div>
          ))}
        </div>
        <div style={{display: 'flex', gap: 14, justifyContent: 'center'}}>
          {['320 TRANG', '14,5 × 20,5 CM', 'NXB TỔNG HỢP TP.HCM'].map((t) => (
            <div
              key={t}
              style={{
                padding: '11px 20px',
                border: `2px solid rgba(217,164,65,0.75)`,
                background: NAVY_CARD,
                fontFamily: sans,
                fontWeight: 800,
                fontSize: 25,
                color: CREAM,
                whiteSpace: 'nowrap',
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 7: Thông điệp lắng đọng ----------------
const Reflection: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const box = spring({frame, fps: 30, config: {damping: 200}});
  const l1 = spring({frame: frame - 4, fps: 30, config: {damping: 200}});
  const at2 = lineAt(7, 1);
  const l2 = spring({frame: frame - at2, fps: 30, config: {damping: 200}});

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 10)}}>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 430,
          width: 800,
          padding: '64px 52px',
          background: 'rgba(11, 53, 67, 0.85)',
          border: `3px solid ${GOLD}`,
          outline: `1.5px solid rgba(244,212,138,0.35)`,
          outlineOffset: 12,
          textAlign: 'center',
          opacity: box,
          transform: `scale(${0.95 + 0.05 * box})`,
        }}
      >
        <div style={{fontFamily: playfair, fontWeight: 900, fontSize: 120, color: GOLD, lineHeight: 0.7}}>
          “
        </div>
        <div
          style={{
            fontFamily: playfairItalic,
            fontWeight: 700,
            fontSize: 52,
            color: CREAM,
            lineHeight: 1.32,
            marginTop: 24,
            opacity: l1,
            transform: `translateY(${(1 - l1) * 20}px)`,
          }}
        >
          Không dạy bạn lấy lòng người khác…
        </div>
        <div style={{width: 240, height: 3, background: GOLD, margin: '38px auto', opacity: l2}} />
        <div
          style={{
            fontFamily: playfair,
            fontWeight: 900,
            fontSize: 54,
            color: GOLD_LIGHT,
            lineHeight: 1.32,
            opacity: l2,
            transform: `translateY(${(1 - l2) * 24}px)`,
          }}
        >
          …mà giúp bạn lắng nghe sâu sắc hơn trong công việc và cuộc sống.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- Cảnh 8: CTA ----------------
const Cta: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 200}});
  const btn = spring({frame: frame - 6, fps: 30, config: {damping: 11, stiffness: 125}});
  const pulse = 1 + 0.04 * Math.sin(frame / 4);
  const qAt = lineAt(8, 1);
  const q = spring({frame: frame - qAt, fps: 30, config: {damping: 200}});
  const bounce = Math.abs(Math.sin(frame / 6)) * 34;

  return (
    <AbsoluteFill style={{opacity: fadeInOut(frame, dur, 8, 1)}}>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 165, perspective: 2200, opacity: enter}}>
        <Book3D width={340} rotateY={22 + Math.sin(frame / 20) * 5} sweep={interpolate(frame, [0, 42], [-0.4, 1.4], clamp)} {...BOOK} />
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 730,
          width: 860,
          textAlign: 'center',
          opacity: q,
          transform: `translateY(${(1 - q) * 26}px)`,
          fontFamily: playfairItalic,
          fontWeight: 700,
          fontSize: 54,
          color: GOLD_LIGHT,
          lineHeight: 1.3,
        }}
      >
        Mang cuốn sách kinh điển này
        <br />
        về tủ sách của bạn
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
          background: `linear-gradient(180deg, #e0373d, ${RED} 50%, ${RED_DEEP})`,
          border: `4px solid ${CREAM}`,
          outline: `3px solid ${GOLD}`,
          boxShadow: `0 0 ${40 * pulse}px rgba(201,34,40,0.6)`,
          transform: `scale(${btn * pulse})`,
          transformOrigin: '0% 50%',
        }}
      >
        <div style={{width: 76, height: 76}}>
          <CartIcon color={CREAM} />
        </div>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 64, color: CREAM, whiteSpace: 'nowrap'}}>MUA NGAY</div>
      </div>

      <div style={{position: 'absolute', left: 150, top: 1220, fontFamily: sans, fontWeight: 800, fontSize: 42, color: CREAM, opacity: btn, lineHeight: 1.35}}>
        ở giỏ hàng góc trái
        <br />
        để được giá tốt
      </div>

      <svg width={200} height={260} style={{position: 'absolute', left: 20, top: 1345 + bounce, opacity: btn}} viewBox="0 0 200 260">
        <path d="M120,10 C120,120 90,170 40,220" fill="none" stroke={GOLD_LIGHT} strokeWidth={14} strokeLinecap="round" />
        <path d="M30,160 L36,232 L104,214" fill="none" stroke={GOLD_LIGHT} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- Phụ đề ----------------
const HIDE_SUB_FILES = new Set([
  sceneById(2).lines[1].file, // "Đắc Nhân Tâm — Dale Carnegie" đã hiện chữ lớn ở bảng đỏ
  ...sceneById(5).lines.map((l) => l.file), // 4 thẻ phần cốt lõi
  ...sceneById(7).lines.map((l) => l.file), // trích dẫn lớn đã hiện trọn lời đọc trên màn hình
  ...sceneById(8).lines.map((l) => l.file), // không hiện phụ đề ở cảnh CTA
]);

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cur = lines.find((l) => !HIDE_SUB_FILES.has(l.file) && t >= l.start - 0.05 && t < l.start + l.duration + 0.12);
  if (!cur) return null;
  const pop = spring({frame: frame - f(cur.start), fps: 30, config: {damping: 16, stiffness: 165}});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 1250}}>
      <div
        style={{
          maxWidth: 940,
          padding: '16px 34px',
          borderRadius: 14,
          background: 'rgba(4, 25, 33, 0.90)',
          border: `2px solid ${GOLD}`,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 50,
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
    <Audio src={staticFile(`dnt/sfx/${src}`)} volume={volume} />
  </Sequence>
);

const Sound: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <>
      {lines.map((l) => (
        <Sequence key={l.file} from={f(l.start)} layout="none">
          <Audio src={staticFile(`dnt/${l.file}`)} />
        </Sequence>
      ))}
      <Audio
        src={staticFile('dnt/sfx/music.wav')}
        volume={(fr) => interpolate(fr, [0, 15, durationInFrames - 45, durationInFrames], [0, 0.26, 0.26, 0], clamp)}
      />
      <Sfx at={0.1} src="open.wav" volume={0.55} />
      <Sfx at={sceneById(3).start + 0.1} src="type.wav" volume={0.62} />
      <Sfx at={sceneById(4).start} src="page.wav" volume={0.55} />
      {sceneById(5).lines.slice(1).map((l) => (
        <Sfx key={l.file} at={l.start - 0.12} src="card.wav" volume={0.52} />
      ))}
      <Sfx at={sceneById(6).start} src="whoosh.wav" volume={0.52} />
      <Sfx at={sceneById(8).start + 0.25} src="ting.wav" volume={0.5} />
    </>
  );
};

const SCENES: Record<number, React.FC<{dur: number}>> = {
  3: Origin1936,
  4: GlobalLegacy,
  5: FourParts,
  6: BookSpin,
  7: Reflection,
  8: Cta,
};

export const DacNhanTamVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const openDur = f(sceneById(2).end) + 6;
  return (
    <AbsoluteFill style={{background: NAVY_DEEP}}>
      <DecoBackground />
      <Sequence from={0} durationInFrames={openDur} name="1-2 Mở màn">
        <Opening dur={openDur} />
      </Sequence>
      {scenes
        .filter((sc) => SCENES[sc.id])
        .map((sc) => {
          const Comp = SCENES[sc.id];
          const from = f(sc.start);
          const dur = f(sc.end) - from + (sc.id === 8 ? 0 : 6);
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
