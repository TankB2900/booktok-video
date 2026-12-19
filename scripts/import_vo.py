"""Nhận giọng đọc do người dùng tự dựng (VieNeu-TTS, thu âm…) và ghi timeline.json cho Remotion.

Dùng:  python3 -I scripts/import_vo.py books/<slug>/lines.json <file âm thanh…> [--tempo 1.0]

Số file âm thanh có thể là:
  • 1 file cho cả bài            → tự cắt thành từng câu theo khoảng lặng
  • bằng số cảnh (theo thứ tự)   → mỗi file được cắt thành các câu của cảnh đó
  • bằng số câu (theo thứ tự)    → mỗi file là một câu
lines.json = {"out": "public/<code>/vo", "lines": [[cảnh, chữ để đọc, chữ phụ đề], …]}
Kết quả: <out>/line-01.wav… và <out>/timeline.json (cùng định dạng với make_vo.py + process_vo.py)."""
import array, json, math, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SR, HOP = 16000, 160          # phân tích ở 16 kHz, mỗi bước 10 ms
MIN_GAP = 6                   # khoảng lặng từ 60 ms trở lên mới tính là chỗ có thể cắt
PAD = 0.08                    # chừa 80 ms quanh mỗi câu để không cụt phụ âm đầu/cuối


def speech_gaps(path):
    """Trả về (đầu, cuối) phần có tiếng và danh sách khoảng lặng (bắt đầu, kết thúc) ở giữa, tính bằng giây."""
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
    x = array.array("h", raw[: len(raw) // 2 * 2])
    if sys.byteorder == "big":
        x.byteswap()
    rms = [math.sqrt(sum(s * s for s in x[i:i + HOP]) / HOP) for i in range(0, len(x) - HOP + 1, HOP)]
    if not rms or max(rms) < 30:
        sys.exit(f"File không có tiếng: {path}")
    loud = sorted(rms)[int(len(rms) * 0.95)]
    thr = loud * 10 ** (-32 / 20)
    voiced = [i for i, r in enumerate(rms) if r > thr]
    gaps = [(a + 1, b) for a, b in zip(voiced, voiced[1:]) if b - a - 1 >= MIN_GAP]
    return voiced[0] / 100, (voiced[-1] + 1) / 100, [(a / 100, b / 100) for a, b in gaps]


def weight(say):
    """Độ dài tương đối của câu: số âm tiết + phần nghỉ ở dấu câu giữa câu."""
    words = re.findall(r"\w+", say)
    return sum(2 * len(w) - 1 if w.isdigit() else 1 for w in words) + 0.8 * len(re.findall(r"[,.:;…?!–—]+(?=\s)", say))


def split(path, says):
    """Chọn len(says)-1 khoảng lặng để cắt: ưu tiên khoảng lặng dài và độ dài câu khớp với số âm tiết."""
    start, end, gaps = speech_gaps(path)
    n = len(says)
    if len(gaps) < n - 1:
        sys.exit(f"{Path(path).name}: chỉ thấy {len(gaps)} khoảng lặng, cần ít nhất {n - 1} để cắt thành {n} câu. "
                 "Nhờ người dùng xuất mỗi câu hoặc mỗi cảnh một file, hoặc gộp bớt câu trong lines.json.")
    w = [weight(s) for s in says]
    pause = sum(sorted((b - a for a, b in gaps), reverse=True)[: n - 1])
    rate = (end - start - pause) / sum(w)
    longest = max([b - a for a, b in gaps], default=1)
    # quy hoạch động: best[j] = (chi phí, các khoảng lặng đã chọn) khi câu thứ i kết thúc ở khoảng lặng j
    best = {-1: (0.0, [])}
    for i in range(n):
        nxt = {}
        for j in ([len(gaps)] if i == n - 1 else range(i, len(gaps) - (n - 2 - i))):
            e = end if j == len(gaps) else gaps[j][0]
            for k, (cost, path_) in best.items():
                if k >= j:
                    continue
                d = e - (start if k < 0 else gaps[k][1])
                c = cost + 4 * math.log(max(d, 0.05) / (w[i] * rate)) ** 2
                if j < len(gaps):
                    c += 1.5 * (1 - (gaps[j][1] - gaps[j][0]) / longest)
                if j not in nxt or c < nxt[j][0]:
                    nxt[j] = (c, path_ + [j])
        best = nxt
    cuts = best[len(gaps)][1][:-1]
    segs, prev_end, prev_gap = [], start, start
    for j in cuts + [None]:
        a, b = gaps[j] if j is not None else (end, end + 2 * PAD)
        # chừa PAD hai bên, nhưng không lấn quá nửa khoảng lặng
        segs.append((max(0, prev_end - min(PAD, prev_gap / 2)), a + min(PAD, (b - a) / 2)))
        prev_end, prev_gap = b, b - a
    return segs


def main():
    args, tempo = sys.argv[1:], 1.0
    if "--tempo" in args:
        i = args.index("--tempo")
        tempo = float(args[i + 1])
        del args[i:i + 2]
    if len(args) < 2:
        sys.exit(__doc__)
    cfg = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    lines, files, out = cfg["lines"], [Path(a) for a in args[1:]], ROOT / cfg["out"]
    for p in files:
        if not p.is_file():
            sys.exit(f"Không thấy file: {p}")
    scenes = list(dict.fromkeys(l[0] for l in lines))
    if len(files) == len(lines):
        groups = [[l] for l in lines]
    elif len(files) == len(scenes):
        groups = [[l for l in lines if l[0] == s] for s in scenes]
    elif len(files) == 1:
        groups = [lines]
    else:
        sys.exit(f"Có {len(files)} file nhưng kịch bản có {len(lines)} câu / {len(scenes)} cảnh. Cần 1 file, hoặc đủ số cảnh, hoặc đủ số câu.")

    plan = []  # tính xong hết rồi mới ghi, để lỗi giữa chừng không làm hỏng bản cũ
    for p, g in zip(files, groups):
        plan += [(p, l, s) for l, s in zip(g, split(p, [l[1] for l in g]))]
    # tốc độ đọc trung bình của cả bài → độ dài ước tính từng câu
    rate = sum(b - a for _, _, (a, b) in plan) / sum(weight(l[1]) for l in lines)

    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("line-*.wav"):
        old.unlink()
    items, warn = [], 0
    for i, (p, (scene, say, sub), (a, b)) in enumerate(plan, 1):
        dst = out / f"line-{i:02d}.wav"
        d, want = b - a, rate * weight(say)
        fade = f"afade=t=in:d=0.01,afade=t=out:st={max(0, d - 0.02):.3f}:d=0.02"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(p), "-af",
                        f"atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,{fade},atempo={tempo}", "-ar", "44100", "-ac", "2", str(dst)], check=True)
        real = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(dst)]).decode())
        items.append({"scene": scene, "file": f"vo/{dst.name}", "sub": sub, "duration": round(real, 3)})
        odd = not 0.6 < d / want < 1.6
        warn += odd
        print(f"{'⚠' if odd else ' '} {i:2d} cảnh {scene}  {p.name} {a:6.2f}–{b:6.2f}s  dài {real:5.2f}s (ước tính {want / tempo:4.1f}s)  {sub}")
    (out / "timeline.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Tổng giọng đọc: {sum(i['duration'] for i in items):.2f}s (tempo {tempo})")
    if warn:
        print(f"⚠ {warn} câu dài/ngắn bất thường: có thể cắt sai chỗ hoặc lời đọc khác kịch bản. Kiểm tra trước khi dựng.")


main()
