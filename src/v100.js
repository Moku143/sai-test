
// ===== v148 — 처음 설명의 책은 저작권이 끝난 고전으로 =====
// 사용자: "근데 3D책 판권 다 지난 고전도서로 그냥 해주면 안되나? 처음에 설명에?" The explanation showed a book that never was. Now it is
// 메밀꽃 필 무렵 (이효석, 1907–1942), Alice's Adventures in Wonderland (Lewis Carroll, 1832–1898) or 吾輩は猫である (夏目漱石, 1867–1916),
// by the language chosen, among other classics on the board. Only titles, names and one short line are taken from the books. The covers
// are drawn here, by this code: a publisher's cover has rights of its own, however old the text is.
(()=>{
const TAU=Math.PI*2,rnd=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
const FACE={ko:"'MaruBuri','AppleMyungjo','Nanum Myeongjo',serif",en:"'MaruBuri','Baskerville','Georgia',serif",ja:"'Hiragino Mincho ProN','Noto Serif CJK JP','Noto Serif JP','YuMincho',serif"};
const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q},rad=(g,x,y,r0,r1,...s)=>{const q=g.createRadialGradient(x,y,r0,x,y,r1);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
// the weave of the cloth and the wear of the edges, over everything
function cloth(g,W,H,a=.055){const R=rnd(7),n=96,c=document.createElement('canvas');c.width=c.height=n;const k=c.getContext('2d'),d=k.createImageData(n,n);for(let i=0;i<n*n;i++){const v=R()>.5?255:0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255*a*R()}k.putImageData(d,0,0);g.fillStyle=g.createPattern(c,'repeat');g.fillRect(0,0,W,H)}
const put=(g,t,x,y,font,fill,o={})=>{g.save();g.font=font;g.fillStyle=fill;g.textAlign=o.align||'center';g.textBaseline=o.base||'middle';if(o.sp&&'letterSpacing'in g)g.letterSpacing=o.sp+'px';g.fillText(t,x,y);g.restore()};
const down=(g,t,x,y,step,font,fill,gap=.42)=>{for(const c of t){if(c===' '){y+=step*gap;continue}put(g,c,x,y+step/2,font,fill);y+=step}return y};

// ---------- 메밀꽃 필 무렵: the field under the moon ----------
function field(g,W,H,o={}){const R=rnd(11),hy=H*.585,mx=W*(o.mx||.655),my=H*.245,mr=W*.158;
  g.fillStyle='#182347';g.fillRect(0,0,W,H);g.fillStyle=lin(g,0,0,0,hy,[0,'#0f1836'],[.55,'#1c2b5a'],[1,'#4a5f95']);g.fillRect(0,0,W,hy);
  for(let i=0;i<46;i++){g.fillStyle=`rgba(255,250,232,${(.18+R()*.5).toFixed(2)})`;g.beginPath();g.arc(R()*W,R()*hy*.72,.8+R()*1.5,0,TAU);g.fill()}
  g.fillStyle=rad(g,mx,my,mr*.9,mr*3.4,[0,'rgba(255,240,200,.42)'],[.35,'rgba(255,238,198,.13)'],[1,'rgba(255,238,198,0)']);g.fillRect(0,0,W,hy);
  g.fillStyle=rad(g,mx-mr*.25,my-mr*.25,mr*.1,mr*1.25,[0,'#fffaea'],[.7,'#f6e8c0'],[1,'#e9d5a0']);g.beginPath();g.arc(mx,my,mr,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(mx,my,mr,0,TAU);g.clip();for(const [a,b,r,q] of [[-.3,.1,.34,.07],[.28,-.3,.24,.06],[.22,.38,.3,.06],[-.05,-.5,.18,.05]]){g.fillStyle=`rgba(150,120,70,${q})`;g.beginPath();g.arc(mx+a*mr,my+b*mr,r*mr,0,TAU);g.fill()}g.restore();
  const hill=(y,a,f,p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,y-a*Math.sin(x/W*f+p)-a*.35*Math.sin(x/W*f*2.3+p*1.7));g.lineTo(W,H);g.closePath();g.fill()};
  hill(hy-H*.052,H*.032,5.2,.6,'#2b3c70');hill(hy-H*.026,H*.018,4.1,2.4,'#1f2d59');hill(hy-H*.004,H*.008,3.2,4,'#182347');
  g.fillStyle=lin(g,0,hy,0,H,[0,'rgba(24,35,71,0)'],[.12,'#16203f'],[1,'#0d1429']);g.fillRect(0,hy,W,H-hy);
  // the path: where it is at a height, and how wide
  const path=t=>({x:W*(.60-.34*Math.pow(t,.8)+.11*Math.sin(t*4.6)),w:W*(.008+.155*Math.pow(t,1.5))});
  g.fillStyle=lin(g,0,hy,0,H,[0,'rgba(196,204,226,.75)'],[.4,'rgba(150,160,190,.6)'],[1,'rgba(92,102,134,.5)']);g.beginPath();for(let i=0;i<=60;i++){const t=i/60,q=path(t),y=hy+H*.018+t*(H-hy-H*.018);g[i?'lineTo':'moveTo'](q.x-q.w,y)}for(let i=60;i>=0;i--){const t=i/60,q=path(t),y=hy+H*.018+t*(H-hy-H*.018);g.lineTo(q.x+q.w,y)}g.closePath();g.fill();
  // the flowers, "like salt": fine at the foot of the hills, one by one in front
  for(let i=0;i<7200;i++){const t=Math.pow(R(),1.75),x=R()*W,y=hy+H*.012+t*(H-hy-H*.004),q=path(Math.max(0,(y-hy-H*.018)/(H-hy-H*.018)));if(Math.abs(x-q.x)<q.w*(.93+R()*.16))continue;const s=.7+Math.pow(t,1.55)*8.4,l=1-Math.min(.62,Math.abs(x-mx)/W*.8),b=.42+.58*R();
    if(s>3.1&&R()<.42){g.strokeStyle=`rgba(150,72,76,${(.32+.2*R()).toFixed(2)})`;g.lineWidth=Math.max(.8,s*.2);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*(R()-.5),y+s*2.2,x+s*(R()-.5)*1.5,y+s*4.4);g.stroke()}
    const c=(k,a)=>`rgba(${Math.round(255*k)},${Math.round(252*k)},${Math.round(244*k)},${a.toFixed(2)})`;
    if(s<2.4){g.fillStyle=c(.8+.2*l,b*(.55+.45*l));g.fillRect(x,y,s,s*.8);continue}
    const n=s>5?6:4;for(let k=0;k<n;k++){const a=R()*TAU,d=s*(.25+.55*R());g.fillStyle=c(.78+.22*l*R()+.0,(.55+.4*R())*(.6+.4*l));g.beginPath();g.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*.7,s*.42,s*.34,a,0,TAU);g.fill()}
    if(s>6&&R()<.6){g.fillStyle='rgba(212,150,140,.5)';g.beginPath();g.arc(x,y,s*.14,0,TAU);g.fill()}}
  g.fillStyle=lin(g,0,H*.86,0,H,[0,'rgba(8,12,28,0)'],[1,'rgba(8,12,28,.5)']);g.fillRect(0,H*.86,W,H*.14)}

