// ===== v171 — a book of reading notes has a place to write on its empty side; its words say what it is; a language is found by its name in any language =====
// 사용자(12월 30일 03:50, 화면 넷과 함께): "… 독후감이 아니라 책이나 이런식으로 기록에 그리고 언어 위에 검색칸 만들어주고 각 나라 언어로 쳐도 잘 나오도록
// 그리고 독후감 책도 옆에 쓰기칸 만들어주고 일기 삭제로 나온다 독후감 삭제가 아니라".
(()=>{
const $i=id=>document.getElementById(id);
// ---------- the empty side of a book of reading notes ----------
// Two pages side by side: an odd page has the inside of the back cover beside it. In a book of reading notes one may write in, that side says "쓰기", as an empty day of a diary does.
if(typeof pageHTML==='function'&&$i('dvStage')){
  const may=()=>{const b=typeof DV!=='undefined'&&DV.b,w=$i('dvWrite');return !!b&&!!b.diary&&!!b.diary.journal&&!b.diary.received&&!!w&&!w.hidden};
  const o=pageHTML;pageHTML=function(p){const h=o.apply(this,arguments);if(!p||p.kind!=='endpaper'||typeof h!=='string'||!may())return h;
    return h.replace(/dy-endpaper/,'dy-endpaper dy-next').replace(/<\/div>\s*$/,'<button type="button" class="dy-put">쓰기</button></div>')};
  const st=$i('dvStage'),write=()=>{const w=$i('dvWrite');if(w&&!w.hidden)w.click()};let tap=null,done=0;
  st.addEventListener('pointerdown',e=>{tap={x:e.clientX,y:e.clientY,t:e.timeStamp}},true);
  // (a touch on the button writes and does not turn the page; anywhere else on that side the page turns as before)
  st.addEventListener('pointerup',e=>{const b=e.target.closest&&e.target.closest('.dy-next .dy-put');if(!b||DV.turning||!tap||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8||e.timeStamp-tap.t>600)return;e.stopImmediatePropagation();done=e.timeStamp;write()},true);
  st.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.dy-next .dy-put');if(!b)return;e.stopPropagation();if(e.timeStamp-done>700)write()},true);
}
// ---------- what is deleted is called what it is ----------
if(typeof openEditor==='function'){const o=openEditor;openEditor=function(e,re){const r=o.apply(this,arguments);try{if(!re&&DV.b&&DV.b.diary.journal)$i('deDelete').textContent='독후감 삭제'}catch(x){}return r}}
// ---------- a language, found by what it is called in any of the languages ----------
// Each language's own name, and its name in every language the app speaks (the phone knows these: Intl.DisplayNames), with the marks over letters taken off and Hangul taken
// apart into its strokes, so that a word half typed already finds it. "일본", "japan", "japon", "яп", "日本" all find 日本語.
// (the marks over Latin, Greek and Cyrillic letters, the points of Hebrew and Arabic: off. The vowel signs of the Indian scripts and of Thai are letters to their readers: kept.)
const flat=t=>String(t||'').normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05c7\u064b-\u065f\u0670]+/g,'').toLocaleLowerCase().replace(/[\s\-_.,·()（）'’]/g,'');
let IDX=null;const index=()=>{if(IDX)return IDX;const L=typeof OB_LANGS!=='undefined'?OB_LANGS:[],M=new Map(L.map(([c,n])=>[c,new Set([flat(n),flat(c)])]));
  if(typeof Intl!=='undefined'&&Intl.DisplayNames)for(const [ui] of L){let d=null;try{d=new Intl.DisplayNames([ui],{type:'language'})}catch(e){}if(!d)continue;
    for(const [c] of L){const s=M.get(c);for(const k of [c,c.split('-')[0]]){let t='';try{t=d.of(k)||''}catch(e){}if(t&&t!==k)s.add(flat(t))}}}
  // (a few names people type that are neither: the country, or the old name)
  const MORE={ko:['korea','hangul','한글','조선말','韓国語','韩语','韓語'],en:['영어','英語','英语','ingles','anglais','englisch'],ja:['japan','nihongo','일어','日语','日語'],'zh-Hans':['china','mandarin','간체','簡体字','putonghua','中文','汉语'],'zh-Hant':['taiwan','hongkong','번체','繁体字','中文','漢語','國語'],
    es:['spain','castellano','서반아어'],fr:['france','불어'],de:['germany','deutschland','독어'],'pt-BR':['brazil','brasil'],'pt-PT':['portugal'],nl:['dutch','holland','화란어'],nb:['norway','norsk','bokmal','노르웨이'],el:['greek','greece'],he:['hebrew','israel','ivrit'],
    fi:['finland','suomi'],sv:['sweden','svenska'],da:['denmark','dansk'],hi:['india','hindi'],id:['indonesia'],ms:['malaysia','malay'],th:['thai','thailand','태국'],vi:['vietnam','베트남'],tr:['turkey','turkiye','터키'],ar:['arabic','아랍'],ru:['russia','러시아','노어'],uk:['ukraine'],ur:['pakistan','urdu'],bn:['bangla','bangladesh'],pa:['punjabi'],ta:['tamil'],te:['telugu'],mr:['marathi'],gu:['gujarati'],kn:['kannada'],ml:['malayalam'],or:['odia','oriya']};
  for(const c in MORE)if(M.has(c))for(const t of MORE[c])M.get(c).add(flat(t));return IDX=M};
// (in some languages the word "language" goes before the name — ภาษาไทย, bahasa Jepang, tiếng Hàn: where the whole finds nothing, the name alone is looked for)
const FRONT=['ภาษา','bahasa','tieng'].map(flat);
window.RWLANGFIND=q=>{const f=flat(q);if(!f)return null;const look=f=>{const out=[];for(const [c,s] of index()){let best=0;for(const t of s){if(t===f){best=3;break}if(t.startsWith(f))best=Math.max(best,2);else if(f.length>1&&t.includes(f))best=Math.max(best,1)}if(best)out.push([c,best])}
    return out.sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
  let out=look(f);if(!out.length)for(const p of FRONT)if(f.startsWith(p)&&f.length>p.length){out=look(f.slice(p.length));if(out.length)break}return out};
// the page of languages (src/v110.js draws it): a field above the list
const field=()=>{const o=document.querySelector('.obp-lang');if(!o||o.querySelector('.obp-find'))return;const sc=o.querySelector('.obp-scroll'),list=o.querySelector('.obp-langs');if(!sc||!list)return;
  const f=document.createElement('div');f.className='obp-find';f.innerHTML=`<label class="nt-search"><span class="pi" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 256 256" fill="currentColor"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg></span><input id="lgQ" type="search" placeholder="언어 찾기" aria-label="언어 찾기" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label>`;
  const none=document.createElement('p');none.className='obp-none';none.hidden=true;none.textContent='찾는 언어가 없습니다';sc.before(f);list.after(none);
  const q=f.querySelector('input'),B=[...list.querySelectorAll('button[data-c]')];
  const run=()=>{const hit=window.RWLANGFIND(q.value);if(!hit){for(const b of B){b.hidden=false;b.style.order=''}none.hidden=true;list.hidden=false;return}
    for(const b of B){const k=hit.indexOf(b.dataset.c);b.hidden=k<0;b.style.order=k<0?'':String(k)}none.hidden=hit.length>0;list.hidden=!hit.length;sc.scrollTop=0};
  q.addEventListener('input',run);q.addEventListener('focus',()=>setTimeout(index,0),{once:true});
  // (the keyboard's own search key only puts the keyboard away: a language is chosen by touching it, never by a key)
  q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();q.blur()}});
};
if(typeof obLang==='function'){const o=obLang;obLang=function(){const r=o.apply(this,arguments);try{field()}catch(e){}return r}}
})();
