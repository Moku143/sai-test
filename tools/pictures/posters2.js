module.exports=(P,T,u)=>{
// the colours of the books. (It was four bands with one book three times over in each: "책마다 그 책의 색으로 페이지 좀 자연스럽게 맞춰줘 책 한 권으로 설명도 너무 구리고".)
// Now many books as the app shows them when they are taken out, each on the colour its cover gives, and one colour runs into the next. (P[21]: the same on ledges, as in a bookshop.)
P[2]=()=>{const K=24.6,B=[['moon',242,1010,21,'#2145a6',-3],['arthur',668,1150,22,'#4a7b90',2],['mermaid',1090,1000,23.5,'#1c6b52',3],['strogoff',228,1600,21,'#4b7f30',2],['aesop',660,1768,24,'#bfa75c',-2],['quixote',1092,1612,21.5,'#ad6c34',-3],['andersen19',238,2196,21.5,'#b33a2a',-2],['nights',668,2378,22.6,'#7c2c20',2],['andersen18',1090,2204,22,'#bb5a28',3],['twilight',232,2796,23,'#32498a',2],['grimm15',672,2960,22,'#b36f52',-2],['snow',1094,2800,23,'#274f98',-3]];
 return `<style>.wl{inset:0;overflow:hidden;background:#16275e}.wl .m{position:absolute;inset:-200px;filter:blur(130px)}.wl i{position:absolute;border-radius:50%}
 .lt{inset:0;background:${B.map(b=>`radial-gradient(320px 390px at ${b[1]}px ${b[2]-60}px,rgba(255,248,232,.17),rgba(255,248,232,0))`).join(',')}}
 .vg{inset:0;background:linear-gradient(180deg,rgba(4,10,34,.46) 0,rgba(4,10,34,.20) 560px,rgba(4,10,34,0) 820px),linear-gradient(90deg,rgba(0,0,0,.16),rgba(0,0,0,0) 16%,rgba(0,0,0,0) 84%,rgba(0,0,0,.16))}
 .bk{position:absolute;filter:drop-shadow(-12px 40px 32px rgba(0,0,0,.40)) drop-shadow(-3px 9px 8px rgba(0,0,0,.34)) brightness(1.04) saturate(1.04)}</style>
 <div class="abs wl"><div class="m">${B.map(b=>`<i style="left:${b[1]+200-330}px;top:${b[2]+200-(b[2]<1300?900:430)}px;width:660px;height:${b[2]<1300?1330:860}px;background:${b[4]}"></i>`).join('')}</div></div><div class="abs lt"></div><div class="abs vg"></div>
 ${B.map(([n,x,y,cm,,r])=>`<img class="bk" src="${u(`sw_${n}.png`)}" style="left:${x}px;top:${y}px;height:${Math.round(cm*K)}px;transform:translate(-50%,-50%) rotate(${r}deg)">`).join('')}
 <h1 class="br">${T.h[1]}</h1><h2 class="br" style="top:540px">${T.s[1]}</h2>`};
P[21]=()=>{const S=[[1346,0,[['moon',232,21,'#1d43a4'],['arthur',668,22,'#3d6c80'],['mermaid',1092,25.5,'#17684f']]],[2090,11,[['strogoff',232,21,'#467a2b'],['aesop',664,24.6,'#c9ae5e'],['quixote',1094,21.5,'#ad6a30']]],[2824,26,[['andersen19',240,21.5,'#b53424'],['nights',668,22.6,'#6d231b'],['twilight',1094,23.6,'#263b78']]]],K=24.4;
 const cells=S.flatMap(([y,,B],r)=>B.map((b,c)=>`<i style="left:${[-300,450,880][c]}px;width:${[750,430,740][c]}px;top:${r?S[r-1][0]:-300}px;height:${r===2?900:y-(r?S[r-1][0]:-300)}px;background:${b[3]}"></i>`)).join('');
 return `<style>.wl{inset:0;overflow:hidden}.wl .m{position:absolute;inset:0;filter:blur(120px) saturate(1.05)}.wl i{position:absolute}
 .lt{inset:0;background:${S.flatMap(([y,,B])=>B.map(b=>`radial-gradient(330px 420px at ${b[1]}px ${y-420}px,rgba(255,246,224,.26),rgba(255,246,224,0))`)).join(',')}}
 .vg{inset:0;background:linear-gradient(90deg,rgba(0,0,0,.30),rgba(0,0,0,0) 20%,rgba(0,0,0,0) 80%,rgba(0,0,0,.30)),linear-gradient(180deg,rgba(4,10,34,.50) 0,rgba(4,10,34,.18) 560px,rgba(4,10,34,0) 860px)}
 .bk{position:absolute;transform:translate(-50%,0);filter:drop-shadow(26px 14px 24px rgba(0,0,0,.42)) drop-shadow(6px 5px 7px rgba(0,0,0,.38)) brightness(1.04) saturate(1.05)}
 .ct{position:absolute;height:20px;border-radius:50%;background:rgba(0,0,0,.62);filter:blur(9px)}
 .tp{position:absolute;left:0;width:1320px;background-size:1320px 40px}.tp::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.05))}
 .lg{position:absolute;left:0;width:1320px;height:44px;box-shadow:inset 0 2px 0 rgba(255,232,196,.34),inset 0 -9px 14px rgba(0,0,0,.4)}
 .us{position:absolute;left:0;width:1320px;height:130px;background:linear-gradient(rgba(0,0,0,.46),rgba(0,0,0,.16) 34%,rgba(0,0,0,0))}</style>
 <div class="abs wl"><div class="m">${cells}</div></div><div class="abs lt"></div><div class="abs vg"></div>
 ${S.map(([y,t,B])=>`<div class="us" style="top:${y+44}px"></div>${t?`<div class="tp" style="top:${y-t}px;height:${t}px;background-image:url(${u('ledge_top.png')})"></div>`:''}<div class="lg" style="top:${y}px;background:url(${u('ledge.png')}) 0 0/100% 100%"></div>${B.map(([n,x,cm])=>`<div class="ct" style="left:${x-cm*K*.33}px;width:${cm*K*.7}px;top:${y-Math.max(4,t*.55)-10}px"></div><img class="bk" src="${u(`sw_${n}.png`)}" style="left:${x}px;height:${Math.round(cm*K)}px;top:${Math.round(y-Math.max(1,t*.5)-cm*K*(1-42/1185))}px">`).join('')}`).join('')}
 <h1 class="br">${T.h[1]}</h1><h2 class="br" style="top:540px">${T.s[1]}</h2>`};
// fifteen designs of the case, one to a bay
P[3]=()=>{const K=['oak','najeon','marble','rattan','burl','tartan','velvet','terrazzo','denim','leopard','floral','checker','houndstooth','croc','paisley'],w=440,h=Math.round(440*693/657),t0=660;return `<style>.c{position:absolute;width:${w}px;height:${h}px;display:block}.lb{position:absolute;z-index:3;padding:7px 20px 9px;border-radius:7px;background:#f6ecd8;color:#2b1d10;font-weight:700;font-size:34px;letter-spacing:-.02em;transform:translateX(-50%);box-shadow:0 3px 10px rgba(0,0,0,.5)}.hd{left:0;top:0;width:1320px;height:${t0+2}px;background:url(${u('head_tartan.png')}) 0 100%/1320px auto}.hd2{left:0;top:0;width:1320px;height:${t0+2}px;background:linear-gradient(rgba(14,6,8,.50),rgba(14,6,8,.34) 70%,rgba(14,6,8,.62))}h1,h2{text-shadow:0 4px 18px rgba(0,0,0,.8)}</style>
 <div class="abs hd"></div><div class="abs hd2"></div>
 ${K.map((k,i)=>`<img class="c" src="${u(`d_${k}.png`)}" style="left:${(i%3)*w}px;top:${t0+Math.floor(i/3)*h}px"><div class="lb" data-max="412" style="white-space:nowrap;left:${(i%3)*w+w/2}px;top:${t0+(Math.floor(i/3)+1)*h-50}px">${T.designs[k]}</div>`).join('')}
 <h1 class="br">${T.h[2]}</h1><h2 class="br" style="top:540px">${T.s[2]}</h2>`};
};
