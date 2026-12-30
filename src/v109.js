
// ===== v161 — 일기장 값 =====
// 사용자(12월 28일 23:05): "일기장 처음 30일은 무료로 한권 주고 그 다음 100일짜리 3300원 9900원은 결제하면 무제한으로 몇권이든"
// free: the first diary, up to 30 days. one: a diary of up to 100 days, used up when it is made (a consumable). all: as many diaries as one likes, each up to
// a year, for good (a non-consumable; it can be restored). The App Store holds the money side and names the price in the buyer's own currency
// (Shop.swift); a page without the app plays the same with stand-in prices, for trying and for the pictures.
(()=>{
const $i=i=>document.getElementById(i),D=()=>window.RWDATED,MAX=365,app=typeof SAI_APP!=='undefined'&&SAI_APP;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const S={all:false,credits:0,price:{},busy:false,known:false};try{const k=JSON.parse(get('rw-shop')||'{}');S.all=!!k.all;S.credits=Math.max(0,+k.credits||0);if(app)S.price=k.price||{}}catch(e){}
const keep=()=>put('rw-shop',JSON.stringify({all:S.all,credits:S.credits,price:S.price}));
// ---------- the two sides that can answer: the phone, or a stand-in ----------
const phone=o=>window.Capacitor.nativePromise('BookScan','shop',o);
const stand=(()=>{const st={all:S.all,credits:S.credits,say:'ok',goods:[{id:'one',price:'3,300원',amount:'3300',cur:'KRW'},{id:'all',price:'9,900원',amount:'9900',cur:'KRW'}]};
  const f=async o=>{if(o.op==='buy'){if(st.say!=='ok')return {result:st.say,all:st.all,credits:st.credits};if(o.id==='all')st.all=true;else st.credits++;return {result:'ok',all:st.all,credits:st.credits}}
    if(o.op==='use'){st.credits=Math.max(0,st.credits-1)}if(o.op==='restore'&&st.old)st.all=true;if(o.op==='redeem'){if(st.code==='all')st.all=true;return {result:st.code==='none'?'fail':'ok',all:st.all,credits:st.credits}}return {result:'ok',goods:st.goods,all:st.all,credits:st.credits}};f.st=st;return f})();
let side=app?phone:stand;
const money=g=>g.cur==='KRW'&&(typeof RWLANG==='undefined'||RWLANG==='ko')&&+g.amount?Number(g.amount).toLocaleString('ko-KR')+'원':g.price;
const told=r=>{if(!r)return;if('all' in r)S.all=!!r.all;if('credits' in r)S.credits=Math.max(0,+r.credits||0);if(r.goods&&r.goods.length){S.price={};for(const g of r.goods)S.price[g.id]=money(g);S.known=true}keep();rowSay();paint&&paint()};
// the row in the settings says what is owned, also when it has just been bought from there
function rowSay(){const st=$i('settings'),row=st&&st.querySelector('#setPlan .set-val span');if(row)row.textContent=S.all?'무제한':S.credits>0?`100일 ${S.credits}권`:free()?'첫 일기장 무료':'';
  const add=$i('addDiaryV');if(add)add.textContent=S.all?'무제한':S.credits>0?`100일 ${S.credits}권 보유`:free()?'첫 일기장 무료':S.price.one||''}
const load=()=>side({op:'state'}).then(told).catch(e=>console.warn('shop',e));
// ---------- what a period asks for ----------
const free=()=>get('rw-free')!=='1',fit=(o,cap)=>{const R=D(),end=cap>=MAX?R.last(o.from):R.plus(o.from,cap-1);return {from:o.from,to:o.to<=end?o.to:end,cap}};
function ask(o){const n=D().days(o.from,o.to),has=o.b?+o.b.diary.term.cap||30:0;
  if(S.all)return Promise.resolve({...fit(o,MAX),how:''});
  if(o.b&&n<=has)return Promise.resolve({from:o.from,to:o.to,cap:has,how:''});
  if(!o.b&&free()&&n<=30)return Promise.resolve({...fit(o,30),how:'free'});
  if(S.credits>0&&n<=100)return Promise.resolve({...fit(o,100),how:'one'});
  return plan(o)}
const used=how=>{if(how==='free'){put('rw-free','1');rowSay()}else if(how==='one'&&!S.all){S.credits=Math.max(0,S.credits-1);keep();side({op:'use'}).then(told).catch(()=>{})}};
// ---------- the sheet: which one ----------
let paint=null;
// v166 (사용자: "일기장 만들때 결제창 부터 띄워주고 책을 만들 수 있는게 낫지 않나? 지금 유료인지 무료인지 잘 모르겠어"): a new diary begins here, before anything is decorated (o.first)
function plan(o,x){const Sh=D().sheet('dyPlan','일기장 이용권'),n=o?D().days(o.from,o.to):MAX,has=o&&o.b?+o.b.diary.term.cap||30:0;let pick=o&&o.first?free()?'free':'one':n<=100&&o?'one':'all',out=null,note='';
  const cards=()=>[...(o&&!o.b&&free()?[{k:'free',name:D().long1(30),what:'첫 일기장',price:'무료',cap:30}]:[]),...(has<100?[{k:'one',name:D().long1(100),what:'일기장 1권',price:S.credits>0&&o?'보유':S.price.one||'–',cap:100}]:[]),{k:'all',name:'무제한',what:'권수 제한 없음, 최대 365일, 여럿이 함께 쓰기',price:S.all?'이용 중':S.price.all||'–',cap:MAX}];
  const draw=()=>{const C=x?cards().filter(c=>c.k==='all'):cards(),c=C.find(c=>c.k===pick)||C[C.length-1];pick=c.k;const t=o&&fit(o,c.cap),paid=c.k==='free'||c.k==='one'&&S.credits>0&&o||c.k==='all'&&S.all,can=paid||!!S.price[c.k];
    Sh.open(`<div class="bc-head"><b>${x?'여럿이 함께 쓰기':o?o.first?'일기장 만들기':'일기장':'일기장 이용권'}</b><span>${x?'셋 이상은 무제한 이용권에서 함께 쓸 수 있습니다.':o&&o.first?'최대 365일, 하루 한 장':t?D().span(t):S.credits>0?`100일 ${S.credits}권 보유`:'최대 365일, 하루 한 장'}</span></div>
    <div class="pl-cards" role="radiogroup" aria-label="일기장 이용권">${C.map(c=>`<button type="button" class="pl" role="radio" data-k="${c.k}" aria-checked="${c.k===pick}"><span class="o">${PH.check||''}</span><b>${c.name}</b><small>${c.what}</small><span class="p">${c.price}</span></button>`).join('')}</div>
    <button type="button" class="rw-primary" data-go="1"${S.busy||!can||!o&&paid?' disabled':''}><span>${S.busy?'결제 중':!can?'App Store에 연결할 수 없습니다':!o&&paid?'이용 중':paid?(o.b?'기간 바꾸기':c.k==='free'?'무료로 만들기':'만들기'):`${c.price} 결제`}</span></button>
    <p class="pl-foot">${note||'1회 결제, 자동 결제 없음'}</p><p class="pl-more"><button type="button" data-r="1">구매 복원</button><button type="button" data-c="1">쿠폰 입력</button><button type="button" data-l="1">이용약관</button></p>`)};
  const end=()=>{const c=cards().find(c=>c.k===pick);out=o?{...fit(o,c.cap),how:c.k==='all'?'':c.k}:{};Sh.shut()};
  Sh.s.onclick=async e=>{const b=e.target.closest('button');if(!b||S.busy)return;if(b.dataset.k){pick=b.dataset.k;note='';draw();return}if(b.dataset.l){showLegal();return}
    if(b.dataset.c){note='';const r=await redeem();if(r.result==='fail')note='App Store에 연결할 수 없습니다';if(S.all&&o){pick='all';end();return}draw();return}
    if(b.dataset.r){note='구매 내역 확인 중';draw();await restore();note=S.all?'':'복원할 구매가 없습니다';if(S.all){if(o&&S.all){pick='all';end();return}}draw();return}
    if(!b.dataset.go)return;const c=cards().find(c=>c.k===pick);if(c.k==='free'||S.all||c.k==='one'&&S.credits>0&&o){end();return}
    S.busy=true;note='';draw();let r;try{r=await side({op:'buy',id:c.k})}catch(err){r={result:'fail'}}S.busy=false;told(r);
    if(r.result==='ok'){if(o)end();else{Sh.shut();showToast('구매 완료',1800)}return}
    note=r.result==='wait'?'승인 대기 중':r.result==='cancel'?'':'결제하지 못했습니다';draw()};
  if(!S.known)load();draw();paint=()=>{if(!Sh.s.hidden&&!S.busy)draw()};
  return new Promise(r=>{Sh.gone=()=>{paint=null;r(o?out:null)}})}
// before a new diary: which one it will be. Someone who has the unlimited pass goes straight to the cover
function begin(){const t=D().today();return S.all?Promise.resolve({cap:MAX,how:''}):plan({from:t,to:D().plus(t,29),first:1})}
const restore=()=>side({op:'restore'}).then(told).catch(()=>{});
// v175 — a code of ours (사용자: "9900원 쿠폰 만들고 싶은데 설정에서 나도 쓰고 지인들도 좀 주고 추후에 이벤트도 하고"). The app takes no code itself: that is not
// allowed (App Review 3.1.1: no own means of unlocking). The code is an offer code made in App Store Connect for the unlimited pass, and it is typed into
// Apple's own sheet, which this opens; what it gives arrives like any purchase (Shop.swift: watch → RWSHOP.told).
const redeem=async()=>{let r;try{r=await side({op:'redeem'})}catch(e){r={result:'fail'}}told(r);return r||{result:'fail'}};
// ---------- 설정 ----------
{const st=$i('settings');if(st)new MutationObserver(rowSay).observe(st,{childList:true})}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#setPlan,#setRestore,#setCoupon');if(!b)return;if(b.id==='setPlan'){plan(null);return}
  if(b.id==='setCoupon'){const r=await redeem();if(r.result==='fail')showToast('App Store에 연결할 수 없습니다',2000);return}
  await restore();showToast(S.all?'무제한 이용권을 복원했습니다':'복원할 구매가 없습니다',2000)});
{const a=$i('addDiary');if(a)a.onclick=async()=>{const m=$i('addMenu');if(m)m.hidden=true;const p=await begin();if(p)openMaker(null,p)}}
// closed again without a diary: what was paid for is still there, and it says so
{const x=$i('dmClose'),o=x&&x.onclick;if(o)x.onclick=async function(){const was=typeof DM==='object'&&DM.isNew;const r=await o.apply(this,arguments);if(was&&$i('diaryMaker').hidden&&!S.all&&S.credits>0)showToast(`100일 ${S.credits}권 보유`,1800);return r}}
// a third person in a diary (src/v116.js): the unlimited pass, and nothing else
const more=async()=>{if(!S.all)await plan(null,{more:1});return S.all};
window.RWSHOP={ask,used,free,plan,begin,more,restore,redeem,load,told,state:S,get all(){return S.all},get credits(){return S.credits},stand,use(f){side=f;S.known=false;return load()}};
load();
})();