// ---------- Alice: a garden seen through a keyhole ----------
const GOLD=(g,W,H)=>lin(g,0,0,W,H,[0,'#f6dd9a'],[.28,'#d9ad55'],[.5,'#fbe9b4'],[.74,'#cf9f49'],[1,'#f1d48c']);
function suit(g,k,x,y,s){g.beginPath();if(k==='h'||k==='s'){const f=k==='h'?1:-1;g.moveTo(x,y+f*s*.95);g.bezierCurveTo(x-s*1.5,y-f*s*.1,x-s*.85,y-f*s*1.15,x,y-f*s*.42);g.bezierCurveTo(x+s*.85,y-f*s*1.15,x+s*1.5,y-f*s*.1,x,y+f*s*.95)}
  else if(k==='d'){g.moveTo(x,y-s);g.quadraticCurveTo(x+s*.3,y-s*.3,x+s*.78,y);g.quadraticCurveTo(x+s*.3,y+s*.3,x,y+s);g.quadraticCurveTo(x-s*.3,y+s*.3,x-s*.78,y);g.quadraticCurveTo(x-s*.3,y-s*.3,x,y-s)}
  else{for(const [a,b] of [[0,-.5],[-.52,.22],[.52,.22]]){g.moveTo(x+a*s+s*.46,y+b*s);g.arc(x+a*s,y+b*s,s*.46,0,TAU)}}g.closePath();g.fill();
  if(k==='s'||k==='c'){g.beginPath();g.moveTo(x-s*.1,y);g.quadraticCurveTo(x-s*.06,y+s*.7,x-s*.42,y+s*.98);g.lineTo(x+s*.42,y+s*.98);g.quadraticCurveTo(x+s*.06,y+s*.7,x+s*.1,y);g.closePath();g.fill()}}
