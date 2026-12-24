# фоны «spur»: bash scripts/anc_bg/alb_all.sh d|f сцены… (d — черновик 33% 16, f — чистовик 100% 48)
cd /home/user/bizness; M=$1; shift; [ $M = d ] && A="33 16" || A="100 32"; mkdir -p out/al/$M; export TH=2 A M
printf "%s\n" "$@" | xargs -P 2 -I{} sh -c 'SHOT={} /opt/bl/v/bin/python scripts/anc_bg/alb.py $PWD/out/al/$M/{}.png $A > out/al/$M/{}.log 2>&1; echo {} $(date +%T) $(grep -E "Error|error" out/al/$M/{}.log | head -3)'
