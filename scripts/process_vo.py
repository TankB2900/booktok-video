"""Cắt khoảng lặng đầu/cuối mỗi câu và tăng tốc nhẹ (giữ cao độ). Ghi lại timeline.json.
Dùng: python3 -I scripts/process_vo.py 1.12 [public/<sách>/vo]"""
import json, subprocess, sys
from pathlib import Path

TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
VO = Path(__file__).resolve().parent.parent / (sys.argv[2] if len(sys.argv) > 2 else "public/vo")
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"

tl = json.loads((VO / "timeline.json").read_text())
total = 0.0
for it in tl:
    src = VO / Path(it["file"]).with_suffix(".mp3").name
    out = src.with_suffix(".wav")
    subprocess.run(["ffmpeg","-y","-v","error","-i",str(src),"-af",f"{TRIM},atempo={TEMPO},apad=pad_dur=0.04","-ar","44100","-ac","2",str(out)],check=True)
    d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(out)]).decode())
    it["file"], it["duration"] = f"vo/{out.name}", round(d, 3)
    total += d
(VO / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1))
for it in tl: print(f'{it["scene"]} {it["duration"]:5.2f}s  {it["sub"]}')
print(f"Tổng giọng đọc: {total:.2f}s (tempo {TEMPO})")