function hole(g,x,y,r){const h=r*2.55;g.beginPath();g.arc(x,y,r,Math.PI*.68,Math.PI*.32,false);g.lineTo(x+r*.92,y+h);g.quadraticCurveTo(x+r*.9,y+h+r*.12,x+r*.76,y+h+r*.12);g.lineTo(x-r*.76,y+h+r*.12);g.quadraticCurveTo(x-r*.9,y+h+r*.12,x-r*.92,y+h);g.closePath()}
function red(g,W,H){g.fillStyle=rad(g,W*.5,H*.45,W*.1,H*.75,[0,'#a32836'],[.6,'#8a1c2a'],[1,'#6d1320']);g.fillRect(0,0,W,H)}
function alice(g,W,H){red(g,W,H);const G=GOLD(g,W,H);
  g.strokeStyle=G;g.lineWidth=W*.0075;const f=(m,r)=>{g.beginPath();g.roundRect(m,m,W-2*m,H-2*m,r);g.stroke()};f(W*.05,W*.02);g.lineWidth=W*.003;f(W*.068,W*.012);
  g.fillStyle=G;const c=W*.135;[['h',c,c],['s',W-c,c],['c',c,H-c],['d',W-c,H-c]].forEach(([k,x,y])=>suit(g,k,x,y,W*.034));
  const x=W*.5,y=H*.475,r=W*.165;
  g.save();hole(g,x,y,r);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=W*.03;g.shadowOffsetY=W*.008;g.fillStyle='#1b3b34';g.fill();g.restore();
  g.lineJoin='round';for(const [w,c] of [[.056,G],[.05,'#93232f'],[.024,G]]){g.strokeStyle=c;g.lineWidth=W*w;hole(g,x,y,r);g.stroke()}                 // a line outside, a broad edge within
  g.save();hole(g,x,y,r);g.clip();g.fillStyle=lin(g,0,y-r,0,y+r*2.7,[0,'#bfe3dc'],[.4,'#eaf4da'],[.55,'#fdf6d8']);g.fillRect(x-r*1.2,y-r*1.2,r*2.4,r*4);
  g.fillStyle='rgba(255,255,255,.75)';for(const [a,b,s] of [[-.45,-.42,.2],[-.22,-.36,.26],[.02,-.42,.18],[.5,-.1,.16],[.7,-.06,.2]]){g.beginPath();g.arc(x+a*r,y+b*r,s*r,0,TAU);g.fill()}
  g.fillStyle='#8cc08b';g.beginPath();g.ellipse(x-r*.55,y+r*1.55,r*1.25,r*.75,0,0,TAU);g.fill();g.fillStyle='#69a878';g.beginPath();g.ellipse(x+r*.75,y+r*1.75,r*1.3,r*.8,0,0,TAU);g.fill();g.fillStyle='#478a63';g.fillRect(x-r*1.2,y+r*1.75,r*2.4,r*1.2);
  // the path to the garden, in squares
  for(let i=0;i<9;i++)for(let j=-3;j<3;j++){const a=t=>y+r*(1.62+1.1*Math.pow(t,1.5)),w=t=>r*(.05+.2*Math.pow(t,1.35)),t0=i/9,t1=(i+1)/9;g.fillStyle=(i+j)&1?'#fff8e4':'#a32836';g.beginPath();g.moveTo(x+j*w(t0),a(t0));g.lineTo(x+(j+1)*w(t0),a(t0));g.lineTo(x+(j+1)*w(t1),a(t1));g.lineTo(x+j*w(t1),a(t1));g.closePath();g.fill()}
  // two rose trees, half painted
  const R=rnd(5),tree=(tx,ty,s)=>{g.strokeStyle='#6d4a2f';g.lineWidth=s*.13;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx,ty-s*1.15);g.stroke();g.fillStyle='#2f7a55';for(let i=0;i<26;i++){const a=R()*TAU,d=Math.sqrt(R())*s*.62;g.beginPath();g.arc(tx+Math.cos(a)*d,ty-s*1.5+Math.sin(a)*d,s*.2,0,TAU);g.fill()}for(let i=0;i<11;i++){const a=i/11*TAU+R()*.4,d=s*(.2+.5*R());g.fillStyle=i%2?'#fffaf0':'#d5303f';g.beginPath();g.arc(tx+Math.cos(a)*d,ty-s*1.5+Math.sin(a)*d,s*.115,0,TAU);g.fill()}};tree(x-r*.6,y+r*2.02,r*.5);tree(x+r*.62,y+r*2.1,r*.56);
  g.fillStyle=lin(g,0,y-r,0,y+r*2.7,[0,'rgba(20,50,40,.25)'],[.18,'rgba(20,50,40,0)'],[.85,'rgba(20,50,40,0)'],[1,'rgba(20,50,40,.25)']);g.fillRect(x-r*1.2,y-r*1.2,r*2.4,r*4);g.restore();
  g.strokeStyle=G;g.lineWidth=W*.006;hole(g,x,y,r);g.stroke();
  const F=FACE.en;put(g,'ALICE’S',W/2,H*.148,`700 ${W*.142}px ${F}`,G,{sp:W*.012});put(g,'ADVENTURES IN',W/2,H*.221,`600 ${W*.056}px ${F}`,G,{sp:W*.012});put(g,'WONDERLAND',W/2,H*.283,`700 ${W*.1}px ${F}`,G,{sp:W*.008});
  put(g,'LEWIS CARROLL',W/2,H*.9,`600 ${W*.046}px ${F}`,G,{sp:W*.014})}

