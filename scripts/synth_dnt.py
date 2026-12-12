"""Tổng hợp âm thanh cho video "Đắc Nhân Tâm" bằng Python thuần (stdlib, không numpy).
Phong cách: New York 1936 Editorial — jazz piano trầm ấm + upright bass nhẹ, SFX gọn gàng, không tạp âm nền.
- music.wav  : nhạc nền jazz piano + upright bass (~65 giây, đủ phủ trọn video không lặp lại)
- open.wav   : tiếng mở màn gọn nhẹ
- type.wav   : tiếng máy chữ 1936 (ngắn, dứt khoát)
- page.wav   : tiếng lật trang giấy
- card.wav   : tiếng lật thẻ chỉ mục (ngắn)
- whoosh.wav : tiếng chuyển cảnh sách 3D
Dùng: python3 -I scripts/synth_dnt.py"""
import math, random, struct, wave
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "dnt" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rnd = random.Random(1936)


def write(name, samples, peak=0.7):
    m = max(1e-9, max(abs(s) for s in samples))
    g = peak / m
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * g)) * 32767)) for s in samples))


def mix_into(track, snd, at, gain=1.0):
    s = int(at * SR)
    if s < 0:
        snd = snd[-s:]
        s = 0
    if s + len(snd) > len(track):
        track.extend([0.0] * (s + len(snd) - len(track)))
    for i, v in enumerate(snd):
        track[s + i] += v * gain


def midi_hz(midi):
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def piano_note(midi, dur=2.2, bright=1.0):
    """Tiếng piano ấm: fundamental + hài bậc 2,3 suy giảm nhanh hơn bậc 1."""
    f = midi_hz(midi)
    n = int(SR * dur)
    atk = max(1, int(0.008 * SR))
    out = []
    # Giảm biên độ hài ở nốt cao để tránh chói
    h2 = 0.28 * bright * max(0.2, 1.0 - (midi - 48) / 48.0)
    h3 = 0.09 * bright * max(0.1, 1.0 - (midi - 48) / 42.0)
    for i in range(n):
        t = i / SR
        env = min(1.0, i / atk)
        v = (
            math.sin(2 * math.pi * f * t) * math.exp(-1.55 * t)
            + h2 * math.sin(2 * math.pi * (f * 2.0005) * t) * math.exp(-2.8 * t)
            + h3 * math.sin(2 * math.pi * (f * 3.0012) * t) * math.exp(-4.2 * t)
        )
        # Fade đuôi mềm tránh click
        if i > n - 600:
            env *= (n - i) / 600.0
        out.append(v * env)
    return out


def upright_bass(midi, dur=1.2):
    """Tiếng upright bass trầm ấm (không ù, tắt gọn)."""
    f = midi_hz(midi)
    n = int(SR * dur)
    atk = max(1, int(0.015 * SR))
    out = []
    for i in range(n):
        t = i / SR
        env = min(1.0, i / atk)
        v = (
            math.sin(2 * math.pi * f * t) * math.exp(-2.6 * t)
            + 0.35 * math.sin(2 * math.pi * (2 * f) * t) * math.exp(-5.0 * t)
        )
        if i > n - 500:
            env *= (n - i) / 500.0
        out.append(v * env)
    return out


# ---------------- Nhạc nền Jazz Piano + Upright Bass (65 giây) ----------------
# Vòng hòa âm Fmaj7 -> Dm7 -> Gm7 -> C9 (ấm, lịch lãm kiểu 1936)
CHORDS = [
    (41, [53, 57, 60, 64], [69, 72, 74, 76]),  # Fmaj7 (bass F2)
    (38, [50, 57, 60, 65], [69, 72, 77, 74]),  # Dm7   (bass D2)
    (43, [55, 58, 62, 65], [70, 74, 77, 72]),  # Gm7   (bass G2)
    (36, [52, 58, 62, 67], [69, 72, 74, 67]),  # C9    (bass C2)
]
DUR = 65.0
music = [0.0] * int(SR * DUR)
bar_sec = 2.8  # nhịp chậm rãi (~85 BPM, 4 phách/ô)
beat = bar_sec / 4.0

