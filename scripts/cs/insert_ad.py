# Вставка баннера в середину готового ролика: python3 scripts/cs/insert_ad.py <in.mp4> <секунда> <out.mp4> [баннер=ads/rubup.mp4] [цвет зелёного фона или -]
# Картинка замирает и темнеет, звук ролика молчит, баннер во всю ширину по центру, звук баннера сразу (без провала).
import sys, subprocess, os
src, X, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
BAN = sys.argv[4] if len(sys.argv) > 4 else "ads/rubup.mp4"; KEY = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] != "-" else None
def run(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
dur = lambda f: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
BL = dur(BAN); HOLD = BL + 0.15; D = dur(src); tmp = out + ".tmp"; os.makedirs(tmp, exist_ok=True)
run("-ss", f"{max(0, X - 0.04)}", "-i", src, "-frames:v", "1", f"{tmp}/last.png")
bk = f"colorkey={KEY}:0.09:0.04,despill=type=green:mix=0.6:expand=0," if KEY else ""
bw = 1766 if KEY else 1112
fc = (f"[0:v]trim=0:{X},setpts=PTS-STARTPTS[a];[0:v]trim={X}:{D},setpts=PTS-STARTPTS[b];"
      f"[2:v]loop=loop=-1:size=1,trim=duration={HOLD},setpts=N/30/TB,fps=30,eq=brightness=-0.22:saturation=0.6,boxblur=4:1[fz];"
      f"[1:v]format=rgba,{bk}scale={bw}:-2,fade=in:st=0:d=0.1:alpha=1,fade=out:st={BL - 0.15}:d=0.15:alpha=1[bn];"
      f"[fz][bn]overlay=(W-w)/2:(H-h)/2:eof_action=pass,format=yuv420p,setsar=1[f];[a]setsar=1[a1];[b]setsar=1[b1];[a1][f][b1]concat=n=3:v=1:a=0[v];"
      f"[0:a]atrim=0:{X},asetpts=PTS-STARTPTS[aa];[0:a]atrim={X}:{D},asetpts=PTS-STARTPTS,adelay={int((X + HOLD) * 1000)}:all=1[ab];"
      f"[1:a]volume=1.3,adelay={int(X * 1000)}:all=1[ad];[aa][ab][ad]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5,alimiter=limit=0.9[au]")
run("-i", src, "-i", BAN, "-i", f"{tmp}/last.png", "-filter_complex", fc, "-map", "[v]", "-map", "[au]", "-r", "30",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{D + HOLD}", out)
os.remove(f"{tmp}/last.png"); os.rmdir(tmp); print("ok", round(D + HOLD, 1))