// ---------- 吾輩は猫である: a cat and the evening sun ----------
function paper(g,W,H){g.fillStyle=lin(g,0,0,W,H,[0,'#efe3c8'],[1,'#e2d2ae']);g.fillRect(0,0,W,H)}
function cat(g,W,H,x,y,s,c){g.fillStyle=c;g.beginPath();                                  // sitting, seen from behind; y: the floor, s: its height
  g.moveTo(x-s*.27,y);g.bezierCurveTo(x-s*.4,y-s*.2,x-s*.3,y-s*.46,x-s*.17,y-s*.6);g.bezierCurveTo(x-s*.25,y-s*.68,x-s*.235,y-s*.8,x-s*.21,y-s*.86);g.lineTo(x-s*.2,y-s*1.02);g.quadraticCurveTo(x-s*.12,y-s*.985,x-s*.075,y-s*.925);g.quadraticCurveTo(x,y-s*.945,x+s*.075,y-s*.925);g.quadraticCurveTo(x+s*.12,y-s*.985,x+s*.2,y-s*1.02);g.lineTo(x+s*.21,y-s*.86);g.bezierCurveTo(x+s*.235,y-s*.8,x+s*.25,y-s*.68,x+s*.17,y-s*.6);g.bezierCurveTo(x+s*.3,y-s*.46,x+s*.4,y-s*.2,x+s*.27,y);g.closePath();g.fill();
  g.strokeStyle=c;g.lineCap='round';g.lineWidth=s*.075;g.beginPath();g.moveTo(x+s*.2,y-s*.045);g.bezierCurveTo(x+s*.5,y-s*.01,x+s*.62,y-s*.12,x+s*.58,y-s*.28);g.bezierCurveTo(x+s*.55,y-s*.4,x+s*.67,y-s*.45,x+s*.73,y-s*.37);g.stroke()}
