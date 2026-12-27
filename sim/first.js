try{localStorage.setItem('sai-lang','ko');localStorage.setItem('sai-consent',JSON.stringify({v:2,lang:'ko',at:new Date().toISOString()}));
for(const k of ['sai-tutorial-v1','sai-tutorial-v2','sai-hint-v4','sai-guide-spine','sai-guide-cover'])localStorage.setItem(k,'1');
if(!localStorage.getItem('sai-shelf-saved'))localStorage.setItem('sai-shelf-saved',JSON.stringify([{style:'oak',base:true,tint:{},name:'오크'}]))}catch(e){}
