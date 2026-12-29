#!/bin/bash
# after all.sh: what changed while the languages were being made. Two at a time.
cd /home/claude/v90/store2; : > out/again.txt
full="ko en es it fr ta th ar he ur or pa"; label="zh-Hans zh-Hant ru uk pl cs sk hu hr sl el de"
one(){ L=$1; how=$2; exec > out/again_$L.txt 2>&1
 [ $L = ko -o $L = or -o $L = pa ] && { ./one.sh $L; tail -1 out/log_$L.txt | grep -q ^DONE && echo "OK $L whole" >> out/again.txt || echo "BAD $L" >> out/again.txt; return; }
 case $how in full) node cap_mark.js $L || node cap_mark.js $L;; label) ONLY=q node cap_mark.js $L || ONLY=q node cap_mark.js $L;; esac
 w=4,7,8,10; [ $L = uk ] && w=1,4,7,8,10; [ $L = ko -o $L = en ] && w=1,2,3,4,5,6,7,8,9,10
 case $L in ar|he|ur) w=4,6,7,8,10;; esac
 [ $L = fi ] && PAGE=v164.html node cap_diary2.js fi spread && w=5,$w
 node posters.js $L $w && echo "OK $L $how" >> out/again.txt || echo "BAD $L $how" >> out/again.txt; }; export -f one
all=$(ls out/p | grep -v '\.'); 
{ for l in $full; do echo "$l full"; done; for l in $label; do echo "$l label"; done; for l in $all; do case " $full $label " in *" $l "*) ;; *) echo "$l posters";; esac; done; } | xargs -P 2 -L 1 bash -c 'one $0 $1'
echo ALLAGAIN >> out/again.txt