function neko(g,W,H){paper(g,W,H);const x=W*.42,y=H*.52,r=W*.3;g.fillStyle=lin(g,0,y-r,0,y+r,[0,'#d8502f'],[1,'#bf3a26']);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  // the boards of the veranda
  g.fillStyle='#3a2a20';g.fillRect(0,H*.7,W,H*.3);for(let i=0;i<5;i++){g.fillStyle=i%2?'#46342a':'#3f2e24';g.fillRect(0,H*(.7+.0135+i*.06),W,H*.055)}g.fillStyle='rgba(255,214,160,.10)';g.fillRect(0,H*.7,W,H*.006);
  g.save();g.translate(0,0);cat(g,W,H,W*.42,H*.735,H*.29,'#17120f');g.restore();
  const F=FACE.ja;down(g,'吾輩は猫である',W*.835,H*.072,W*.112,`600 ${W*.105}px ${F}`,'#2a1d16');
  down(g,'夏目漱石',W*.105,H*.075,W*.062,`600 ${W*.052}px ${F}`,'#4a382c');g.fillStyle='#bf3a26';g.beginPath();g.roundRect(W*.07,H*.305,W*.07,W*.07,W*.008);g.fill();put(g,'猫',W*.105,H*.305+W*.036,`600 ${W*.046}px ${F}`,'#f4e6cb')}

const BOOKS={
  ko:{title:'메밀꽃 필 무렵',auth:'이효석',color:'#17224a',ink:'#f3ecd8',width:35,height:228,line:'소금을 뿌린 듯이 흐뭇한 달빛',
    front(g,W,H){field(g,W,H);const F=FACE.ko;g.save();g.shadowColor='rgba(6,10,26,.55)';g.shadowBlur=W*.02;let y=down(g,'메밀꽃 필 무렵',W*.15,H*.062,W*.113,`700 ${W*.107}px ${F}`,'#fbf6e6',.32);g.restore();down(g,'이효석',W*.15,y+W*.035,W*.049,`600 ${W*.044}px ${F}`,'#f0dfae')},
    back(g,W,H){field(g,W,H,{mx:.5})},
    spine(g,W,H){g.fillStyle=lin(g,0,0,0,H,[0,'#0f1836'],[.6,'#1c2a56'],[1,'#121a35']);g.fillRect(0,0,W,H);const R=rnd(3);for(let i=0;i<900;i++){const t=Math.pow(R(),2.2),s=.8+t*W*.05;g.fillStyle=`rgba(255,252,240,${(.35+.6*R()).toFixed(2)})`;g.beginPath();g.arc(R()*W,H*(.8+.2*t),s,0,TAU);g.fill()}g.fillStyle='#f6e8c0';g.beginPath();g.arc(W/2,H*.065,W*.2,0,TAU);g.fill();const y=down(g,'메밀꽃 필 무렵',W/2,H*.125,W*.52,`700 ${W*.47}px ${FACE.ko}`,'#fbf6e6',.34);down(g,'이효석',W/2,Math.max(y+W*.4,H*.655),W*.3,`600 ${W*.27}px ${FACE.ko}`,'#e9d8a8')}},
  en:{title:'Alice’s Adventures in Wonderland',auth:'Lewis Carroll',color:'#8a1c2a',ink:'#f0cf83',width:36,height:228,line:'“Curiouser and curiouser!”',
    front:alice,back(g,W,H){red(g,W,H);const G=GOLD(g,W,H);g.strokeStyle=G;g.lineWidth=W*.0075;g.beginPath();g.roundRect(W*.05,W*.05,W*.9,H-W*.1,W*.02);g.stroke();g.fillStyle=G;['h','s','d','c'].forEach((k,i)=>suit(g,k,W*(.32+.12*i),H*.5,W*.036))},
    spine(g,W,H){g.fillStyle=lin(g,0,0,0,H,[0,'#8a1c2a'],[.5,'#9a2433'],[1,'#74151f']);g.fillRect(0,0,W,H);const G=GOLD(g,W,H);g.fillStyle=G;for(const y of [.035,.048,.945,.958])g.fillRect(W*.12,H*y,W*.76,H*.0035);suit(g,'h',W/2,H*.095,W*.17);suit(g,'s',W/2,H*.9,W*.17);g.save();g.translate(W/2,H*.145);g.rotate(Math.PI/2);put(g,'ALICE IN WONDERLAND',0,0,`700 ${W*.32}px ${FACE.en}`,G,{align:'left',sp:W*.008});g.restore();g.save();g.translate(W/2,H*.855);g.rotate(Math.PI/2);put(g,'CARROLL',0,0,`600 ${W*.22}px ${FACE.en}`,G,{align:'right',sp:W*.012});g.restore()}},
  ja:{title:'吾輩は猫である',auth:'夏目漱石',color:'#e6d7b5',ink:'#2a1d16',width:35,height:228,line:'名前はまだ無い。',
    front:neko,back(g,W,H){paper(g,W,H);g.fillStyle='#bf3a26';g.beginPath();g.arc(W/2,H*.47,W*.13,0,TAU);g.fill();cat(g,W,H,W/2,H*.545,H*.115,'#17120f')},
    spine(g,W,H){paper(g,W,H);g.fillStyle='#bf3a26';g.beginPath();g.arc(W/2,H*.075,W*.25,0,TAU);g.fill();down(g,'吾輩は猫である',W/2,H*.135,W*.56,`600 ${W*.51}px ${FACE.ja}`,'#2a1d16');down(g,'夏目漱石',W/2,H*.7,W*.31,`600 ${W*.27}px ${FACE.ja}`,'#4a382c');cat(g,W,H,W*.47,H*.945,W*.62,'#17120f')}}};
