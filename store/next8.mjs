// For the next version, once it is open for editing (being prepared, or sent back by review): in the languages of store/next.json the two
// lines of the description about adding a book are replaced (photograph first; the barcode "when the book is listed"). `check` only looks.
import {api,theApp} from './asc.mjs';import fs from 'node:fs';
const N=JSON.parse(fs.readFileSync('store/next.json','utf8')),look=process.argv[2]==='check';
const app=await theApp(),vers=(await api('GET',`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`,null,true)).j.data||[];
const st=x=>x.attributes.appStoreState||x.attributes.appVersionState||'';
console.log('versions:',vers.map(x=>x.attributes.versionString+' '+st(x)).join(', '));
const ver=vers.find(x=>/PREPARE|REJECT/.test(st(x)));
if(!ver){console.log('no version is open for editing: nothing changed');process.exit(look?0:1)}
const V=Object.fromEntries(((await api('GET',`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations?limit=200`,null,true)).j.data||[]).map(x=>[x.attributes.locale,x]));
console.log('open:',ver.attributes.versionString,'| languages to change',Object.keys(N).length,'| not on the page:',Object.keys(N).filter(l=>!V[l]).join(',')||'none');
if(look)process.exit(0);
let k=0;const bad=[];for(const [l,t] of Object.entries(N)){if(!V[l])continue;const r=await api('PATCH','/v1/appStoreVersionLocalizations/'+V[l].id,{data:{type:'appStoreVersionLocalizations',id:V[l].id,attributes:{description:t.desc}}},true);
  if(r.s>=400)bad.push(l+' '+(r.j?.errors||[]).map(e=>e.code+' '+e.detail).join(' / ').slice(0,300));else k++}
console.log('descriptions changed',k);for(const b of bad)console.log('NOT',b);
