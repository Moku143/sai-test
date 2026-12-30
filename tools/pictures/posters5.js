const fs=require('fs');
// picture 8 for the languages whose books are seldom found by barcode: the three photographs of a book, and the book on the shelf
module.exports=(P,T,u,LG)=>{
P['8b']=()=>{const S=JSON.parse(fs.readFileSync('out/size.json')),k=1320/214,x0=3.6,top=1560,row=S.row;const Y=y=>(y-row[1])*k+top,X=x=>(x-x0)*k;
 const H=700,W=[340,947,969].map(w=>Math.round(H*w/1500)),G=56,L0=Math.round((1320-W[0]-W[1]-W[2]-2*G)/2),XS=[L0,L0+W[0]+G,L0+W[0]+W[1]+2*G],TOP=706,ROT=[-2.2,1.4,-1.2],F=['moon_spine','moon_front','moon_back'],N=T.sides8b||['Spine','Front cover','Back cover'];
 const m=S.b.find(b=>b[0]==='moon'),[,ml,mt,mw,mh]=m;
 return `<style>.cam{left:0;top:0;width:1320px;height:1580px;overflow:hidden;background:url(${u('table.jpg')}) 0 -500px/1320px auto}
 .sh{inset:0;background:linear-gradient(180deg,rgba(8,5,3,.78) 0,rgba(8,5,3,.55) 560px,rgba(8,5,3,.05) 860px,rgba(8,5,3,0) 1200px,rgba(8,5,3,.35))}
 .pc{position:absolute;top:${TOP}px;height:${H}px;border-radius:5px;background-size:100% 100%;box-shadow:0 34px 60px rgba(0,0,0,.6),0 8px 16px rgba(0,0,0,.42);z-index:2}.pc::after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(100deg,rgba(255,255,255,.16),rgba(255,255,255,0) 42%,rgba(0,0,0,.22))}
 .lb{position:absolute;top:${TOP+H+30}px;height:60px;transform:translateX(-50%);white-space:nowrap;font-weight:700;font-size:40px;line-height:60px;color:#fbeed6;letter-spacing:-.01em;text-shadow:0 2px 8px #000;z-index:3}
 .sf{left:0;top:${top}px;width:1320px;height:${2868-top}px;overflow:hidden;box-shadow:0 -20px 50px rgba(0,0,0,.6)}.sf img{position:absolute;left:${-x0*k}px;top:${-row[1]*k}px;width:${440*k}px}
 .ring{position:absolute;left:${X(ml)-10}px;top:${Y(mt)-12}px;width:${mw*k+20}px;height:${mh*k+16}px;border:8px solid #f2b84b;border-radius:18px;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 0 46px rgba(242,184,75,.55),inset 0 0 30px rgba(242,184,75,.18);z-index:4}</style>
 <div class="abs cam">${F.map((f,i)=>`<div class="pc" style="left:${XS[i]}px;width:${W[i]}px;transform:rotate(${ROT[i]}deg);background-image:url(${u('cut/'+f+'.jpg')})"></div>`).join('')}<div class="abs sh"></div>
 ${N.map((n,i)=>{const c=XS[i]+W[i]/2,w=i?W[i]+30:230;return `<div class="lb" data-max="${w}" style="left:${c}px">${n}</div>`}).join('')}</div>
 <div class="abs sf"><img src="${u('size.png')}"></div><div class="ring"></div>
 <h1 class="br">${T.h8b}</h1><h2 class="br" style="top:540px">${T.s8b}</h2>`};
};
