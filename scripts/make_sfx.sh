#!/bin/zsh
# Tạo toàn bộ tiếng động + nhạc nền bằng ffmpeg (tự tổng hợp, không dùng file bên ngoài)
set -e
cd "${0:a:h}/../public/sfx"
F() { ffmpeg -y -v error "$@"; }

# Chuông nhà thờ: các hoạ âm không điều hoà, tắt dần
F -f lavfi -i "aevalsrc='0.5*sin(2*PI*110*t)*exp(-0.9*t)+0.35*sin(2*PI*220.6*t)*exp(-1.3*t)+0.3*sin(2*PI*264*t)*exp(-1.6*t)+0.22*sin(2*PI*330.9*t)*exp(-2*t)+0.15*sin(2*PI*440*t)*exp(-2.6*t)+0.1*sin(2*PI*587*t)*exp(-3.5*t):s=44100:d=5'" \
  -af "aecho=0.8:0.7:120|260:0.35|0.2,volume=1.6,afade=t=in:d=0.005" -ac 2 bell.wav

# Tiếng đục đá: nhiễu dải cao, nhấp từng nhát
F -f lavfi -i "anoisesrc=c=white:a=0.6:d=2.4" -af "bandpass=f=2600:width_type=h:w=1800,volume='if(lt(mod(t,0.3),0.07),1.4,0.15)':eval=frame,afade=t=out:st=1.9:d=0.5" -ac 2 chisel.wav

# Gió: nhiễu nâu lọc thấp, lên xuống chậm
F -f lavfi -i "anoisesrc=c=brown:a=0.5:d=8" -af "lowpass=f=500,tremolo=f=0.25:d=0.6,afade=t=in:d=1.5,afade=t=out:st=6:d=2" -ac 2 wind.wav

# Whoosh: nhiễu hồng quét tần số, to nhỏ hình chuông
F -f lavfi -i "anoisesrc=c=pink:a=0.8:d=0.7" -af "highpass=f=300,lowpass=f=4000,volume='sin(PI*t/0.7)^2':eval=frame" -ac 2 whoosh.wav

# Lửa: nền gầm thấp + tiếng lách tách ngẫu nhiên
F -f lavfi -i "anoisesrc=c=brown:a=0.4:d=6" -f lavfi -i "anoisesrc=c=white:a=1:d=6" \
  -filter_complex "[0]lowpass=f=300,volume=0.9[rumble];[1]highpass=f=1500,volume='if(lt(random(0),0.03),1.2,0)':eval=frame[crack];[rumble][crack]amix=inputs=2:normalize=0,afade=t=in:d=0.8,afade=t=out:st=4.8:d=1.2" -ac 2 fire.wav

# "Ting" ở nút mua
F -f lavfi -i "aevalsrc='0.5*sin(2*PI*1568*t)*exp(-6*t)+0.3*sin(2*PI*2349*t)*exp(-8*t):s=44100:d=1.2'" -ac 2 ting.wav

# Nhạc nền: hợp âm organ Rê thứ -> Si giáng -> Fa -> La, mỗi hợp âm 8 giây, tremolo nhẹ
chord() { # $1..$4 tần số, $5 file
  F -f lavfi -i "aevalsrc='0.18*sin(2*PI*$1*t)+0.12*sin(2*PI*$2*t)+0.12*sin(2*PI*$3*t)+0.1*sin(2*PI*$4*t)+0.05*sin(2*PI*$1*2*t)+0.03*sin(2*PI*$2*3*t):s=44100:d=8'" \
    -af "tremolo=f=4.5:d=0.08,afade=t=in:d=1.2,afade=t=out:st=6.6:d=1.4" -ac 2 $5
}
# Rê thứ -> Si giáng -> Fa -> La, lặp 2 vòng (~57 giây); fade-out làm trong Remotion
chord 73.42 146.83 174.61 220.00 c1.wav   # Dm
chord 58.27 116.54 146.83 174.61 c2.wav   # Bb
chord 87.31 130.81 174.61 220.00 c3.wav   # F
chord 55.00 110.00 138.59 164.81 c4.wav   # A
F -i c1.wav -i c2.wav -i c3.wav -i c4.wav -i c1.wav -i c2.wav -i c3.wav -i c4.wav -filter_complex \
  "[1]adelay=7000|7000[b];[2]adelay=14000|14000[c];[3]adelay=21000|21000[d];[4]adelay=28000|28000[e];[5]adelay=35000|35000[g];[6]adelay=42000|42000[h];[7]adelay=49000|49000[i];[0][b][c][d][e][g][h][i]amix=inputs=8:normalize=0:duration=longest,lowpass=f=1800,aecho=0.8:0.6:300|600:0.3|0.2,volume=1.3" music.wav
rm c1.wav c2.wav c3.wav c4.wav
ls -la

# Chuẩn hoá đỉnh về -3 dB để trộn trong Remotion bằng volume <= 1
for f in bell chisel fire ting whoosh wind; do
  peak=$(ffmpeg -v info -i $f.wav -af volumedetect -f null - 2>&1 | awk '/max_volume/{print $5}')
  F -i $f.wav -af "volume=$(( -3 - peak ))dB" tmp.wav && mv tmp.wav $f.wav
done
