// ===== v142 — the four edges are read off the photo itself =====
// 사용자(책등·표지 사진 8장을 보내며): "인식 모델이 너무 구린데 사진 보내줄게 맞춰봐 한 번".
// Whoever proposes the book's place (our net, the phone's cut-out), its corners are a few percent off. Here each of the four
// sides is looked for in the photo near the proposed one, and the four are chosen TOGETHER:
//  · along a side the colour changes across the line for (nearly) its whole length. A paperback's cover bends and a lens
//    bows, so the line may bow a little too;
//  · a side ends where its neighbours cross it: just inside the corner the edge is there, just outside it is not. This is
//    what tells the book's own edge from a line printed parallel to it (the neighbours run on past a printed line) and from
//    a shadow or a table edge outside it (the neighbours stop short of that).
// Pure arithmetic on the pixels; nothing is loaded for it.
(()=>{
const G=typeof window!=='undefined'?window:globalThis;
const cross=(a,b)=>{const den=a.dx*b.dy-a.dy*b.dx;if(Math.abs(den)<1e-9)return null;const t=((b.x-a.x)*b.dy-(b.y-a.y)*b.dx)/den;return [a.x+a.dx*t,a.y+a.dy*t]};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const SOFT=1.7;
const NEAR=[];for(const da of [-1,0,1])for(const db of [-1,0,1])for(const dc of [-1,0,1])if(da||db||dc)NEAR.push([da,db,dc]);
// px: RGBA bytes, W×H; q0: [[x,y]×4] top-left, top-right, bottom-right, bottom-left. opt.reach: how much further than usual a
// side may move; opt.ends: the same for the two short ends of a spine only; opt.edges: which sides may stand on the photo's own
// edge (a book that runs off it), if not all
function snap(px,W,H,q0,opt){opt=opt||{};
  const w=(dist(q0[0],q0[1])+dist(q0[3],q0[2]))/2,h=(dist(q0[0],q0[3])+dist(q0[1],q0[2]))/2,out={q:null,why:''};if(!(w>6&&h>6)){out.why='small';return out}
  const thin=Math.min(w,h)/Math.max(w,h)<.3,tall=h>=w,big=Math.max(W,H),far=thin&&opt.ends||1;
  const C=[(q0[0][0]+q0[1][0]+q0[2][0]+q0[3][0])/4,(q0[0][1]+q0[1][1]+q0[2][1]+q0[3][1])/4];
  const S=[];
  for(let i=0;i<4;i++){                                             // 0 top, 1 right, 2 bottom, 3 left; each runs clockwise
    const A=q0[i],B=q0[(i+1)%4],L=dist(A,B);if(L<4){out.why='small';return out}const ux=(B[0]-A[0])/L,uy=(B[1]-A[1])/L;let nx=uy,ny=-ux;if((A[0]+B[0])/2*nx+(A[1]+B[1])/2*ny<C[0]*nx+C[1]*ny){nx=-nx;ny=-ny}   // outward
    const lengthwise=(i%2===1)===tall,across=i%2?w:h,along=i%2?h:w,reach=(opt.reach||1)*(lengthwise?1:far),share=thin?(lengthwise?.42:.045):.065,R=Math.round(Math.max(6,Math.min(big*.05*reach,share*across*reach))),ext=Math.max(10,along*(thin?(lengthwise?.07+.05*(far-1):.5):.11));
    const m=Math.round(Math.max(40,Math.min(220,L*.5))),K=Math.round(m*(L+2*ext)/L),st=(L+2*ext)/K,O=2*R+1,P=6,bw=O+2*P,band=new Float32Array(K*bw*3);                  // colours in a strip round the side
    for(let k=0;k<K;k++){const t=-ext+(k+.5)*st,bx=A[0]+ux*t,by=A[1]+uy*t;for(let o=0;o<bw;o++){const d=o-P-R,x=bx+nx*d,y=by+ny*d,X=Math.floor(x),Y=Math.floor(y),z=(k*bw+o)*3;if(X<0||Y<0||X>=W-1||Y>=H-1){band[z]=-1;continue}
        const fx=x-X,fy=y-Y,p=(Y*W+X)*4,q=p+W*4,a=(1-fx)*(1-fy),b=fx*(1-fy),c=(1-fx)*fy,e=fx*fy;band[z]=px[p]*a+px[p+4]*b+px[q]*c+px[q+4]*e;band[z+1]=px[p+1]*a+px[p+5]*b+px[q+1]*c+px[q+5]*e;band[z+2]=px[p+2]*a+px[p+6]*b+px[q+2]*c+px[q+6]*e}}
    // the book runs off the photo here: the photo's own edge is this side; there is nothing to read along it, for or against
    {const m=big*.012,e=A[0]<m&&B[0]<m?[1,0,0]:A[0]>W-m&&B[0]>W-m?[1,0,W-1]:A[1]<m&&B[1]<m?[0,1,0]:A[1]>H-m&&B[1]>H-m?[0,1,H-1]:null;
      if(e&&(!opt.edges||opt.edges[i])){const dx=e[0]?0:Math.sign(ux)||1,dy=e[0]?Math.sign(uy)||1:0,on=p=>e[0]?{x:e[2],y:p[1],dx,dy}:{x:p[0],y:e[2],dx,dy},st=on(A),en=on(B),pre=new Float32Array(K+1);for(let k=0;k<K;k++)pre[k+1]=pre[k]+.6;
        S.push({A,ux,uy,nx,ny,L,ext,st,K,O,R,edge:true,cand:[{a:R,b:R,c:0,s:.6,st,en,pre,off:0,sh:null,ch:{a0:[st.x,st.y],b:[en.x,en.y]}}]});S[S.length-1].st=(L+2*ext)/K;continue}}
    // how much the colour changes across, at every place of the strip (two pixels a side, one apart), less what changes along
    const D=new Float32Array(K*O),V=[];
    for(let k=0;k<K;k++)for(let o=0;o<O;o++){const z=(k*bw+o+P)*3;if(band[z-6]<0||band[z+6]<0||band[z]<0){D[k*O+o]=-1;continue}let s=0,f=0,al=0;const lk=k>0&&k<K-1&&band[z-bw*3]>=0&&band[z+bw*3]>=0;
        for(let ch=0;ch<3;ch++){const e=band[z+3+ch]-band[z-3+ch],d=(e+band[z+6+ch]-band[z-6+ch])/2;s+=d*d;f+=e*e;if(lk){const g=band[z-bw*3+ch]-band[z+bw*3+ch];al+=g*g}}
        const v=Math.max(0,Math.sqrt(s)*.6+Math.sqrt(f)*.4-.35*Math.sqrt(al));D[k*O+o]=v;if((k+o)%3===0)V.push(v)}
    if(V.length<20){out.why='off the photo';return out}
    V.sort((a,b)=>a-b);const med=V[V.length>>1],lo=Math.max(5,med*1.7),hi=Math.max(lo+12,Math.min(60,V[(V.length*.97)|0]*.7));
    const E=new Float32Array(K*O),M=new Float32Array(K*O);for(let j=0;j<K*O;j++)E[j]=D[j]<0?0:Math.max(0,Math.min(1,(D[j]-lo)/(hi-lo)));
    for(let k=0;k<K;k++)for(let o=0;o<O;o++){const j=k*O+o;let e=E[j];if(o>0&&E[j-1]*.9>e)e=E[j-1]*.9;if(o<O-1&&E[j+1]*.9>e)e=E[j+1]*.9;M[j]=e}               // a pixel either way is as good
    // every line across the strip: its place at the one end, at the other, and how far it bows between
    const k0=Math.round((ext+L*.03)/st),k1=Math.round((ext+L*.97)/st),kn=k1-k0+1,mx=Math.max(4,Math.min(R,along*(thin&&!lengthwise?.09:.03))),bowMax=thin&&!lengthwise?0:Math.min(R*.8,L*.02),bowStep=Math.max(1.5,bowMax/4),bows=[0];for(let b=bowStep;b<=bowMax+.01;b+=bowStep)bows.push(b,-b);
    const jump=Math.max(1,Math.round(kn/90)),n=Math.ceil(kn/jump),T=new Float32Array(n),U=new Float32Array(n),KK=new Int32Array(n);for(let z=0;z<n;z++){const k=Math.min(k1,k0+z*jump);KK[z]=k*O;T[z]=(k-k0)/(k1-k0);U[z]=4*T[z]*(1-T[z])}
    const sum=(a,b,c)=>{let s=0;const g=b-a;for(let z=0;z<n;z++){const o=(a+g*T[z]+c*U[z]+.5)|0;if(o>=0&&o<O)s+=M[KK[z]+o]}return s/n},cand=[],step=O>130?3:O>60?2:1;
    for(let a=0;a<O;a+=step)for(let b=Math.max(0,Math.ceil(a-2*mx));b<=Math.min(O-1,a+2*mx);b+=step)for(const c of bows){const s=sum(a,b,c)-.012*Math.abs(c)/bowStep;if(s>.14)cand.push({a,b,c,s})}
    // the best of each place: lines that run close together count as one, so that a strong line printed nearby does not fill the list
    cand.sort((p,q)=>q.s-p.s);const keep=[],near=Math.max(3,R*.06);
    for(const c of cand){if(keep.length>=8)break;if(keep.length&&c.s<keep[0].s*.3)break;const m=c.a+c.b+1.33*c.c;if(keep.some(k=>Math.abs(k.a+k.b+1.33*k.c-m)<=2*near&&Math.abs((k.b-k.a)-(c.b-c.a))<=4*near))continue;keep.push(c)}
    if(!keep.length){out.why='no edge '+i;return out}
    for(const c of keep)for(let it=0;it<6;it++){let g=null;for(const [da,db,dc] of NEAR){const a=c.a+da,b=c.b+db,cc=c.c+dc;if(a<0||b<0||a>O-1||b>O-1||Math.abs(cc)>bowMax+.6||(dc&&!bowMax))continue;const v=sum(a,b,cc)-.012*Math.abs(cc)/bowStep;if(v>c.s+1e-4&&(!g||v>g.s))g={a,b,c:cc,s:v}}if(!g)break;Object.assign(c,g)}
    const at=(t,o)=>[A[0]+ux*t+nx*(o-R),A[1]+uy*t+ny*(o-R)];
    for(const c of keep){                                            // the line in the photo (its two ends' own directions), and the edge seen along it, run on past both ends
      const t0=-ext+(k0+.5)*st,t1=-ext+(k1+.5)*st,l=t1-t0,s0=(c.b-c.a+4*c.c)/l,s1=(c.b-c.a-4*c.c)/l,dir=s=>{const x=ux+nx*s,y=uy+ny*s,m=Math.hypot(x,y);return [x/m,y/m]};let p=at(t0,c.a),d=dir(s0);c.st={x:p[0],y:p[1],dx:d[0],dy:d[1]};p=at(t1,c.b);d=dir(s1);c.en={x:p[0],y:p[1],dx:d[0],dy:d[1]};
      c.pre=new Float32Array(K+1);for(let k=0;k<K;k++){const t=(k-k0)/(k1-k0),o=t<0?c.a+s0*l*t:t>1?c.b+s1*l*(t-1):c.a+(c.b-c.a)*t+4*c.c*t*(1-t),oi=Math.round(o);c.pre[k+1]=c.pre[k]+(oi>=0&&oi<O?M[k*O+oi]:0)}
      c.off=(Math.abs(c.a-R)+Math.abs(c.b-R))/2/R;
      // how sharp it is: the change over two pixels as a share of the change over ten. A thing's own edge is sharp, the rim of a shadow is not
      let g1=0,g5=0;for(let z=0;z<n;z++){const o=(c.a+(c.b-c.a)*T[z]+c.c*U[z]+.5)|0;if(o<0||o>=O||M[KK[z]+o]<.3)continue;const i=(KK[z]/O*bw+o+P)*3;if(band[i-15]<0||band[i+15]<0)continue;let a=0,b=0,m=0;for(let ch=0;ch<3;ch++){b+=(band[i+15+ch]-band[i-15+ch])**2}for(let d=-1;d<=1;d++){let e=0;for(let ch=0;ch<3;ch++)e+=(band[i+3*d+3+ch]-band[i+3*d-3+ch])**2;if(e>m)m=e}a=Math.sqrt(m);b=Math.sqrt(b);g1+=a;g5+=Math.max(a,b)}
      c.sh=g5>0?g1/g5:1}
    S.push({A,ux,uy,nx,ny,L,ext,st,K,O,R,D,E,k0,k1,cand:keep})}
  if(opt.dbg)out.dbg=S.map(s=>({R:s.R,cand:s.cand}));
  const at=(s,p)=>((p[0]-s.A[0])*s.ux+(p[1]-s.A[1])*s.uy+s.ext)/s.st;      // where a point lies along a side, in steps of its strip
  const mean=(c,a,b)=>{const N=c.pre.length-1;a=Math.max(0,Math.min(N,a));b=Math.max(0,Math.min(N,b));if(b-a<.5)return 0;const f=v=>{const i=v|0;return c.pre[i]+(i<N?(c.pre[i+1]-c.pre[i])*(v-i):0)};return (f(b)-f(a))/(b-a)};
  let best=null;const w4=[0,1,2,3].map(i=>thin?((i%2===1)===tall?.34:.16):.25),pull=opt.pull===undefined?.12:opt.pull;
  const lean=(u,v)=>Math.abs(Math.atan2((u.b[0]-u.a0[0])*(v.a0[1]-v.b[1])-(u.b[1]-u.a0[1])*(v.a0[0]-v.b[0]),(u.b[0]-u.a0[0])*(v.a0[0]-v.b[0])+(u.b[1]-u.a0[1])*(v.a0[1]-v.b[1])))*57.3;
  const ang=(u,v)=>{const ax=u.b[0]-u.a0[0],ay=u.b[1]-u.a0[1],bx=v.b[0]-v.a0[0],by=v.b[1]-v.a0[1];return Math.atan2(ax*by-ay*bx,ax*bx+ay*by)*57.3};
  const chord=(c)=>({a0:[c.st.x,c.st.y],b:[c.en.x,c.en.y]});for(const s of S)for(const c of s.cand)c.ch=chord(c);
  const judge=(t,r,b,l,TR,BR,tb)=>{const BL=cross(b.en,l.st),TL=cross(l.en,t.st);if(!BL||!TL)return null;
          const Q=[TL,TR,BR,BL],c4=[t,r,b,l];let sc=0,low=1;const cov=[];
          for(let i=0;i<4;i++){const s=S[i],c=c4[i],a=at(s,Q[i]),z=at(s,Q[(i+1)%4]);if(z-a<4)return null;const d=Math.max(2.5,(z-a)*(thin?((i%2===1)===tall?.02:.22):.045)),cv=mean(c,a+.6,z-.6),ia=mean(c,a+.6,a+.6+d),iz=mean(c,z-.6-d,z-.6),oa=mean(c,a-1.2-d,a-1.2),oz=mean(c,z+1.2,z+1.2+d);
            cov.push(cv);if(cv<low)low=cv;sc+=w4[i]*(cv+.3*(Math.min(ia,cv+.2)-oa)+.3*(Math.min(iz,cv+.2)-oz)-pull*c.off*c.off)}
          sc+=.25*low;
          // opposite sides of a book lean alike; the ends of a spine stand across it
          if(thin){const U=tall?[t.ch,b.ch]:[l.ch,r.ch],V=tall?r.ch:t.ch;for(const u of U)sc-=.008*Math.max(0,Math.abs(90-Math.abs(ang(u,V)))-4)}
          // one side much softer than the others: the rim of a shadow
          {const m=[t.sh,r.sh,b.sh,l.sh].filter(v=>v!==null).sort((x,y)=>x-y),mid=m.length===4?(m[1]+m[2])/2:m[m.length>>1];for(let i=0;i<4;i++)if(c4[i].sh!==null)sc-=SOFT*w4[i]*Math.max(0,mid-c4[i].sh-.3)}
          sc-=.006*Math.max(0,tb-(thin&&tall?6:3))+.012*Math.max(0,lean(r.ch,l.ch)-(thin?1.2:3));return {sc,Q,c4,cov,low}};
  for(const t of S[0].cand)for(const r of S[1].cand){const TR=cross(t.en,r.st);if(!TR)continue;for(const b of S[2].cand){const BR=cross(r.en,b.st);if(!BR)continue;const tb=lean(t.ch,b.ch);for(const l of S[3].cand){const g=judge(t,r,b,l,TR,BR,tb);if(g&&(!best||g.sc>best.sc))best=g}}}
  if(!best){out.why='no four';return out}
  // one side much softer than the rest, so perhaps the rim of a shadow: the next best with that side on quite another line, for whoever asks to look again from there
  const softest=(()=>{const v=best.c4.map(c=>c.sh).filter(v=>v!==null).sort((a,b)=>a-b);return v.length>2&&v[v.length>>1]-v[0]>.3?best.c4.findIndex(c=>c.sh===v[0]):-1})();
  if(softest>=0){let alt=null;for(const i of [softest])for(const c of S[i].cand){if(Math.abs((c.a+c.b)-(best.c4[i].a+best.c4[i].b))/2<Math.max(5,(i%2?w:h)*.013))continue;const k=best.c4.slice();k[i]=c;const TR=cross(k[0].en,k[1].st),BR=cross(k[1].en,k[2].st);if(!TR||!BR)continue;const g=judge(k[0],k[1],k[2],k[3],TR,BR,lean(k[0].ch,k[2].ch));if(g&&(!alt||g.sc>alt.sc))alt=g}if(alt)out.alt={q:alt.Q,sc:+alt.sc.toFixed(3)}}
  // the last pixel: along each chosen line, where the colour turns fastest within three pixels of it; a line, bowed if need be, through those places
  const L2=best.c4.map((c,i)=>{const s=S[i];if(s.edge)return c;const a=Math.max(0,Math.ceil(at(s,best.Q[i])+1)),z=Math.min(s.K-1,Math.floor(at(s,best.Q[(i+1)%4])-1)),pts=[],l=s.k1-s.k0;
    for(let k=a;k<=z;k++){const t=(k-s.k0)/l,o=c.a+(c.b-c.a)*t+4*c.c*t*(1-t);let bo=-1,bv=0;for(let d=-3;d<=3;d++){const j=Math.round(o)+d;if(j<1||j>=s.O-1)continue;const v=s.D[k*s.O+j]*(1-.07*Math.abs(d));if(v>bv){bv=v;bo=j}}if(bo<0||s.E[k*s.O+bo]<.25)continue;
      const p=s.D[k*s.O+bo-1],q=s.D[k*s.O+bo+1],m=s.D[k*s.O+bo],den=p-2*m+q,f=p>=0&&q>=0&&den<-1e-6?Math.max(-.5,Math.min(.5,.5*(p-q)/den)):0;pts.push([(k-a)/(z-a||1)*2-1,bo+f])}
    const N=pts.length;if(N<8)return c;const quad=c.c!==0||(N>24&&!(thin&&(i%2===1)!==tall));let X=[0,0,0],ws=pts.map(()=>1);
    for(let it=0;it<5;it++){const m=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];pts.forEach(([x,y],j)=>{const v=[1,x,quad?x*x:0],w=ws[j];for(let r=0;r<3;r++){for(let q=0;q<3;q++)m[r][q]+=w*v[r]*v[q];m[r][3]+=w*v[r]*y}});if(!quad)m[2][2]=1;else m[2][2]+=N*.004;       // a bow has to be earned
      for(let r=0;r<3;r++){const p=m[r][r];if(Math.abs(p)<1e-9)return c;for(let q=r;q<4;q++)m[r][q]/=p;for(let u=0;u<3;u++)if(u!==r){const f=m[u][r];for(let q=r;q<4;q++)m[u][q]-=f*m[r][q]}}
      X=[m[0][3],m[1][3],m[2][3]];ws=pts.map(([x,y])=>{const e=Math.abs(y-X[0]-X[1]*x-X[2]*x*x);return e<.8?1:.8/e})}
    const half=(z-a)*s.st/2,mid=-s.ext+((a+z)/2+.5)*s.st,mk=x=>{const o=X[0]+X[1]*x+X[2]*x*x,g=(X[1]+2*X[2]*x)/half,t=mid+x*half,dx=s.ux+s.nx*g,dy=s.uy+s.ny*g,q=Math.hypot(dx,dy);return {x:s.A[0]+s.ux*t+s.nx*(o-s.R),y:s.A[1]+s.uy*t+s.ny*(o-s.R),dx:dx/q,dy:dy/q}};return {st:mk(-1),en:mk(1)}});
  const Q=[cross(L2[3].en,L2[0].st),cross(L2[0].en,L2[1].st),cross(L2[1].en,L2[2].st),cross(L2[2].en,L2[3].st)],fine=Q.every((p,i)=>p&&dist(p,best.Q[i])<Math.max(8,big*.006));
  out.q=fine?Q:best.Q;out.sc=+best.sc.toFixed(3);out.low=+best.low.toFixed(2);out.cov=best.cov.map(v=>+v.toFixed(2));if(opt.dbg)out.sh=best.c4.map(c=>c.sh===null?null:+c.sh.toFixed(2));out.move=+(Math.max(...out.q.map((p,i)=>dist(p,q0[i])))/Math.hypot(w,h)).toFixed(3);out.why='ok';return out}
G.RWSNAP={snap};
})();
