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
    if(!sheet)document.head.append(sheet=document.createElement('style'));sheet.textContent=['maru','hand','serif'].map(k=>`html body .dy-f-${k}{font-family:${FONTS[k].fam}!important}`).join('')
      // the three dots of Maru Buri hang in the middle of the line, as Korean has them; an iPhone makes them of every ... and other languages set them on the line
      +(/^(ko|ja|zh)/.test(l)||own?'':'@font-face{font-family:MaruBuri;src:local("Georgia"),local("TimesNewRomanPSMT"),local("DejaVu Serif");unicode-range:U+2026}');
    for(const b of document.querySelectorAll('.dv-font[data-v]'))if(FONTS[b.dataset.v])b.style.fontFamily=FONTS[b.dataset.v].fam;
  }catch(e){console.warn('faces',e)}}})();
// ---------- letters that were refused are asked for again ----------
// On two of the iPhone simulators (iOS 26.2 and 26.5) the handwriting was refused at its first use, after nine seconds, and at every later one at once, while the
// other letters came; on all the others it came like them. The iPhone keeps such an answer to the bytes it was given. So the pieces are handed over once more as bytes that
// differ in a number nobody reads (the font's minor version in the head of the file); the letters are the same. The page is laid out when they are there.
window.RWLETTERS=(()=>{const name=f=>String(f||'').replace(/["']/g,''),wait=ms=>new Promise(r=>setTimeout(r,ms)),log=[],busy=new Map(),OURS=['NanumHandGrandpa','Galmuri11','BookMyeongjo','MaruBuri'];
  const pieces=fam=>{const L=[];for(const s of document.styleSheets){let R;try{R=s.cssRules}catch(e){continue}for(const r of R)if(r.type===5&&name(r.style.getPropertyValue('font-family'))===fam){const m=/base64,([A-Za-z0-9+/=]+)/.exec(r.cssText);if(m)L.push({d:m[1],o:{unicodeRange:r.style.getPropertyValue('unicode-range')||'U+0-10FFFF',weight:r.style.getPropertyValue('font-weight')||'400'}})}}return L};
  const refused=()=>[...new Set([...document.fonts].filter(f=>f.status==='error'&&!/2026$/.test(f.unicodeRange)).map(f=>name(f.family)))].filter(f=>OURS.includes(f));
  const again=fam=>{if(busy.has(fam))return busy.get(fam);const p=(async()=>{const P=pieces(fam);if(!P.length)return false;
    for(let n=1;n<=5;n++){await wait(n===1?60:900*n);let left=0;
      for(const q of P){if(q.ok)continue;const t=performance.now();try{const a=Uint8Array.from(atob(q.d),c=>c.charCodeAt(0));if(a[0]===0x77&&a[3]===0x32)a[27]=(a[27]+n)&255;const f=new FontFace(fam,a.buffer,q.o);await f.load();document.fonts.add(f);q.ok=true;log.push(fam+' '+n+' ok '+Math.round(performance.now()-t))}catch(e){left++;log.push(fam+' '+n+' '+(e&&e.name)+' '+Math.round(performance.now()-t))}}
      if(!left)return true}
    busy.delete(fam);return false})();busy.set(fam,p);return p};
  const mend=async()=>{const L=refused();if(!L.length)return true;return (await Promise.all(L.map(again))).every(Boolean)};
  return {mend,again,refused,log}})();
{const _r=dyFontsReady;dyFontsReady=async function(){const r=await _r.apply(this,arguments);try{if(RWLETTERS.refused().length)await Promise.race([RWLETTERS.mend(),new Promise(r=>setTimeout(r,4000))])}catch(e){}return r}}
