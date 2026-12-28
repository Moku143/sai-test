// App Store Connect, spoken to with the repository's own key (never printed). This repository is public: nothing personal goes to the log.
import crypto from 'node:crypto';
const {ASC_KEY_ID:kid,ASC_ISSUER_ID:iss,ASC_KEY_P8:p8}=process.env,b64=x=>Buffer.from(x).toString('base64url');let tok='',exp=0;
const token=()=>{const n=Math.floor(Date.now()/1000);if(n<exp-60)return tok;exp=n+1100;const h=b64(JSON.stringify({alg:'ES256',kid,typ:'JWT'}))+'.'+b64(JSON.stringify({iss,iat:n,exp,aud:'appstoreconnect-v1'}));tok=h+'.'+crypto.sign('sha256',Buffer.from(h),{key:p8,dsaEncoding:'ieee-p1363'}).toString('base64url');return tok};
export async function api(method,path,body,quiet){for(let i=0;;i++){let r,t='';try{r=await fetch(path.startsWith('http')?path:'https://api.appstoreconnect.apple.com'+path,{method,headers:{Authorization:'Bearer '+token(),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});t=await r.text()}catch(e){if(i<5){await new Promise(s=>setTimeout(s,4000*(i+1)));continue}throw e}
  let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if((r.status===429||r.status>=500)&&i<5){await new Promise(s=>setTimeout(s,4000*(i+1)));continue}
  if(!quiet||r.status>=400)console.log(method,path.replace(/https:\/\/[^/]+/,'').slice(0,120),r.status,r.status>=400?(j&&j.errors||[]).map(e=>`${e.code}: ${e.title} — ${e.detail}`).join(' || ').slice(0,700):'');return {s:r.status,j}}}
export const BUNDLE='app.readwood.ios';
export async function theApp(){const a=await api('GET','/v1/apps?filter[bundleId]='+BUNDLE,null,true),x=(a.j?.data||[]).find(d=>d.attributes.bundleId===BUNDLE);if(!x)throw new Error('no app');return x}
