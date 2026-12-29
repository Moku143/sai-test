// one picture of the page anew in every language, at its place: N=3 node store/one.mjs (shots/<lang>/N.jpg)
import {api,theApp} from './asc.mjs';import {send} from './shots.mjs';import fs from 'node:fs';
const D=JSON.parse(fs.readFileSync('store/data.json','utf8')),N=+process.env.N,TYPE='APP_IPHONE_67';if(!(N>=1&&N<=10))throw new Error('N');
const all=async p=>{let out=[],n=p;while(n){const r=await api('GET',n,null,true);out=out.concat(r.j?.data||[]);n=r.j?.links?.next}return out};
const app=await theApp(),ver=(await all(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`)).find(x=>/PREPARE|REJECT/.test(x.attributes.appStoreState||x.attributes.appVersionState||''));
const V=(await all(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations?limit=200`)).filter(v=>D[v.attributes.locale]);console.log('languages',V.length);const bad=[];let done=0;const work=[...V],sets=[];
await Promise.all([0,1,2,3].map(async()=>{for(let v;v=work.shift();){const l=v.attributes.locale,set=(await all(`/v1/appStoreVersionLocalizations/${v.id}/appScreenshotSets?limit=50`)).find(s=>s.attributes.screenshotDisplayType===TYPE);if(!set){bad.push(l+' no set');continue}
  const shots=()=>all(`/v1/appScreenshotSets/${set.id}/appScreenshots?limit=50`),L=await shots(),name=`${D[l].lang}-${N}.jpg`,old=L.filter(o=>o.attributes.fileName===name);if(L.length!==10||old.length!==1){bad.push(l+' has '+L.length+' pictures, '+old.length+' of this name');continue}
  await api('DELETE','/v1/appScreenshots/'+old[0].id,null,true);const e=await send('appScreenshots','appScreenshotSet',{type:'appScreenshotSets',id:set.id},'shots/'+D[l].lang+'/'+N+'.jpg',name);if(e){bad.push(l+' '+e);continue}
  const now=await shots(),num=o=>+/-(\d+)\.jpg$/.exec(o.attributes.fileName)[1],want=[...now].sort((a,b)=>num(a)-num(b));
  const r=await api('PATCH',`/v1/appScreenshotSets/${set.id}/relationships/appScreenshots`,{data:want.map(o=>({type:'appScreenshots',id:o.id}))},true);if(r.s>=400){bad.push(l+' order '+(r.j?.errors||[]).map(e=>e.code+' '+e.detail).join(' / ').slice(0,200));continue}done++;sets.push([l,set.id])}}));
console.log('changed',done);await new Promise(s=>setTimeout(s,45000));
let st={},order=0;for(const [l,id] of sets){const L=await all(`/v1/appScreenshotSets/${id}/appScreenshots?limit=50`),n=L.map(o=>+/-(\d+)\.jpg$/.exec(o.attributes.fileName)[1]);if(n.join()==='1,2,3,4,5,6,7,8,9,10')order++;else bad.push(l+' order '+n.join());for(const o of L){const a=o.attributes.assetDeliveryState||{};st[a.state]=(st[a.state]||0)+1;if(a.errors&&a.errors.length)bad.push(l+' '+o.attributes.fileName+' '+a.errors.map(e=>e.code).join())}}
console.log('in order',order,'state',JSON.stringify(st));for(const b of bad)console.log('NOT',b);
