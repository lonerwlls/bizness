# Шоурил портфолио: нарезка лучших моментов работ, склейки строго в бит музыки.
# Запуск: python3 build_reel.py  ->  web/reel.mp4
import subprocess, os

FPS = 30
BEAT = 0.41796          # период доли трека "Winning the Race" (143.6 уд/мин)
MUSIC_START = 12.028    # сильная доля, с которой начинается шоурил
MUSIC = "src/music_winning_the_race.ogg"

# (работа, секунда начала, сколько долей длится кусок)
CLIPS = [
    ("w1", 0.0, 4),    # «НЕ ПОКУПАЙ»
    ("w6", 0.3, 4),    # «Наверное…» — кино, розовый титр
    ("w2", 2.9, 4),    # краситель на зубах
    ("w5", 18.2, 4),   # вид сверху «этот формат»
    ("w1", 21.2, 4),   # iPhone 20
    ("w7", 3.5, 4),    # карточки «самый популярный эффект»
    ("w10", 2.7, 4),   # Black Magic Camera, текст дугой
    ("w3", 10.6, 4),   # «Первый закон Ньютона»
    ("w9", 0.6, 4),    # «Определяем тип… за руль»
    ("w12", 4.4, 4),   # танцы / зал — перебивки
    ("w5", 21.5, 4),   # доска с уроками
    ("w8", 0.3, 4),    # «Как монтировать быстрее»
    ("w13", 10.0, 4),   # «смущайся, красней… НО ДЕЛАЙ»
    ("w1", 17.5, 4),   # стопка чехлов
    ("w7", 18.0, 4),   # 3D-карточки
    ("w11", 0.2, 4),   # slow-life
    ("w2", 13.95, 2),  # анимация зуба
    ("w4", 0.0, 2),    # «Музыка для монтажа»
    ("w6", 15.22, 4, 0.85),  # «Начать делать.» — финал (1,1 с, потом стоп-кадр)
]

os.makedirs("build", exist_ok=True)
os.makedirs("web", exist_ok=True)
parts, acc = [], 0
for i, (w, start, beats, *hold) in enumerate(CLIPS):
    a = round(acc * BEAT * FPS)
    acc += beats
    n = round(acc * BEAT * FPS) - a          # кадров в куске (без накопления ошибки)
    out = f"build/c{i:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-i", f"src/{w}.mp4",
        "-frames:v", str(n), "-an",
        "-vf", f"fps={FPS},scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1"
              + (f",trim=duration={hold[0]},tpad=stop_mode=clone:stop=-1" if hold else ""),
        "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", out], check=True)
    parts.append(out)

total = round(acc * BEAT * FPS) / FPS
with open("build/list.txt", "w") as f:
    f.writelines(f"file '{os.path.basename(p)}'\n" for p in parts)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "build/list.txt",
    "-ss", str(MUSIC_START), "-i", MUSIC,
    "-filter_complex", f"[1:a]atrim=0:{total},afade=t=out:st={total-1.2}:d=1.2,loudnorm=I=-12:TP=-1[a]",
    "-vf", f"fade=t=out:st={total-0.4}:d=0.4", "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "23", "-preset", "slow",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
    "-t", str(total), "web/reel.mp4"], check=True)
print("reel", total, "s")
