# Фоны для «древних людей»
Blender (Cycles, процессор). Модели и текстуры — Poly Haven, лицензия CC0 (можно в коммерции, без указания автора).
1. `mkdir -p /opt/bl && cd /opt/bl && uv venv --python 3.13 v && uv pip install --python v/bin/python bpy==5.2.6 pillow scipy --extra-index-url https://download.blender.org/pypi/`
2. `python3 -I scripts/anc_bg/fetch.py go island_tree_01 island_tree_02 tree_small_02 searsia_lucida grass_medium_01 grass_medium_02 fern_02 namaqualand_boulder_02 namaqualand_boulder_05 namaqualand_boulders_01 namaqualand_cliff_01 namaqualand_cliff_02 dry_branches_medium_01 dead_tree_trunk_02 wild_rooibos_bush satara_night_no_lamps:2k forest_leaves_02:2k`
3. `DEPTH=1 /opt/bl/v/bin/python scripts/anc_bg/camp.py $PWD/out/bg/camp.png 100 40` — около 10 минут в фоне (черновик: `33 20`, ~1 мин).
4. `/opt/bl/v/bin/python scripts/anc_bg/styles.py camp.png camp_depth.png outdir` (полные пути) — 4 стиля: photo, oil, pencil, mist.
Свет на героях — компонент `Lit` в `src/kepka/index.tsx`.
