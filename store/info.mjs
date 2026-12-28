// name, subtitle, keywords, description … in every language (made or brought up to date; nothing is submitted)
import {api,theApp} from './asc.mjs';import fs from 'node:fs';
const D=JSON.parse(fs.readFileSync('store/data.json','utf8')),app=await theApp(),id=app.id,only=(process.env.ONLY||'').split(',').filter(Boolean);
const infos=(await api('GET',`/v1/apps/${id}/appInfos`,null,true)).j.data,info=infos.find(x=>/PREPARE|REJECT/.test(x.attributes.state||x.attributes.appStoreState||''))||infos[0];
const vers=(await api('GET',`/v1/apps/${id}/appStoreVersions?filter[platform]=IOS`,null,true)).j.data,ver=vers.find(x=>/PREPARE|REJECT/.test(x.attributes.appStoreState||x.attributes.appVersionState||''))||vers[0];
const map=async p=>Object.fromEntries(((await api('GET',p,null,true)).j.data||[]).map(x=>[x.attributes.locale,x]));
const I=await map(`/v1/appInfos/${info.id}/appInfoLocalizations?limit=200`);let V=await map(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations?limit=200`);console.log('there now:',Object.keys(I).length,Object.keys(V).length);
const bad=[];let ok=0;
for(const [l,t] of Object.entries(D)){if(only.length&&!only.includes(l))continue;const at={name:t.name,subtitle:t.sub,privacyPolicyUrl:t.privacy},put=a=>I[l]?api('PATCH','/v1/appInfoLocalizations/'+I[l].id,{data:{type:'appInfoLocalizations',id:I[l].id,attributes:a}},true):api('POST','/v1/appInfoLocalizations',{data:{type:'appInfoLocalizations',attributes:{locale:l,...a},relationships:{appInfo:{data:{type:'appInfos',id:info.id}}}}},true);
  let r=await put(at);if(r.s>=400){bad.push([l,t.name,(r.j?.errors||[]).map(e=>e.code+' '+e.detail).join(' / ').slice(0,300)])}else ok++}
console.log('names in',ok);
V=await map(`/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations?limit=200`);let k=0;
for(const [l,t] of Object.entries(D)){if(only.length&&!only.includes(l))continue;const at={description:t.desc,keywords:t.key,promotionalText:t.promo,supportUrl:t.support};
  const r=V[l]?await api('PATCH','/v1/appStoreVersionLocalizations/'+V[l].id,{data:{type:'appStoreVersionLocalizations',id:V[l].id,attributes:at}},true):await api('POST','/v1/appStoreVersionLocalizations',{data:{type:'appStoreVersionLocalizations',attributes:{locale:l,...at},relationships:{appStoreVersion:{data:{type:'appStoreVersions',id:ver.id}}}}},true);
  if(r.s>=400)bad.push([l,'description',(r.j?.errors||[]).map(e=>e.code+' '+(e.source?.pointer||'')+' '+e.detail).join(' / ').slice(0,300)]);else k++}
console.log('descriptions in',k);for(const b of bad)console.log('NOT',b.join(' | '));