bar = 0
t = 0.0
while t < DUR - 2.0:
    bass_root, voicing, mel_pool = CHORDS[bar % len(CHORDS)]
    # Phách 1: bass + rải hợp âm piano rất nhẹ
    mix_into(music, upright_bass(bass_root, 1.5), t, 0.72)
    for j, m in enumerate(voicing):
        mix_into(music, piano_note(m, 2.5, bright=0.75), t + j * 0.035, 0.28)
    # Phách 2.5: bass bước nhẹ lên bậc 5
    mix_into(music, upright_bass(bass_root + 7, 1.0), t + 2.0 * beat, 0.50)
    # Phách 3: đệm hợp âm ngắn nhẹ
    for j, m in enumerate(voicing[1:]):
        mix_into(music, piano_note(m, 1.3, bright=0.6), t + 2.5 * beat + j * 0.02, 0.18)
    # Giai điệu thưa thoáng ở tay phải (2-3 nốt mỗi ô nhịp)
    m1 = mel_pool[bar % len(mel_pool)]
    m2 = mel_pool[(bar + 1) % len(mel_pool)]
    mix_into(music, piano_note(m1, 1.9, bright=0.95), t + 0.5 * beat, 0.34)
    if bar % 2 == 0:
        mix_into(music, piano_note(m2, 1.6, bright=0.85), t + 2.0 * beat, 0.28)
    else:
        mix_into(music, piano_note(m2, 1.5, bright=0.85), t + 3.0 * beat, 0.26)
    t += bar_sec
    bar += 1

music = music[: int(SR * DUR)]
for i in range(int(SR * 1.2)):
    music[i] *= i / (SR * 1.2)
for i in range(int(SR * 2.0)):
    music[-1 - i] *= i / (SR * 2.0)
write("music.wav", music, 0.62)


# ---------------- Tiếng mở màn (open.wav) ----------------
op = [0.0] * int(SR * 0.9)
mix_into(op, piano_note(69, 0.85, bright=1.0), 0.0, 0.6)
mix_into(op, piano_note(76, 0.85, bright=0.9), 0.07, 0.5)
write("open.wav", op, 0.65)


# ---------------- Tiếng máy chữ 1936 (type.wav) ----------------
tp = [0.0] * int(SR * 0.45)
for k, at in enumerate([0.0, 0.085, 0.165, 0.26]):
    click_n = int(SR * 0.05)
    click = []
    for i in range(click_n):
        x = i / SR
        v = (
            math.sin(2 * math.pi * (1650 + k * 90) * x) * math.exp(-110 * x) * 0.65
            + math.sin(2 * math.pi * 240 * x) * math.exp(-90 * x) * 0.4
            + rnd.uniform(-1, 1) * math.exp(-160 * x) * 0.45
        )
        click.append(v)
    mix_into(tp, click, at, 0.75)
write("type.wav", tp, 0.75)


# ---------------- Tiếng lật trang / lật thẻ / chuyển cảnh ----------------
def swish(dur, color=0.86, peak_at=0.35):
    out, lp = [], 0.0
    n = int(SR * dur)
    for i in range(n):
        x = i / n
        env = (x / peak_at) if x < peak_at else (1.0 - x) / (1.0 - peak_at)
        lp = color * lp + (1.0 - color) * rnd.uniform(-1, 1)
        hi = rnd.uniform(-1, 1) - lp
        v = (0.55 * hi + 0.45 * lp) * (env ** 1.6)
        if i < 200:
            v *= i / 200.0
        if i > n - 200:
            v *= (n - i) / 200.0
        out.append(v)
    return out


write("page.wav", swish(0.45, 0.89, 0.35), 0.58)
write("card.wav", swish(0.18, 0.80, 0.28), 0.58)
write("whoosh.wav", swish(0.42, 0.94, 0.42), 0.55)

print("ok", sorted(p.name for p in OUT.iterdir()))
