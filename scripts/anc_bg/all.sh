cd /home/user/bizness/out/bg
for p in 0 1 2 3; do /opt/bl/v/bin/python ../../scripts/anc_bg/flame.py $PWD/flame $p 4 > flame$p.log 2>&1 & done; wait; echo FLAME
for s in forest river edge day fire camp; do e=1.0; [ $s = day ] && e=0.35; [ $s = forest ] && e=1.3
SHOT=$s EXP=$e DEPTH=1 /opt/bl/v/bin/python ../../scripts/anc_bg/scene.py $PWD/s_$s.png 100 26 > s_$s.log 2>&1; echo $s $(date +%T); done
