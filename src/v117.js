
// ===== v167, without its filter since v169, no words twice since v170 — what a finger chooses, turns and carries: choices side by side, switches, sliders =====
// 사용자(12월 29일 17:48): "오픈소스 스킬 찾아서 적용 가능할까? 아이폰 처럼 유리질감 추가한다던데" → (18:33) "괜찮은거 같은데 모든 ui에 설정하고 유리질감이나 그런거 잘 표현해줘
//   ui오류 없는지도 전부 체크해주고" → (실제 아이폰, 22:09~23:32) "버튼이 계속 깨지는데?" "유리 버튼들이 뭔가 계쏙 타닥타닥 꺠져" "봐바 버튼이 계속 깨져"
// The buttons at the top and the bar at the foot are the phone's own glass (BookScan.swift). What the page itself draws under a finger moves the way the phone's own controls
// do since iOS 26: the mark of a choice is a lens that slides to the choice, grows a little while it is held and can be carried to the next choice; the knob of a switch and
// of a slider grows a little while it is held. The control underneath stays the page's own button or input, so a screen reader, a keyboard and every handler of the app find
// what they found before. A phone asked for less transparency or more contrast keeps the plain controls.
(()=>{
// v169: NO FILTER. v167 bent the rim of each lens and knob with an SVG filter (feDisplacementMap from an feImage; gentpan's engine). It was right in Chromium, in WebKitGTK
// at two pixels a point and in the iPhone simulator — and broken on a real iPhone (13 Pro, iOS 27.2): a lens that had moved stayed half drawn, and whenever one control moved,
// every other lens on the screen was drawn broken on every second frame (the map is decoded anew for each change, and for that frame there is none). The user's recording of
// 23:31 shows it. What is left needs nothing a phone could draw differently: a layer cut to the lens (clip-path), a rim of light (box-shadow), and springs.
if(!window.ResizeObserver||!window.MutationObserver||!window.PointerEvent)return;
const asked=q=>!!window.matchMedia&&matchMedia(q).matches;if(asked('(prefers-reduced-transparency: reduce)')||asked('(prefers-contrast: more)'))return;
// In the app the glass comes where the phone draws glass of its own (iOS 26 on: src/v83.js marks the page with native-nav once the phone has answered); an older
// iPhone keeps the plain controls, as its own system does, and nothing here was tried on its WebKit. A browser (the tests) has it always.
const ROOT=document.documentElement,APP=!!(window.Capacitor&&typeof Capacitor.isNativePlatform==='function'&&Capacitor.isNativePlatform()),ready=()=>!APP||ROOT.classList.contains('native-nav');
const still=()=>!!window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// a spring: stiffness and damping, mass one; it tells its place and its speed at every frame and comes to rest by itself
function createSpring(first,tell,o){const k=(o&&o.stiffness)||420,c=(o&&o.damping)||30;let x=first,v=0,to=first,raf=0,last=0;
  const step=t=>{const dt=Math.min(.25,Math.max(.001,(t-last)/1000));last=t;   // (the clock's own time, also when frames come slowly: it arrives when it should, in fewer pictures)
    const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;for(let i=0;i<n;i++){v+=(-k*(x-to)-c*v)*h;x+=v*h}
    if(Math.abs(x-to)<.0008&&Math.abs(v)<.008){x=to;v=0;raf=0;tell(x,v);return}tell(x,v);raf=requestAnimationFrame(step)};
  return {set(t,q){to=t;if(q&&q.immediate||still()){cancelAnimationFrame(raf);raf=0;x=t;v=0;tell(x,v);return}if(!raf){last=performance.now();raf=requestAnimationFrame(step)}},get value(){return x},get target(){return to},stop(){cancelAnimationFrame(raf);raf=0}}}
const B=16,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),live=new Set();
const alpha=c=>{const m=/rgba?\(([^)]+)\)/.exec(c||'');if(!m)return 1;const p=m[1].split(/[\s,\/]+/).filter(Boolean);return p.length>3?parseFloat(p[3]):1};
// (its own kind of element: the app has rules for every i, b and span inside a row)
const el=(cls,into)=>{const e=document.createElement('lg-x');e.className=cls;e.setAttribute('aria-hidden','true');if(into)into.append(e);return e};
const own=(o,name,after)=>{const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,name);Object.defineProperty(o,name,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);after()}})};

