// The book look-up of 책일기: one barcode number in, one book out. YES24's Open API is asked with the key kept here (never in the app).
// Nothing is written down: no log, no store. GET /v1/book/<ISBN13> · GET /health
const UP='https://apis.yes24.com/v1/goods/itemDetail';
export const isbnOK=s=>{if(!/^97[89]\d{10}$/.test(s))return false;let t=0;for(let i=0;i<12;i++)t+=(+s[i])*(i%2?3:1);return (10-t%10)%10===+s[12]};
const say=(status,body,extra={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
const num=(v,a,b)=>{v=+v;return Number.isFinite(v)&&v>=a&&v<=b?v:null},txt=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
// what the app needs of a book, and nothing more
export function book(it,isbn){const goods=num(it&&it.itemId,1,1e12);if(!goods||!txt(it.title,300))return null;
  const w=num(it.width,40,600),l=num(it.length,40,600),h=num(it.height,1,200);
  return {isbn,goods:String(goods),title:txt(it.title,300),sub:txt(it.subTitle,300),auth:txt(it.author,200),pub:txt(it.publisher,120),kind:txt(it.goodsType,40),pages:num(it.pages,1,20000),mm:w&&l?[w,l,h||0]:null,form:txt(it.itemFormat,60),adult:it.adultYn==='Y',link:'https://www.yes24.com/product/goods/'+goods}}
export default {async fetch(q,env){const u=new URL(q.url);
  if(q.method!=='GET')return say(405,{error:'method'});
  if(u.pathname==='/health')return say(200,{ok:true,key:!!env.YES24_API_KEY});
  if(!/^Chaekilgi\//.test(q.headers.get('user-agent')||''))return say(403,{error:'app'});
  const m=/^\/v1\/book\/(\d{13})$/.exec(u.pathname);if(!m)return say(404,{error:'path'});const isbn=m[1];if(!isbnOK(isbn))return say(400,{error:'isbn'});
  if(!env.YES24_API_KEY)return say(503,{error:'key'});
  if(env.IP_LIMIT){try{const {success}=await env.IP_LIMIT.limit({key:q.headers.get('cf-connecting-ip')||'-'});if(!success)return say(429,{error:'busy'},{'retry-after':'60'})}catch(e){}}
  let r;try{r=await fetch(`${UP}?searchType=ISBN13&query=${isbn}&detail=Y`,{headers:{'X-Api-Key':env.YES24_API_KEY,accept:'application/json'},signal:AbortSignal.timeout(9000)})}catch(e){return say(504,{error:'slow'})}
  if(r.status===404)return say(404,{error:'none'});
  if(r.status===429)return say(429,{error:'busy'},{'retry-after':'600'});
  if(!r.ok)return say(502,{error:'shop',status:r.status});
  let d;try{d=await r.json()}catch(e){return say(502,{error:'answer'})}
  const items=d&&d.data&&Array.isArray(d.data.items)?d.data.items:[];if(!d||d.success===false)return say(/^(GOODS|SEARCH)_/.test(d&&d.errorCode||'')?404:502,{error:/^(GOODS|SEARCH)_/.test(d&&d.errorCode||'')?'none':'shop'});
  // the paper book first, then whatever carries the number
  const same=items.filter(i=>String(i.isbn13||'')===isbn),L=same.length?same:items,it=L.find(i=>!/ebook|전자책|중고/i.test(i.goodsType||''))||L[0],b=it&&book(it,isbn);
  return b?say(200,b,{'cache-control':'private, max-age=86400'}):say(404,{error:'none'})}};
