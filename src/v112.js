// ===== v161 — the letters of a diary, in every language =====
// Maru Buri writes Korean and the Latin alphabets, the handwriting Korean and a–z; the serif was AppleMyungjo, which is not among the files of an iPhone
// (they were listed on GitHub's Mac: 명조 stood there in the gothic of the system). 나눔명조 is carried along now (BookMyeongjo.woff2: SIL Open Font License,
// under a name of its own as the licence asks). And what a face lacks came letter by letter from the next one in the list: an ä from another hand, Greek and
// Cyrillic from a Japanese face where every letter is as wide as a kanji (Д н е в н и к), every second Chinese character from a gothic. So a language gets
// faces of the iPhone that write all of it, and a page is measured with the same ones.
window.RWFACE={own:''};
window.RWFACES=(()=>{const F0={},D0=DFONT,BOOK="ui-serif,'New York',Georgia,serif",saved=[];let sheet=null;
  // (Vietnamese is half in Maru Buri, Greek and Cyrillic only by their figures: there it is left out of every rule)
  const swap=on=>{for(const [r,f,p] of saved)r.style.setProperty('font-family',f,p);saved.length=0;if(!on)return;
    const walk=L=>{for(const r of L){const f=r.type===1&&r.style.fontFamily;if(f&&f.includes('MaruBuri')){const p=r.style.getPropertyPriority('font-family');saved.push([r,f,p]);r.style.setProperty('font-family',f.replace(/["']?MaruBuri["']?/g,"ui-serif,'New York',Georgia"),p)}else if(r.type!==1&&r.type!==5&&r.cssRules)walk(r.cssRules)}};
    for(const s of document.styleSheets)try{walk(s.cssRules)}catch(e){}};
  return l=>{try{
    for(const k of Object.keys(FONTS)){F0[k]=F0[k]||{...FONTS[k]};Object.assign(FONTS[k],F0[k])}
    const set=(k,o)=>Object.assign(FONTS[k],o),zh=/^zh/.test(l),own=/^(ru|uk|el|vi)$/.test(l),hand=/^(de|es|fr|it|pt|nl|da|sv|nb|fi|ca|pl|cs|sk|hu|ro|tr|hr|sl|ru|uk|el)/.test(l),han=l==='zh-Hant'?"'Songti TC','PingFang TC'":"'Songti SC','PingFang SC'";
    set('serif',{fam:l==='ko'?"'BookMyeongjo','MaruBuri','Hiragino Mincho ProN',serif":l==='ja'?"'Hiragino Mincho ProN','Noto Serif CJK JP','BookMyeongjo',serif":zh?han+",'BookMyeongjo',serif":"Baskerville,'Times New Roman','BookMyeongjo',serif"});
    if(own)set('maru',{fam:BOOK});if(zh)set('maru',{fam:han+",'MaruBuri',serif"});
    if(hand)set('hand',{fam:"'Bradley Hand','NanumHandGrandpa','MaruBuri',ui-rounded,serif",max:21,min:13});
    else if(l==='vi')set('hand',{fam:"Noteworthy,'NanumHandGrandpa',ui-rounded,serif",max:20,min:13});
    else if(!/^(ko|en|id|ms)$/.test(l))set('hand',{...(zh?{fam:(l==='zh-Hant'?"'Kaiti TC',":"'Kaiti SC',")+han+",'NanumHandGrandpa',serif"}:{}),max:21,min:12,lh:1.6});   // (the Korean hand is small for its size; a font of the system is not)
    DFONT=own?BOOK:zh?han+",'MaruBuri',serif":l==='ja'?"'MaruBuri','Hiragino Mincho ProN','Noto Serif CJK JP',serif":D0;RWFACE.own=own?BOOK:'';swap(own);
    if(!sheet)document.head.append(sheet=document.createElement('style'));sheet.textContent=['maru','hand','serif'].map(k=>`html body .dy-f-${k}{font-family:${FONTS[k].fam}!important}`).join('');
    for(const b of document.querySelectorAll('.dv-font[data-v]'))if(FONTS[b.dataset.v])b.style.fontFamily=FONTS[b.dataset.v].fam;
  }catch(e){console.warn('faces',e)}}})();
