#!/bin/bash
# LAB: v165 on the virtual iPhone: kept in a folder outside the app that stands in for iCloud, the app deleted, installed again, brought back
( sleep 1700; echo "WATCHDOG"; kill -9 $$ ) &
. lab/sim/lib.sh
export SIMCTL_CHILD_RW_CLOUD=/tmp/rwcloud; rm -rf /tmp/rwcloud /tmp/rwcloud.mark
setup
C="$(cat lab/sim/cloud.js)"; ID=app.readwood.ios
go(){ start; step "js$n" "$C" 1; }
again(){ echo "" > "$PUB/step.txt"; xcrun simctl terminate $U $ID; sleep 2; go; }
fresh(){ xcrun simctl terminate $U $ID; sleep 1; xcrun simctl uninstall $U $ID; sleep 1; xcrun simctl install $U "$APP"; PUB="$(xcrun simctl get_app_container $U $ID app)/public"; echo "" > "$PUB/step.txt"; say "installed again"; go; }
tree(){ say "$1: $(ls /tmp/rwcloud 2>/dev/null | tr '\n' ' ') files $(find /tmp/rwcloud -type f 2>/dev/null | wc -l | tr -d ' ') $(du -sk /tmp/rwcloud 2>/dev/null | cut -f1) KB"; }
# a new phone: nothing there, nothing asked
go; step ver "[SAI_VER,SAI_APP]" 1; step press1 "(document.querySelector('.obp-go').click(),1)" 3; step none "[__sheet(),!!document.querySelector('.obp-start'),document.getElementById('ob').hidden]" 1; tree "nothing yet"
step used "(()=>{const s=localStorage;s.setItem('sai-lang','ko');for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-guide-spine','sai-guide-cover','sai-hint-v4'])s.setItem(k,'1');s.setItem('rw-theme','light');s.setItem('sai-myname','시험');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1; again
step fill "__fill(10)" 12; step kept1 "__done()" 14; step st1 "__st()" 1; tree "kept"; find /tmp/rwcloud -type f | sed 's#/tmp/rwcloud/##' | sort | head -60 > $OUT/tree.txt; cat /tmp/rwcloud/*/info.json >> $OUT/tree.txt
again; sleep 6; step kept2 "__done()" 8; step before "__sum()" 3; step gap "__gap()" 14
step set "(document.getElementById('setBtn').click(),1)" 2; step low "(()=>{const c=document.querySelector('#settings .set-card');c.scrollTop=9999;c.parentElement.scrollTop=9999;return document.querySelector('#setCloud').innerText})()" 1.5; shot set
step man "(document.getElementById('setCloud').click(),1)" 3; step mans "__sheet()" 1; shot sheet
step bring "(document.querySelector('#rwCloud [data-a=back]').click(),1)" 4; step brings "__sheet()" 1; shot bring; step close "(document.getElementById('rwCloudAskDim').click(),1)" 1
# the app is deleted and installed again
fresh; tree "after deleting"; step off "(()=>{const s=document.getElementById('rwCloudAsk');return [__sheet(),!!document.querySelector('.obp-start')]})()" 1; shot first; step press2 "(document.querySelector('.obp-go').click(),1)" 3; step offer "__sheet()" 1; shot offer
step take "(document.querySelector('#rwCloudAsk [data-a=go]')?.click(),1)" .5; for i in 1 2 3 4 5 6; do shot "back$i"; done; sleep 12; step js2 "$C" 1; step ready2 "[window.RWREADY,document.getElementById('ob')?.hidden]" 1; shot again; sleep 3; step after "__sum()" 3; step st2 "__st()" 1; sleep 10; tree "goes on"; shot shelf
# 새로 시작: the old one stays and can be had from the settings
fresh; step press4 "(document.querySelector('.obp-go').click(),1)" 3; step new4 "(document.querySelector('#rwCloudAsk [data-a=new]')?.click(),1)" 2; step tut4 "[__sheet(),document.getElementById('ob').hidden,liveBooks().length]" 1; tree "begun anew"; step skip4 "(()=>{const s=localStorage;s.setItem('sai-tutorial-v2','1');s.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]));return 1})()" 1; again; step fill4 "__fill(2)" 8; step kept4 "__done()" 14; tree "beside it"; step man4 "(RWCLOUD.bring(),1)" 5; step bring4 "__sheet()" 1; shot bring4; step take4 "(()=>{const L=[...document.querySelectorAll('#rwCloudAsk .pl')];L.find(b=>/10/.test(b.innerText)).click();document.querySelector('#rwCloudAsk [data-a=go]').click();return L.length})()" 14; step js4 "$C" 1; step after4 "__sum()" 3; shot after4
# another phone
rm -f /tmp/rwcloud.mark; fresh; step press3 "(document.querySelector('.obp-go').click(),1)" 3; step offer3 "__sheet()" 1; step take3 "(document.querySelector('#rwCloudAsk [data-a=go]')?.click(),1)" 14; step js3 "$C" 1; step after3 "__sum()" 3; sleep 14; step st3 "__st()" 1; tree "another phone"
grep -E "STEPERR|//STEP (ver|none|kept|st|before|gap|low|mans|brings|off|offer|ready|after|tut4|kept4|bring4|take4)" $OUT/console.txt | cut -c1-1500 > $OUT/look.txt; cat $OUT/look.txt; say done
