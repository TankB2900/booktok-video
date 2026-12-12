"""Tổng hợp âm thanh cho video "Đồi Gió Hú" bằng Python thuần (không cần thư viện ngoài).
- music.wav : nhạc nền Rê thứ — lớp đàn dây (pad) chậm + piano thưa + nốt trầm, ~60 giây
- match.wav : tiếng quẹt diêm, bùng lửa ngắn (mở đầu)
- boom.wav  : tiếng trống trầm khi hiện tên sách
- knock.wav : ba tiếng gõ lên khung cửa sổ
- gust.wav  : một cơn gió ngắn (KHÔNG chạy nền liên tục)
- crack.wav : tiếng nứt khi hai cái tên tách đôi
Dùng: python3 -I scripts/synth_dgh.py"""
import math, random, struct, wave
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "dgh" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)
rnd = random.Random(11)
TAU = 2 * math.pi


def write(name, samples, peak=0.7):
    m = max(1e-9, max(abs(s) for s in samples))
    g = peak / m
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * g)) * 32767)) for s in samples))


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def add(buf, start_s, samples, gain=1.0):
    i0 = int(start_s * SR)
    for i, v in enumerate(samples):
        j = i0 + i
        if j >= len(buf):
            break
        buf[j] += v * gain


def lowpass(x, a):
    """lọc thông thấp một cực: a nhỏ = tối hơn"""
    out, y = [], 0.0
    for v in x:
        y += a * (v - y)
        out.append(y)
    return out


# ---------------- Nhạc nền ----------------
def pad_note(freq, dur, attack=1.4, release=1.6):
    """đàn dây: vài hoạ âm hơi lệch, vào chậm ra chậm, có rung nhẹ"""
    n = int(dur * SR)
    harm = [(1, 1.0), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06)]
    out = [0.0] * n
    for k, a in harm:
        for det in (-0.0025, 0.0025):
            f = freq * k * (1 + det)
            ph = rnd.random() * TAU
            w = TAU * f / SR
            for i in range(n):
                out[i] += a * math.sin(ph + w * i + 0.0025 * k * math.sin(TAU * 5.0 * i / SR))
    for i in range(n):
        t = i / SR
        env = min(1.0, t / attack) * min(1.0, (dur - t) / release)
        out[i] *= max(0.0, env)
    return out


def piano_note(freq, dur=3.2):
    n = int(dur * SR)
    harm = [(1, 1.0, 1.0), (2, 0.5, 1.6), (3, 0.25, 2.4), (4, 0.12, 3.2), (6, 0.05, 4.5)]
    out = [0.0] * n
    for k, a, dk in harm:
        w = TAU * freq * k / SR
        for i in range(n):
            t = i / SR
            out[i] += a * math.sin(w * i) * math.exp(-t * 1.4 * dk)
    for i in range(min(n, 120)):
        out[i] *= i / 120  # tránh tiếng tách ở đầu nốt
    return out


def music():
    BAR = 4.0
    # Rê thứ → Si giáng → Fa → La (lặp) : u buồn, lãng mạn
    chords = [(50, [62, 65, 69]), (46, [62, 65, 70]), (41, [60, 65, 69]), (45, [61, 64, 69])]
    # giai điệu piano thưa (nốt MIDI, phách trong ô nhịp)
    melody = [
        [(74, 0), (72, 1.5), (69, 2.5)],
        [(70, 0), (69, 1.5), (65, 2.5)],
        [(69, 0), (72, 1), (77, 2.5)],
        [(76, 0), (73, 1.5), (69, 2.5)],
    ]
    total = 60.0
    buf = [0.0] * int(total * SR)
    bars = int(total / BAR)
    for b in range(bars):
        root, notes = chords[b % 4]
        t0 = b * BAR
        add(buf, t0, pad_note(hz(root - 12), BAR + 1.2, 1.0, 1.4), 0.30)  # nốt trầm
        for m in notes:
            add(buf, t0, pad_note(hz(m - 12), BAR + 1.2), 0.11)
        if b >= 1:  # piano vào từ ô nhịp thứ 2
            for m, beat in melody[b % 4]:
                add(buf, t0 + beat, piano_note(hz(m)), 0.16)
    # mở đầu và kết thúc mượt
    n = len(buf)
    for i in range(n):
        t = i / SR
        buf[i] *= min(1.0, t / 1.5) * min(1.0, (total - t) / 3.0)
    write("music.wav", buf, 0.6)


# ---------------- Tiếng động ----------------
def match():
    dur = 1.1
    n = int(dur * SR)
    x = []
    for i in range(n):
        t = i / SR
        strike = math.exp(-((t - 0.05) / 0.03) ** 2) * rnd.uniform(-1, 1)  # quẹt
        flare = (1 - math.exp(-max(0, t - 0.1) * 30)) * math.exp(-max(0, t - 0.1) * 3.2) * rnd.uniform(-1, 1) * (t > 0.1)
        x.append(strike * 1.0 + flare * 0.55)
    write("match.wav", lowpass(x, 0.35), 0.6)


def boom():
    dur = 2.2
    n = int(dur * SR)
    x = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        f = 34 + 40 * math.exp(-t * 6)
        ph += TAU * f / SR
        x.append(math.sin(ph) * math.exp(-t * 1.8) + 0.25 * math.exp(-t * 40) * rnd.uniform(-1, 1))
    write("boom.wav", lowpass(x, 0.2), 0.8)


def knock():
    dur = 1.2
    buf = [0.0] * int(dur * SR)
    for k, t0 in enumerate([0.0, 0.32, 0.64]):
        n = int(0.25 * SR)
        hit = []
        for i in range(n):
            t = i / SR
            hit.append((math.sin(TAU * 210 * t) * 0.8 + math.sin(TAU * 480 * t) * 0.3) * math.exp(-t * 28)
                       + 0.5 * math.exp(-t * 300) * rnd.uniform(-1, 1))
        add(buf, t0, hit, 1.0 - 0.15 * k)
    write("knock.wav", lowpass(buf, 0.5), 0.7)


def gust():
    dur = 2.0
    n = int(dur * SR)
    x = [rnd.uniform(-1, 1) for _ in range(n)]
    out, y = [], 0.0
    for i in range(n):
        t = i / SR
        a = 0.02 + 0.06 * math.sin(math.pi * t / dur)  # độ sáng tăng rồi giảm như gió lùa
        y += a * (x[i] - y)
        out.append(y * math.sin(math.pi * t / dur) ** 2)
    write("gust.wav", out, 0.55)


def crack():
    dur = 0.7
    buf = [0.0] * int(dur * SR)
    for k in range(9):
        t0 = 0.012 * k + rnd.uniform(0, 0.01)
        n = int(0.06 * SR)
        add(buf, t0, [math.exp(-i / SR * 90) * rnd.uniform(-1, 1) for i in range(n)], 1 - k * 0.08)
    tail = [0.4 * math.sin(TAU * 60 * i / SR) * math.exp(-i / SR * 6) for i in range(int(0.6 * SR))]
    add(buf, 0.0, tail)
    write("crack.wav", buf, 0.75)


if __name__ == "__main__":
    for fn in (match, boom, knock, gust, crack, music):
        fn()
        print("ok", fn.__name__)
