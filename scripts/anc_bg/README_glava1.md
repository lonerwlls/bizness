# Фоны главы 1 («Погибший брат зовёт тебя из леса»)
1. `python3 mk.py` — из `camp.py` делает `scene.py` (ракурсы: camp, fire, forest, edge, day, river).
2. `bash all.sh` — пламя и все ракурсы (~40 мин на 4 ядрах), результат в `out/bg/s_*.png`.
3. `grade.py SHOT …` — цвет, туман, небо; `flame_loop.py` — петля огня; `water.py` — петля реки.
Готовое лежит в `public/anc/brat/{bg,flame,water}`. Ролик: `bash scripts/brat_render.sh out/x.mp4`.