const lang=()=>{const l=t61Lang();return BOOKS[l]?l:'en'},pics={};
const pic=(W,H,f,a)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.lineJoin='round';f(g,W,H);cloth(g,W,H,a);return c.toDataURL('image/jpeg',.9)};
function drawn(l=lang()){return pics[l]||(pics[l]=(async()=>{const b=BOOKS[l];try{await Promise.all([document.fonts.load("700 40px MaruBuri",b.title+b.auth+'ALICE’S'),document.fonts.load("600 40px MaruBuri",b.title+b.auth)])}catch(e){}
  return {front:pic(600,900,b.front),back:pic(420,630,b.back),spine:pic(112,900,b.spine,.04)}})())}
window.RWCLASSIC={BOOKS,drawn};
// the classics beside it: title, colour of the cloth, colour of the letters, breadth, height
const ROW={
  ko:[['운수 좋은 날','#7a4a2c','#f3e3c4',28,220],['날개','#d9cfb8','#33291f',24,212],['동백꽃','#a8323a','#f8e9d2',30,224],['진달래꽃','#c7738a','#fff3ee',24,208],['홍길동전','#2f4a3c','#efe2bf',32,232],['춘향전','#e0c9a0','#5a2a22',30,226],['구운몽','#3a3f63','#e9dcc0',34,234],['님의 침묵','#8a8272','#fbf4e2',25,214],['심청전','#4d7480','#f4ecd6',29,222],['열하일기','#5a3a24','#ecd9ae',38,236],['난중일기','#23282e','#d8c69a',36,230],['봄봄','#93a86a','#26301a',24,210]],
  en:[['Pride and Prejudice','#2f5a50','#ecd9a4',34,230],['Moby-Dick','#24384f','#e8dcc0',38,234],['Frankenstein','#3b3a36','#c9d6a0',30,224],['Jane Eyre','#7c4a5c','#f4e6dc',33,228],['Dracula','#1f1b1e','#c8434a',31,226],['Little Women','#c89a56','#3a2414',35,226],['Treasure Island','#8a5a2e','#f3dfae',29,220],['Walden','#6d7f5a','#f3efd8',28,216],['Wuthering Heights','#54607a','#eee6d6',32,230],['Don Quixote','#b3632f','#fbeccb',38,236],['Les Misérables','#38465e','#e6cf9c',38,238],['Faust','#5b2430','#e9cf9a',28,218]],
  ja:[['坊っちゃん','#c96b3c','#fff2dc',26,214],['こころ','#5d7f78','#f6efdc',28,220],['羅生門','#4a2c2a','#ecd8ae',26,216],['銀河鉄道の夜','#27345c','#f1e6bd',30,226],['源氏物語','#6f4a78','#f4e8d8',38,234],['枕草子','#b9a566','#33280f',29,220],['注文の多い料理店','#3f6a4b','#f3ead0',30,224],['草枕','#94a7a0','#26302c',25,212],['徒然草','#7d5a3a','#f2e3c0',27,218],['三四郎','#365a77','#f0e8d6',28,222],['方丈記','#2c2f33','#dccb9c',24,210],['たけくらべ','#c27f8d','#fff5ee',25,214]]};
