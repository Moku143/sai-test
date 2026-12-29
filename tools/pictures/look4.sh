#!/bin/bash
# the changed parts of the four pictures, all languages, on a few sheets
cd /home/claude/v90/store2/out/new; mkdir -p ../look4; rm -f ../look4/*; i=0
for l in $(ls); do convert \( $l/5.jpg -crop 1320x790+0+0 +repage -resize 440x \) \( $l/6.jpg -crop 1320x790+0+0 +repage -resize 440x \) \( $l/7.jpg -crop 1320x790+0+0 +repage -resize 440x \) \( $l/10.jpg -crop 1320x680+0+0 +repage -resize 440x -background '#0c7a6e' -gravity north -extent 440x263 \) \( $l/10.jpg -crop 1320x560+0+2260 +repage -resize 440x -background '#0c7a6e' -gravity north -extent 440x263 \) +append -gravity southwest -pointsize 20 -fill red -annotate +4+2 "$l" ../look4/r_$l.jpg; done
cd ../look4; ls r_*.jpg | xargs -n 9 echo | while read a; do i=$((i+1)); convert $a -append s$i.jpg; done; ls s*.jpg
