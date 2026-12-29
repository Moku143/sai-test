#!/bin/bash
# all pictures of one language: ./one.sh <lang>
cd /home/claude/v90/store2; L=$1; t0=$(date +%s); exec > out/log_$L.txt 2>&1
node cap_mark.js $L && node cap_diary2.js $L spread,phones,cover1 && node box3d.js out/cv_18_f_$L.jpg out/cv_18_s_$L.jpg out/diary3d_$L.png 30 -14 && node cap_cal.js $L cal,themes && node posters.js $L 1,2,3,4,5,6,7,8,9,10 && [ $(ls out/p/$L/{1,2,3,4,5,6,7,8,9,10}.jpg | wc -l) = 10 ] && echo "DONE $L $(( $(date +%s)-t0 )) s"
