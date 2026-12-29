#!/bin/bash
# the remaining languages, two at a time; a language that failed is tried once more
cd /home/claude/v90/store2; : > out/all.txt
run(){ timeout 420 ./one.sh $1; grep -q "^DONE" out/log_$1.txt || { sleep 3; timeout 420 ./one.sh $1; }; tail -n 1 out/log_$1.txt | cut -c1-100 >> out/all.txt; }; export -f run
echo ${*:-en zh-Hans zh-Hant es fr it pt-BR pt-PT nl ru uk pl cs sk hu ro hr sl el tr da sv nb fi ca he ur hi bn gu kn ml mr or pa te vi id ms de} | tr ' ' '\n' | xargs -P 2 -I{} bash -c 'run {}'
echo ALLDONE >> out/all.txt
