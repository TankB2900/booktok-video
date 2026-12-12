"""Tổng hợp âm thanh cho video "Căn Duyên Tiền Định" bằng Python thuần (không cần thư viện ngoài).
- music.wav : giai điệu ngũ cung kiểu đàn tranh (Karplus-Strong) + nốt trầm, ~60 giây
- gliss.wav  : tiếng đàn tranh rải mở đầu video
- stamp.wav  : tiếng đóng dấu "cộp"
- page.wav   : lật trang
- flip.wav   : lật thẻ (ngắn)
- chime.wav  : chuông gió
Dùng: python3 -I scripts/synth_cdtd.py"""
import math, random, struct, wave
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "cdtd" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rnd = random.Random(7)


def write(name, samples, peak=0.7):
    m = max(1e-9, max(abs(s) for s in samples))
    g = peak / m
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * g)) * 32767)) for s in samples))


def pluck(freq, dur, bright=0.5, decay=0.996):
    """Karplus-Strong: dây gảy"""
    n = max(2, int(SR / freq))
    buf = [rnd.uniform(-1, 1) for _ in range(n)]
    # làm mềm tiếng gảy đầu
    for _ in range(int(3 * (1 - bright))):
        buf = [(buf[i] + buf[i - 1]) / 2 for i in range(n)]
    out = []
    for i in range(int(SR * dur)):
        j = i % n
        v = buf[j]
        out.append(v)
        buf[j] = decay * 0.5 * (buf[j] + buf[(j + 1) % n])
    return out


def mix_into(track, snd, at, gain=1.0):
    s = int(at * SR)
    if s + len(snd) > len(track):
        track.extend([0.0] * (s + len(snd) - len(track)))
    for i, v in enumerate(snd):
        track[s + i] += v * gain


# ---------------- Nhạc nền ngũ cung ----------------
def note(midi):
    return 440 * 2 ** ((midi - 69) / 12)

# Thang Bắc: C D F G A (hò, xự, xang, xê, cống)
SCALE = [60, 62, 65, 67, 69, 72, 74, 77, 79]
DUR = 60.0
music = [0.0] * int(SR * DUR)
beat = 0.62
t, idx = 0.4, 4
phrase = 0
while t < DUR - 2:
    # mỗi câu nhạc 8 nhịp, có chỗ nghỉ để thoáng
    for k in range(8):
        if rnd.random() < 0.18 and k not in (0, 7):
            t += beat
            continue
        idx = max(0, min(len(SCALE) - 1, idx + rnd.choice([-2, -1, -1, 1, 1, 2, 0])))
        f = note(SCALE[idx])
        mix_into(music, pluck(f, 2.2, bright=0.6, decay=0.9965), t, 0.55)
        # nốt luyến (vê) ở cuối câu
        if k == 7:
            for r in range(3):
                mix_into(music, pluck(f, 1.2, bright=0.4, decay=0.993), t + 0.12 * (r + 1), 0.25)
        t += beat * (2 if k == 7 else 1)
    # nốt trầm giữ nền
    mix_into(music, pluck(note(SCALE[0] - 12 if phrase % 2 == 0 else SCALE[3] - 24), 4.5, bright=0.2, decay=0.9985), t - beat * 9, 0.6)
    phrase += 1
    t += beat
music = music[: int(SR * DUR)]
# fade đầu
for i in range(int(SR * 1.5)):
    music[i] *= i / (SR * 1.5)
write("music.wav", music, 0.6)

# ---------------- Đóng dấu ----------------
st = []
for i in range(int(SR * 0.6)):
    x = i / SR
    v = math.sin(2 * math.pi * 70 * x) * math.exp(-14 * x) * 1.0
    v += math.sin(2 * math.pi * 140 * x) * math.exp(-22 * x) * 0.4
    v += rnd.uniform(-1, 1) * math.exp(-60 * x) * 0.5
    st.append(v)
write("stamp.wav", st, 0.9)

# ---------------- Lật trang / lật thẻ ----------------
def swish(dur, color=0.85, peak_at=0.4):
    out, lp = [], 0.0
    for i in range(int(SR * dur)):
        x = i / (SR * dur)
        env = (x / peak_at) if x < peak_at else (1 - x) / (1 - peak_at)
        lp = color * lp + (1 - color) * rnd.uniform(-1, 1)
        hi = rnd.uniform(-1, 1) - lp
        out.append((0.6 * hi + 0.4 * lp) * env ** 1.5 * (1 + 0.5 * math.sin(i / 180)))
    return out
write("page.wav", swish(0.55, 0.9, 0.35), 0.6)
write("flip.wav", swish(0.22, 0.8, 0.3), 0.6)

# ---------------- Chuông gió ----------------
ch = [0.0] * int(SR * 3.5)
for k, (f, at) in enumerate([(2093, 0.0), (2637, 0.18), (3136, 0.33), (2349, 0.52), (3520, 0.7)]):
    snd = [math.sin(2 * math.pi * f * i / SR) * math.exp(-2.2 * i / SR) + 0.3 * math.sin(2 * math.pi * f * 2.76 * i / SR) * math.exp(-5 * i / SR) for i in range(int(SR * 2.6))]
    mix_into(ch, snd, at, 0.5)
write("chime.wav", ch, 0.6)
# ---------------- Đàn tranh rải (mở đầu) ----------------
grng = random.Random(23)
gl = [0.0] * int(SR * 3.5)
seq = [60, 62, 65, 67, 69, 72, 74, 77, 79, 81, 84]  # vuốt lên qua các dây ngũ cung
for k, m in enumerate(seq):
    rnd.seed(grng.random())
    mix_into(gl, pluck(note(m), 2.6, bright=0.7, decay=0.9968), 0.045 * k, 0.5 + 0.03 * k)
# nốt ngân cuối, có vê nhẹ
for r in range(4):
    mix_into(gl, pluck(note(72), 2.4, bright=0.5, decay=0.997), 0.62 + 0.1 * r, 0.6 if r == 0 else 0.25)
write("gliss.wav", gl, 0.7)

print("ok", sorted(p.name for p in OUT.iterdir()))
