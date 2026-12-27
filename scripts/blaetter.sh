#!/bin/bash
# bash scripts/blaetter.sh <папка с jpg> <итог без .jpg> — листы 3x4
D="$1"; ls "$D"/*.jpg | sort | awk '{print "file \x27" $0 "\x27\nduration 1"}' > /tmp/bl.txt
ffmpeg -v error -y -f concat -safe 0 -i /tmp/bl.txt -vf "scale=640:360,tile=3x4:padding=4" -fps_mode passthrough "$2_%02d.jpg"
