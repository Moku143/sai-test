#!/bin/bash
# LAB: v164 on the virtual iPhone: books through our own server, and the small letters of other languages
( sleep 1700; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh; setup
again(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U app.readwood.ios; sleep 2; start; step "h$n" "$(cat lab/sim/look.js);1" 1; }
start
lang(){ step "l$1" "(()=>{const s=localStorage;s.setItem('sai-lang','$1');s.setItem('sai-consent',JSON.stringify({v:3,lang:'$1',at:new Date().toISOString()}));for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4','rw-shelf149'])s.setItem(k,'1');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1; again; }
lang ko
step ver "[SAI_VER,SAI_APP,!!window.Capacitor]" 1
for b in 9788936434120 9788932917245 9784101010014 9781649374042 9780141439761 9791191114225 9788900000008; do step "k$b" "__look('$b')" 9; done
step s1 "__scan('9788932917245')" 12; step s2 "__scan('9788900000008')" 14
step days "['ko','en','ja','zh-Hans','zh-Hant','es','fr','de','it','pt-BR','pt-PT','nl','ru','uk','pl','cs','sk','hu','ro','hr','sl','el'].map(__day).join(' / ')" 1.5
step days2 "['tr','da','sv','nb','fi','ca','ar','he','ur','hi','bn','gu','kn','ml','mr','or','pa','ta','te','th','vi','id','ms'].map(__day).join(' / ')" 1.5
Q="(async(t)=>{const a=addUserBook({uid:'q'+Date.now(),title:'Alice',color:'#7a4a2c',ink:'#fff',width:24,height:205,spine:null,front:null,back:null,added:Date.now(),note:'',pages:300,src:'own',read:'reading'});a.quotes=[[t,142],['Alice',1024],['Alice',9]].map(([t,p])=>({t,p:String(p),at:'2027-01-11'}));a.status='reading';render();fitTitles();await placeNew(a);placeDom();bookButtons[a.id].click();return 1})"
for l in de ar id fi; do lang $l; step "q$l" "$Q('Warten… und dann, nichts…')" 4; step "y$l" "(document.querySelector('.rw-q').scrollIntoView({block:'center'}),[...document.querySelectorAll('.rw-q')].map(q=>q.innerText.replace(/\s+/g,' ')).join(' / '))" 2; shot "q_$l"; done
grep -E "LOOK|SHEET|STEPERR|Jan|k9|ver|days|//STEP y" $OUT/console.txt | cut -c1-1600 > $OUT/look.txt; cat $OUT/look.txt; say done
