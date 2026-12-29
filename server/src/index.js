// The book look-up of 책일기: one barcode number in, one book out. YES24's Open API is asked with the key kept here (never in the app).
// Nothing is written down of what is asked: no log, no store. GET /v1/book/<ISBN13> · GET /health · PUT /key (this repository's own workflow only)
const UP='https://apis.yes24.com/v1/goods/itemDetail';
export const isbnOK=s=>{if(!/^97[89]\d{10}$/.test(s))return false;let t=0;for(let i=0;i<12;i++)t+=(+s[i])*(i%2?3:1);return (10-t%10)%10===+s[12]};
const say=(status,body,extra={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
const num=(v,a,b)=>{v=+v;return Number.isFinite(v)&&v>=a&&v<=b?v:null},txt=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
// what the app needs of a book, and nothing more
export function book(it,isbn){const goods=num(it&&it.itemId,1,1e12);if(!goods||!txt(it.title,300))return null;
  const w=num(it.width,40,600),l=num(it.length,40,600),h=num(it.height,1,200);
  return {isbn,goods:String(goods),title:txt(it.title,300),sub:txt(it.subTitle,300),auth:txt(it.author,200),pub:txt(it.publisher,120),kind:txt(it.goodsType,40),pages:num(it.pages,1,20000),mm:w&&l?[w,l,h||0]:null,form:txt(it.itemFormat,60),adult:it.adultYn==='Y',link:'https://www.yes24.com/product/goods/'+goods}}
// ---------- the key ----------
// It lies in this repository's secrets on GitHub, the right to put servers on Cloudflare in another repository's. So the server is put up from there and the
// workflow of this one (server.yml) hands the key straight to it: GitHub signs who is speaking (OpenID Connect), and only this repository's workflow is heard.
const ISS='https://token.actions.githubusercontent.com',AUD='book-diary',REPO=['Moku143/sai-test','1420833601'],FLOW=/^Moku143\/sai-test\/\.github\/workflows\/server\.yml@refs\/heads\/(main|next)$/;
const raw=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),part=s=>JSON.parse(new TextDecoder().decode(raw(s)));
export async function ours(token,now=Date.now()/1000){try{const p=String(token||'').split('.');if(p.length!==3)return false;const h=part(p[0]),c=part(p[1]);
  if(h.alg!=='RS256'||!h.kid||c.iss!==ISS||c.aud!==AUD||!(+c.exp>now)||+c.nbf>now+60||c.repository!==REPO[0]||String(c.repository_id)!==REPO[1]||!FLOW.test(c.workflow_ref||''))return false;
  const r=await fetch(ISS+'/.well-known/jwks',{signal:AbortSignal.timeout(8000)}),k=((await r.json()).keys||[]).find(k=>k.kid===h.kid&&k.kty==='RSA');if(!k)return false;
  const key=await crypto.subtle.importKey('jwk',{kty:'RSA',n:k.n,e:k.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,raw(p[2]),new TextEncoder().encode(p[0]+'.'+p[1]))}catch(e){return false}}
let held={k:'',t:0};export const forget=()=>{held={k:'',t:0}};
async function theKey(env){if(env.YES24_API_KEY)return env.YES24_API_KEY;if(!env.KEYS)return '';if(!held.k||Date.now()-held.t>6e5){const k=await env.KEYS.get('yes24').catch(()=>null);if(k!==null||!held.k)held={k:k||'',t:Date.now()}}return held.k}
async function takeKey(q,env){if(!env.KEYS)return say(503,{error:'store'});if(!await ours((q.headers.get('authorization')||'').replace(/^Bearer /,'')))return say(403,{error:'who'});
  const k=(await q.text()).trim();if(!/^[\x21-\x7e]{8,300}$/.test(k))return say(400,{error:'key'});await env.KEYS.put('yes24',k);held={k,t:Date.now()};return say(200,{ok:true})}
export default {async fetch(q,env){const u=new URL(q.url);
  if(q.method==='PUT'&&u.pathname==='/key')return takeKey(q,env);
  if(q.method!=='GET')return say(405,{error:'method'});
  if(u.pathname==='/health')return say(200,{ok:true,key:!!await theKey(env)});
  if(!/^Chaekilgi\//.test(q.headers.get('user-agent')||''))return say(403,{error:'app'});
  const m=/^\/v1\/book\/(\d{13})$/.exec(u.pathname);if(!m)return say(404,{error:'path'});const isbn=m[1];if(!isbnOK(isbn))return say(400,{error:'isbn'});
  if(env.IP_LIMIT){try{const {success}=await env.IP_LIMIT.limit({key:q.headers.get('cf-connecting-ip')||'-'});if(!success)return say(429,{error:'busy'},{'retry-after':'60'})}catch(e){}}
  const key=await theKey(env);if(!key)return say(503,{error:'key'});
  let r;try{r=await fetch(`${UP}?searchType=ISBN13&query=${isbn}&detail=Y`,{headers:{'X-Api-Key':key,accept:'application/json'},signal:AbortSignal.timeout(9000)})}catch(e){return say(504,{error:'slow'})}
  if(r.status===404)return say(404,{error:'none'});
  if(r.status===429)return say(429,{error:'busy'},{'retry-after':'600'});
  if(!r.ok)return say(502,{error:'shop',status:r.status});
  let d;try{d=await r.json()}catch(e){return say(502,{error:'answer'})}
  const items=d&&d.data&&Array.isArray(d.data.items)?d.data.items:[];if(!d||d.success===false)return say(/^(GOODS|SEARCH)_/.test(d&&d.errorCode||'')?404:502,{error:/^(GOODS|SEARCH)_/.test(d&&d.errorCode||'')?'none':'shop'});
  // the paper book first, then whatever carries the number
  const same=items.filter(i=>String(i.isbn13||'')===isbn),L=same.length?same:items,it=L.find(i=>!/ebook|전자책|중고/i.test(i.goodsType||''))||L[0],b=it&&book(it,isbn);
  return b?say(200,b,{'cache-control':'private, max-age=86400'}):say(404,{error:'none'})}};