// (v161: in every other language the English row wears the names its books have there)
const OWN=/*TITLES*/{};
function row(){const l=lang(),mine=OWN[window.RWLANG]||(()=>{try{return OWN[document.documentElement.lang]}catch(e){}})(),R=mine?{...ROW,en:ROW.en.map((r,i)=>[mine[i+1]||r[0],...r.slice(1)])}:ROW,o=['ko','en','ja'].sort((a,b)=>(b===l)-(a===l)),out=[];for(let i=0;i<12;i++){out.push(R[o[0]][i]);if(i%2)out.push(R[o[1]][i>>1]);if(i%3===2)out.push(R[o[2]][(i/3)|0])}return out.map(([title,color,ink,width,height])=>({title,color,ink,width:width*1.25,height}))}

t61Book=function(){return {b:BOOKS[lang()],front:null}};
t61CoverPic=()=>drawn().then(p=>p.front);
t61BookHTML=function(){const {b}=t61Book(),n=t61();
  return `<div class="t3d-book"><div class="t3d-f t3d-page"><small>${n.note[0]}</small><b data-own>${t61esc(b.title)}</b><span>${n.note[1]}</span><q data-own>${t61esc(b.line)}</q><i></i><i></i><i></i></div>
    <div class="t3d-f t3d-back"></div><div class="t3d-f t3d-spine"><b data-own>${t61esc(b.title)}</b></div>
    <div class="t3d-f t3d-edge"></div><div class="t3d-f t3d-top"></div><div class="t3d-f t3d-bot"></div>
    <div class="t3d-front"><i class="out"></i><i class="in"></i></div></div>`};
t61Row=function(H,gaps){const S=row();let x=-182,k=0,out='';                                  // as before, with these books
  const sp=(x,w,h,b)=>`<div class="t3d-sp" style="left:${x}px;width:${w}px;height:${h}px;--c:${b.color};--ink:${b.ink};font-size:${Math.min(10.5,w*.4).toFixed(1)}px"><b>${t61esc(b.title)}</b></div>`;
  while(x<182){const b=S[k++%S.length],w=Math.round(Math.max(15,Math.min(31,b.width*H/228*.66))),h=Math.round(H*Math.max(.8,Math.min(1.02,b.height/246)));
    const g=gaps.find(([a,c])=>x<c&&x+w>a);if(g){if(g[0]-x>=13)out+=sp(x,g[0]-x-2,h,b);x=g[1]+2;continue}
    out+=sp(x,w,h,b);x+=w+2}
  return out};
t61Dress=function(root){const T=[...root.querySelectorAll('.t3d')];drawn().then(p=>{for(const t of T){for(const k in p)t.style.setProperty('--'+k,`url("${p[k]}")`);t.classList.add('drawn')}});
  try{if(window.WOOD_TEX)for(const t of T){t.style.setProperty('--oak',`url("${WOOD_TEX.oak}")`);t.style.setProperty('--panel',`url("${WOOD_TEX.back}")`)}}catch(e){}};
})();