// ---------- choices side by side: the mark is a lens ----------
// Over the buttons lies a copy of their words as they look when chosen, on the colour of the mark; it is cut to the lens. Where the lens is, that choice looks chosen.
const SEG='.set-seg,.nt-chips,#styleGroups,#tintParts,#dmFaces,#dmMat,#dmFoil,#dvSeg',PROPS=['background','box-shadow','color','font-weight','opacity'];
const isOn=b=>b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-checked')==='true';
function seg(box){
  const kids=()=>[...box.children].filter(e=>e.tagName==='BUTTON'&&!e.hidden),bare=L=>{for(const b of L)for(const p of PROPS)b.style.removeProperty(p)};
  // how a chosen one and another one look by the app's own rules (read with nothing of ours on them, and not in the middle of a change of colour)
  function read(){const L=kids(),on=L.find(isOn),off=L.find(b=>b!==on);if(!on||!off)return null;bare(L);const T=[on,off];for(const b of T)b.style.setProperty('transition','none','important');
    const a=getComputedStyle(on),o=getComputedStyle(off),r={bg:a.backgroundColor,ink:a.color,w:a.fontWeight,rad:parseFloat(a.borderTopLeftRadius)||0,fs:a.fontSize,ff:a.fontFamily,ls:a.letterSpacing,off:o.color,offw:o.fontWeight};
    for(const b of T)b.style.removeProperty('transition');return alpha(r.bg)>.05&&a.backgroundImage==='none'?r:null}
  if(kids().length<2||box.scrollWidth>box.clientWidth+2)return null;let look=read();if(!look)return null;
  box.classList.add('lg');if(getComputedStyle(box).position==='static')box.style.position='relative';
  const sh=el('lg-shadow'),ref=el('lg-ref'),rim=el('lg-rim');ref.style.visibility='hidden';rim.style.opacity='0';
  let L=[],TX=[],OP=[],x=0,v=0,p=0,hold=null,dead=false,shown=false,due=0,RW=0,RH=0;const idx=()=>L.findIndex(isOn);
  // v170: under the lens a button's own words are not drawn. The lens may be see-through (the brown look, the dark sheets): the plain words under it showed beside the
  // bold ones over it — on a real iPhone, whose letters stand a hair elsewhere, as words written twice (사용자, 12월 30일 01:30: "버튼에 글씨가 겹쳐서 보이고").
  // As much of a button's words as the lens covers, so much they fade; under a lens at rest there are none.
  const under=(l,t,w,h)=>{for(let i=0;i<L.length;i++){const m=TX[i];let o=1;if(m&&w>0){const ox=Math.min(l+w,m.l+m.w)-Math.max(l,m.l),oy=Math.min(t+h,m.t+m.h)-Math.max(t,m.t),c=ox>0&&oy>0?clamp(ox*oy/(m.w*m.h),0,1):0;o=c>.97?0:Math.round((1-c)*50)/50}
    if(OP[i]!==o){OP[i]=o;if(o===1)L[i].style.removeProperty('opacity');else L[i].style.setProperty('opacity',String(o),'important')}}};
  const at=t=>{const n=L.length-1,i=clamp(Math.floor(t),0,n),j=Math.min(n,i+1),f=clamp(t-i,0,1),a=L[i],b=L[j];return {l:lerp(a.offsetLeft,b.offsetLeft,f),w:lerp(a.offsetWidth,b.offsetWidth,f),t:lerp(a.offsetTop,b.offsetTop,f),h:lerp(a.offsetHeight,b.offsetHeight,f)}};
  // held, the lens is a little larger; carried, it stretches with its speed
  function render(){if(dead||!shown||!L.length)return;const q=at(x),st=Math.min(12,Math.abs(v)*2.4),w=q.w+8*p+st,h=q.h+6*p-st*.2,l=q.l+q.w/2-w/2,t=q.t+q.h/2-h/2,r=Math.min(look.rad||h/2,h/2,w/2);if(w<2||h<2)return;
    // the layer of chosen looks is cut to the lens (top, right, bottom, left; the layer lies B outside the row all round)
    ref.style.visibility='';ref.style.clipPath=`inset(${(t+B).toFixed(2)}px ${Math.max(0,RW-l-B-w).toFixed(2)}px ${Math.max(0,RH-t-B-h).toFixed(2)}px ${(l+B).toFixed(2)}px round ${r.toFixed(2)}px)`;
    for(const e of [sh,rim])Object.assign(e.style,{width:w.toFixed(1)+'px',height:h.toFixed(1)+'px',borderRadius:r+'px',transform:`translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`});
    sh.style.opacity=(.28+.72*p).toFixed(3);rim.style.opacity='1';under(l,t,w,h)}
  const xs=createSpring(0,(val,vel)=>{x=val;v=vel;render()},{stiffness:420,damping:30}),ps=createSpring(0,val=>{p=val;render()},{stiffness:600,damping:36});
  function lay(){due=0;if(dead||!box.isConnected)return;L=kids();if(ref.parentNode!==box||sh.parentNode!==box||rim.parentNode!==box)box.append(sh,ref,rim);RW=box.clientWidth+2*B;RH=box.clientHeight+2*B;
    for(const b of L){b.style.setProperty('background','none','important');b.style.setProperty('box-shadow','none','important');b.style.setProperty('color',look.off,'important');b.style.setProperty('font-weight',look.offw,'important');b.style.removeProperty('opacity')}OP=[];
    Object.assign(ref.style,{background:look.bg,color:look.ink,fontWeight:look.w,fontSize:look.fs,fontFamily:look.ff,letterSpacing:look.ls});
    // each copy is laid out as its button is: a long name breaks into two lines in the same place (a button's words wrap; in Spanish "Madera y piedra" does)
    ref.innerHTML=L.map(b=>{const c=getComputedStyle(b),fx=/flex/.test(c.display)?`display:flex;flex-direction:${c.flexDirection};align-items:${c.alignItems};justify-content:${c.justifyContent};gap:${c.gap};`:'';
      return `<lg-x style="left:${b.offsetLeft+B}px;top:${b.offsetTop+B}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px;${fx}white-space:${c.whiteSpace};line-height:${c.lineHeight};padding:${c.paddingTop} ${c.paddingRight} ${c.paddingBottom} ${c.paddingLeft}">${b.innerHTML}</lg-x>`}).join('');
    const rg=document.createRange(),fs0=parseFloat(look.fs)||15;
    // where each button's own words stand in the row (the row may be drawn smaller or larger for a moment: a sheet that opens)
    {const br=box.getBoundingClientRect(),k=br.width/(box.offsetWidth||1)||1;TX=L.map(b=>{rg.selectNodeContents(b);const q=rg.getBoundingClientRect();
      const o={l:b.offsetLeft,t:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight};if(q.width<1||q.height<1)return o;
      // (never beyond its own button: one long word may reach a hair into the next button, and the lens over that one is not over these words)
      const l=Math.max(o.l,(q.left-br.left)/k-box.clientLeft-1),t=Math.max(o.t,(q.top-br.top)/k-box.clientTop-1),r=Math.min(o.l+o.w,(q.right-br.left)/k-box.clientLeft+1),bt=Math.min(o.t+o.h,(q.bottom-br.top)/k-box.clientTop+1);return r-l>1&&bt-t>1?{l,t,w:r-l,h:bt-t}:o})}
    for(const c of ref.children){rg.selectNodeContents(c);let q=rg.getBoundingClientRect();const w=c.offsetWidth;
      // (one long word, bolder when chosen, may be a hair wider than its button — Finnish "Lukumuistiinpanot": it is set that much smaller, never under 85 in 100)
      if(q.width>w-4&&w>8){c.style.fontSize=(fs0*Math.max(.85,(w-4)/q.width)).toFixed(2)+'px';q=rg.getBoundingClientRect()}}

    const i=idx();if(i<0||!box.offsetWidth){shown=false;ref.style.visibility='hidden';sh.style.opacity='0';rim.style.opacity='0';under(0,0,0,0);return}
    if(!shown){shown=true;x=i;xs.set(i,{immediate:true})}else if(!hold||!hold.moved)xs.set(i);render()}
  const ask=()=>{if(!due)due=requestAnimationFrame(lay)};
  const mine=m=>ref.contains(m.target)||m.target===sh||m.target===rim||m.type==='childList'&&m.target===box&&[...m.addedNodes,...m.removedNodes].every(n=>n===sh||n===ref||n===rim);
  const mo=new MutationObserver(R=>{if(!R.every(mine))ask()});mo.observe(box,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','aria-pressed','aria-checked','hidden']});
  const ro=new ResizeObserver(ask);ro.observe(box);
  // where between the choices a finger is (the choices may stand from right to left)
  const tOf=cx=>{const r=box.getBoundingClientRect(),k=r.width/(box.offsetWidth||1)||1;let px=(cx-r.left)/k-box.clientLeft,c=L.map(b=>b.offsetLeft+b.offsetWidth/2);if(c.length>1&&c[0]>c[1]){px=-px;c=c.map(z=>-z)}
    if(px<=c[0])return 0;for(let i=0;i<c.length-1;i++)if(px<=c[i+1])return i+(px-c[i])/(c[i+1]-c[i]);return c.length-1};
  const down=e=>{if(e.button||!shown||hold)return;hold={id:e.pointerId,x:e.clientX,moved:false};ps.set(1)};box.addEventListener('pointerdown',down);
  const o={el:box,kind:'seg',dead:()=>!box.isConnected,
    move(e){if(!hold||e.pointerId!==hold.id)return;if(!hold.moved){if(Math.abs(e.clientX-hold.x)<7)return;hold.moved=true;try{box.setPointerCapture(e.pointerId)}catch(_){}}xs.set(tOf(e.clientX))},
    // let go over another choice: that one is taken, by its own click
    up(e,cancel){if(!hold||e.pointerId!==hold.id)return;const h=hold;hold=null;ps.set(0);if(!h.moved)return;const i=cancel?idx():Math.round(tOf(e.clientX)),b=L[i];if(b&&!isOn(b)&&!b.disabled)b.click();const j=idx();xs.set(j<0?i:j)},
    refresh(){if(dead)return;const r=read();if(r)look=r;lay()},
    destroy(){dead=true;cancelAnimationFrame(due);mo.disconnect();ro.disconnect();xs.stop();ps.stop();sh.remove();ref.remove();rim.remove();bare(kids());box.classList.remove('lg');box.removeEventListener('pointerdown',down);delete box.__lg},
    get state(){return {x,p,shown,n:L.length,under:OP.slice()}},press:n=>ps.set(n),to:t=>xs.set(t)};
  box.__lg=o;lay();return o}

// A wrapper of ours is taken away again, whatever has become of it: what it still holds takes its place (also in a piece of the page that is out of the page for the moment —
// the writing page takes its tools out and puts them back; left wrapped, a slider was wrapped a second and a third time when it came back).
const unwrap=root=>{if(root.parentNode)root.replaceWith(...root.childNodes);else root.remove()};

// ---------- a switch: a white knob, a little larger and higher over its track while it is held ----------
const SW='.set-sw>input[type=checkbox],.ss-tog input[type=checkbox]';
function sw(input){
  let root=input.parentElement;const mine=root.classList.contains('lg-sw'),made=!root.classList.contains('set-sw');if(mine){for(const e of [...root.children])if(e.tagName==='LG-X')e.remove()}else if(made){root=document.createElement('span');input.replaceWith(root);root.append(input)}root.classList.add('lg-sw');
  const tr=el('lg-track',root),th=el('lg-thumb',root);
  let x=input.checked?1:0,v=0,p=0,was=input.checked,dead=false;
  function render(){if(dead)return;const rtl=getComputedStyle(root).direction==='rtl',st=Math.min(8,Math.abs(v)*1.6),w=lerp(36,44,p)+st,h=lerp(24,30,p)-st*.2,c=20+24*x,left=(rtl?64-c:c)-w/2,top=14-h/2;root.style.setProperty('--p',clamp(x,0,1).toFixed(3));
    Object.assign(th.style,{width:w.toFixed(1)+'px',height:h.toFixed(1)+'px',borderRadius:(h/2).toFixed(1)+'px',transform:`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`});th.style.setProperty('--pp',p.toFixed(3))}
  const xs=createSpring(x,(val,vel)=>{x=val;v=vel;render()},{stiffness:420,damping:30}),ps=createSpring(0,val=>{p=val;render()},{stiffness:600,damping:36});
  const sync=()=>{root.classList.toggle('off',input.disabled);if(input.checked!==was){was=input.checked;xs.set(was?1:0)}};
  own(input,'checked',sync);input.addEventListener('change',sync);const down=()=>{if(!input.disabled)ps.set(1)};input.addEventListener('pointerdown',down);
  const mo=new MutationObserver(sync);mo.observe(input,{attributes:true,attributeFilter:['disabled','checked']});
  const o={el:input,kind:'sw',dead:()=>!input.isConnected,up(){ps.set(0)},move(){},refresh(){render()},
    destroy(){dead=true;mo.disconnect();xs.stop();ps.stop();for(const e of [tr,th])e.remove();delete input.checked;input.removeEventListener('change',sync);input.removeEventListener('pointerdown',down);root.classList.remove('lg-sw','off');if(made)unwrap(root);delete input.__lg},
    get state(){return {x,p}},press:n=>ps.set(n)};
  input.__lg=o;sync();render();return o}

// ---------- a slider: the same knob, on its own track ----------
const SL='.ink input[type=range],.de-sl input[type=range]';
function slider(input){
  let root=input.parentElement;if(root&&root.classList.contains('lg-sl')){for(const e of [...root.children])if(e.tagName==='LG-X')e.remove()}else{root=document.createElement('span');input.replaceWith(root);root.append(input)}root.className='lg-sl'+(input.closest('.ink')?' lg-ink':'');
  const tr=el('lg-track',root),th=el('lg-thumb',root);let p=0,dead=false;
  const val=()=>{const a=+input.min||0,b=input.max===''?100:+input.max;return b>a?clamp((+input.value-a)/(b-a),0,1):0};
  function render(){if(dead)return;const W=root.clientWidth,Hh=root.clientHeight;if(!W||!Hh)return;const cx=18+val()*(W-36),w=lerp(36,44,p),h=lerp(24,30,p),l=cx-w/2,top=Hh/2-h/2;root.style.setProperty('--lg-f',cx.toFixed(1)+'px');
    Object.assign(th.style,{width:w.toFixed(1)+'px',height:h.toFixed(1)+'px',borderRadius:(h/2).toFixed(1)+'px',transform:`translate(${l.toFixed(1)}px,${top.toFixed(1)}px)`});th.style.setProperty('--pp',p.toFixed(3))}
  const paint=()=>{root.style.setProperty('--lg-t',input.style.getPropertyValue('--track')||'');root.classList.toggle('off',input.disabled);render()};
  const ps=createSpring(0,val=>{p=val;render()},{stiffness:600,damping:36});own(input,'value',render);input.addEventListener('input',render);const down=()=>{if(!input.disabled)ps.set(1)};input.addEventListener('pointerdown',down);
  const mo=new MutationObserver(paint);mo.observe(input,{attributes:true,attributeFilter:['style','min','max','disabled']});const ro=new ResizeObserver(render);ro.observe(root);
  const o={el:input,kind:'sl',dead:()=>!input.isConnected,up(){ps.set(0)},move(){},refresh(){paint()},
    destroy(){dead=true;mo.disconnect();ro.disconnect();ps.stop();for(const e of [tr,th])e.remove();delete input.value;input.removeEventListener('input',render);input.removeEventListener('pointerdown',down);unwrap(root);delete input.__lg},
    get state(){return {t:val(),p}},press:n=>ps.set(n)};
  input.__lg=o;paint();return o}

// ---------- what is on the screen ----------
// Windows are built when they are opened and thrown away after: what has come gets its glass, what has gone gives it back.
function scan(){due=0;if(!ready())return;for(const o of [...live])if(o.dead()){try{o.destroy()}catch(e){console.warn('glass',e)}live.delete(o)}
  // (not in what is on its way out: a page that leaves is shown as a copy of itself for a moment — src/v98.js — and the copy has the look already)
  const add=(sel,make)=>{for(const e of document.querySelectorAll(sel)){if(e.__lg||!e.getClientRects().length||e.closest('.ap-ghost,.ap-bye'))continue;try{const o=make(e);if(o)live.add(o)}catch(err){console.warn('glass',err)}}};
  add(SEG,seg);add(SW,sw);add(SL,slider)}
let due=0;const soon=()=>{if(!due)due=requestAnimationFrame(scan)};
new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
for(const t of ['click','pointerup'])addEventListener(t,()=>{soon();setTimeout(soon,350)},true);
addEventListener('pointermove',e=>{for(const o of live)o.move(e)},true);
for(const [t,c] of [['pointerup',false],['pointercancel',true]])addEventListener(t,e=>{for(const o of live)o.up(e,c)},true);
// (another look of the app: the colours are read again)
new MutationObserver(R=>{if(R.some(m=>m.attributeName==='data-theme'))setTimeout(()=>{for(const o of live)o.refresh()},80);else if(!live.size)soon()}).observe(ROOT,{attributes:true,attributeFilter:['data-theme','class']});
window.RWGLASS={scan,live,seg,sw,slider,ready};soon();setTimeout(soon,600)
})();
