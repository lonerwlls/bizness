# чистовой рендер всех фонов Анд: 2 процесса по 2 потока; готовые пропускает
cd /home/user/bizness; mkdir -p out/an/f; export TH=2
printf "%s\n" ${@:-lake camp campnight bluedawn crag herd storm hail dusk spring passdawn passday grave dig} | xargs -P 2 -I{} sh -c '[ -f out/an/f/{}_depth.png ] || SHOT={} /opt/bl/v/bin/python scripts/anc_bg/andes.py $PWD/out/an/f/{}.png 100 48 > out/an/f/{}.log 2>&1; echo {} $(date +%T)'
