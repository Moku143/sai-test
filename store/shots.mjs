// the pictures of the page, in every language (shots/<lang>/1.jpg … 10.jpg); a language of ours can serve several of Apple's. What was there before is replaced.
import {api,theApp} from './asc.mjs';import fs from 'node:fs';import crypto from 'node:crypto';
const D=JSON.parse(fs.readFileSync('store/data.json','utf8')),only=(process.env.ONLY||'').split(',').filter(Boolean),TYPE='APP_IPHONE_67';
const all=async p=>{let out=[],n=p;while(n){const r=await api('GET',n,null,true);out=out.concat(r.j?.data||[]);n=r.j?.links?.next}return out};
export async function send(kind,rel,to,file,name){const buf=fs.readFileSync(file),r=await api('POST','/v1/'+kind,{data:{type:kind,attributes:{fileName:name,fileSize:buf.length},relationships:{[rel]:{data:to}}}},true);if(r.s>=400)return (r.j?.errors||[]).map(e=>e.code+' '+e.detail).join(' / ').slice(0,300);
  const d=r.j.data;for(const o of d.attributes.uploadOperations||[]){for(let i=0;;i++){const q=await fetch(o.url,{method:o.method,headers:Object.fromEntries((o.requestHeaders||[]).map(h=>[h.name,h.value])),body:buf.subarray(o.offset,o.offset+o.length)}).catch(e=>({ok:false,status:String(e)}));if(q.ok)break;if(i>3)return 'upload '+q.status;await new Promise(s=>setTimeout(s,2500*(i+1)))}}
  const u=await api('PATCH','/v1/'+kind+'/'+d.id,{data:{type:kind,id:d.id,attributes:{uploaded:true,sourceFileChecksum:crypto.createHash('md5').update(buf).digest('hex')}}},true);return u.s>=400?(u.j?.errors||[]).map(e=>e.code+' '+e.detail).join(' / ').slice(0,300):''}
if(process.argv[1].endsWith('shots.mjs')){
const app=await theApp(),ver=(await all(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`)).find(x=>/PREPARE|REJECT/.test(x.attributes.appStoreState||x.attributes.appVersionState||''));
const V=(await all(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations?limit=200`)).filter(v=>D[v.attributes.locale]&&fs.existsSync('shots/'+D[v.attributes.locale].lang+'/1.jpg')&&(!only.length||only.includes(v.attributes.locale)||only.includes(D[v.attributes.locale].lang)));console.log('languages to fill',V.length);
const bad=[];let done=0,n=0;const work=[...V];await Promise.all([0,1,2,3].map(async()=>{for(let v;v=work.shift();){const l=v.attributes.locale,dir='shots/'+D[l].lang+'/';
  let set=(await all(`/v1/appStoreVersionLocalizations/${v.id}/appScreenshotSets?limit=50`)).find(s=>s.attributes.screenshotDisplayType===TYPE);
  if(!set){const r=await api('POST','/v1/appScreenshotSets',{data:{type:'appScreenshotSets',attributes:{screenshotDisplayType:TYPE},relationships:{appStoreVersionLocalization:{data:{type:'appStoreVersionLocalizations',id:v.id}}}}},true);set=r.j?.data;if(!set){bad.push(l+' set '+JSON.stringify(r.j).slice(0,200));continue}}
  for(const o of await all(`/v1/appScreenshotSets/${set.id}/appScreenshots?limit=50`))await api('DELETE','/v1/appScreenshots/'+o.id,null,true);
  let ok=0;for(let i=1;i<=10;i++){const f=dir+i+'.jpg';if(!fs.existsSync(f))continue;const e=await send('appScreenshots','appScreenshotSet',{type:'appScreenshotSets',id:set.id},f,`${D[l].lang}-${i}.jpg`);if(e)bad.push(l+' '+i+' '+e);else{ok++;n++}}
  done++;console.log(l,ok)}}));
console.log('pictures sent',n,'in',done,'languages');
// what became of them
await new Promise(s=>setTimeout(s,60000));let st={};for(const v of V){const set=(await all(`/v1/appStoreVersionLocalizations/${v.id}/appScreenshotSets?limit=50`)).find(s=>s.attributes.screenshotDisplayType===TYPE);if(!set)continue;for(const o of await all(`/v1/appScreenshotSets/${set.id}/appScreenshots?limit=50`)){const a=o.attributes.assetDeliveryState||{};st[a.state]=(st[a.state]||0)+1;if(a.errors&&a.errors.length)bad.push(v.attributes.locale+' '+o.attributes.fileName+' '+a.errors.map(e=>e.code+' '+e.description).join(', '))}}
console.log('state',JSON.stringify(st));for(const b of bad)console.log('NOT',b)}
