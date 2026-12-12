"""Tạo giọng đọc từng câu bằng edge-tts và ghi timeline (thời lượng mỗi câu) ra JSON.
`say` = chữ gửi cho TTS (viết phiên âm để đọc đúng), `sub` = chữ hiện trên phụ đề."""
import hashlib, json, shutil, subprocess, sys, time
from pathlib import Path

VOICE = "vi-VN-NamMinhNeural"
RATE = sys.argv[1] if len(sys.argv) > 1 else "+0%"
PITCH = "-4Hz"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "vo"

LINES = [
  # scene, say, sub
  (1, "Vích-to Huy-gô từng thấy một chữ Hy Lạp,", "Victor Hugo từng thấy một chữ Hy Lạp"),
  (1, "khắc trên vách tháp Nhà thờ Đức Bà Pa-ri.", "khắc trên vách tháp Nhà thờ Đức Bà Paris"),
  (2, "A-nan-kê.", "ANANKÊ"),
  (2, "Nghĩa là: định mệnh.", "Nghĩa là: định mệnh"),
  (3, "Từ một chữ ấy, ông viết nên câu chuyện", "Từ một chữ ấy, ông viết nên câu chuyện"),
  (3, "về ba người đàn ông cùng yêu một cô gái.", "về ba người đàn ông cùng yêu một cô gái"),
  (4, "Một người yêu bằng cả trái tim.", "Một người yêu bằng cả trái tim"),
  (4, "Một người yêu đến hoá điên.", "Một người yêu đến hoá điên"),
  (4, "Và một người, chỉ yêu cho vui.", "Và một người… chỉ yêu cho vui"),
  (4, "Còn nàng, lại trao trái tim cho người sai.", "Còn nàng… lại trao trái tim cho người sai"),
  (5, "Năm hai nghìn không trăm mười chín, khi nhà thờ bốc cháy,", "Năm 2019, khi nhà thờ bốc cháy"),
  (5, "cuốn tiểu thuyết gần hai trăm tuổi này", "cuốn tiểu thuyết gần 200 tuổi này"),
  (5, "lập tức đứng đầu bảng bán chạy tại Pháp.", "lập tức đứng đầu bảng bán chạy tại Pháp"),
  (6, "Bản bìa cứng gần bảy trăm trang,", "Bản bìa cứng gần 700 trang"),
  (6, "dịch giả Nguyễn Hoài Giang.", "dịch giả Nguyễn Hoài Giang"),
  (7, "Bấm giỏ hàng góc trái màn hình để nhận giá tốt,", "Bấm giỏ hàng góc trái màn hình để nhận giá tốt"),
  (7, "và tự tìm xem định mệnh đã chọn ai.", "và tự tìm xem định mệnh đã chọn ai"),
]

# edge-tts: dùng lệnh `edge-tts` nếu có trên PATH, nếu không thì gọi qua Python (`python -m edge_tts`, hay gặp trên Windows)
EDGE = [shutil.which("edge-tts")] if shutil.which("edge-tts") else [sys.executable, "-m", "edge_tts"]

def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)]).decode())

# Tuỳ chọn: tham số thứ 2 = file cấu hình JSON của một cuốn sách (voice, pitch, out, lines)
if len(sys.argv) > 2:
    cfg = json.loads(Path(sys.argv[2]).read_text())
    VOICE, PITCH, OUT = cfg["voice"], cfg.get("pitch", PITCH), ROOT / cfg["out"]
    LINES = [tuple(l) for l in cfg["lines"]]
OUT.mkdir(parents=True, exist_ok=True)
items, total = [], 0.0
for i, (scene, say, sub) in enumerate(LINES):
    key = hashlib.sha1(f"{VOICE}|{RATE}|{PITCH}|{say}".encode()).hexdigest()[:10]
    f = OUT / f"tts-{key}.mp3"
    if f.exists() and f.stat().st_size < 1000:
        f.unlink()  # file tải dở từ lần lỗi trước
    if f.exists():
        d = dur(f); total += d
        items.append({"scene": scene, "file": f"vo/{f.name}", "sub": sub, "duration": round(d,3)})
        continue
    for attempt in range(4):  # dịch vụ thỉnh thoảng lỗi mạng tạm thời -> thử lại
        r = subprocess.run([*EDGE,"--voice",VOICE,f"--rate={RATE}",f"--pitch={PITCH}","--text",say,"--write-media",str(f)],capture_output=True)
        if r.returncode == 0 and f.exists() and f.stat().st_size > 1000: break
        f.unlink(missing_ok=True)
        time.sleep(2 + attempt * 3)
    else:
        sys.exit(f"edge-tts lỗi ở câu {i}: {r.stderr.decode()[-300:]}")
    d = dur(f); total += d
    items.append({"scene": scene, "file": f"vo/{f.name}", "sub": sub, "duration": round(d,3)})
(OUT / "timeline.json").write_text(json.dumps(items, ensure_ascii=False, indent=1))
for it in items: print(f'{it["scene"]} {it["duration"]:5.2f}s  {it["sub"]}')
print(f"Tổng giọng đọc: {total:.2f}s")
