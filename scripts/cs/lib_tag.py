# Библиотека кусков CS по теме: распознаём речь всей трансляции (стример + комментаторы) и ищем ключевые слова.
# python3 scripts/cs/lib_tag.py <a.wav> <vod_id> <смещение_сек> <out.json>
# Результат: [{"tag", "vod", "t" (сек в записи), "text"}] — потом по ним качаем 1080p-куски (scripts/cs/lib_fetch.py).
import sys, json, re, wave, numpy as np
from faster_whisper import WhisperModel
wav, vod, off, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
TAGS = {
 "bomb_plant": r"став(ит|ят|лю)\s*(бомб|пачк|с4|си ?четыре)|бомб[ау]? (стоит|поставил|постав)|установк[аи] (бомб|с4|си)|пачк[ау] (пошла|стоит|поставил)",
 "defuse": r"деф(уз|ьюз|ает|ай|ит)|раздеф|разминир|сапёр|китом|кита нет|без кита",
 "awp": r"\bавп|\bавик|\bслон|снайп|скоуп",
 "headshot": r"в голову|хэдшот|хедшот|ваншот|тапнул|тап в",
 "wallbang": r"через стен|прострел|прошил|сквозь",
 "knife": r"\bнож|ножом|ножик",
 "flash": r"флеш|флэш|ослеп",
 "smoke": r"\bсмок|смоки|дым",
 "molotov": r"молик|молотов|коктейл|горит",
 "clutch": r"клатч|один против|1 в [2345]|один в (два|три|четыре|пять)|1 на [2345]",
 "ace": r"\bэйс|\bейс|всех убил|пять (убийств|фрагов)",
 "deagle": r"дигл|дезерт|диглом",
 "pistol": r"глок|юсп|пистолет",
 "eco": r"\bэко\b|форс|сейв|сэйв|экономик",
 "ak": r"калаш|\bак\b|ак-47|акаш",
 "m4": r"\bэмка|м4|эм четыре|м-?ка",
}
m = WhisperModel("base", compute_type="int8", cpu_threads=4)
w = wave.open(wav); sr = w.getframerate(); n = w.getnframes(); CH = sr * 600
hits = []
for i in range(0, n, CH):
    w.setpos(i); a = np.frombuffer(w.readframes(min(CH, n - i)), np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(a, language="ru", vad_filter=True, beam_size=1)
    for sg in segs:
        txt = sg.text.lower()
        for tag, rx in TAGS.items():
            if re.search(rx, txt): hits.append({"tag": tag, "vod": vod, "t": round(off + i / sr + sg.start, 1), "text": sg.text.strip()})
    json.dump(hits, open(out, "w"), ensure_ascii=False, indent=0)
    print("done", round((i + CH) / sr / 60), "min", len(hits), flush=True)
