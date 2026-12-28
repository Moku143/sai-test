// only looks: what is there, and may this key write to the app's page?
import {api,theApp} from './asc.mjs';
const app=await theApp(),id=app.id;console.log('app',id,app.attributes.name,app.attributes.primaryLocale,app.attributes.sku?'sku ok':'');
const I=await api('GET',`/v1/apps/${id}/appInfos?include=appInfoLocalizations,primaryCategory`);for(const x of I.j?.data||[])console.log('  info',x.id,x.attributes.state||x.attributes.appStoreState,JSON.stringify(x.attributes));
const L=(I.j?.included||[]).filter(x=>x.type==='appInfoLocalizations');for(const l of L)console.log('  loc',l.id,l.attributes.locale,l.attributes.name,'|',l.attributes.subtitle);
if(L[0])await api('PATCH','/v1/appInfoLocalizations/'+L[0].id,{data:{type:'appInfoLocalizations',id:L[0].id,attributes:{subtitle:L[0].attributes.subtitle}}});
const P=await api('GET',`/v1/apps/${id}/inAppPurchasesV2`);for(const x of P.j?.data||[])console.log('  iap',x.id,x.attributes.productId,x.attributes.state);
const V=await api('GET',`/v1/apps/${id}/appStoreVersions?include=appStoreVersionLocalizations`);for(const x of V.j?.data||[])console.log('  version',x.id,x.attributes.versionString,x.attributes.appStoreState,x.attributes.releaseType);for(const x of V.j?.included||[])console.log('  vloc',x.id,x.attributes.locale);
const T=await api('GET','/v1/territories?limit=200');console.log('  territories',T.j?.data?.length);
await api('GET',`/v1/apps/${id}/appAvailabilityV2`);await api('GET',`/v1/apps/${id}/appPriceSchedule`);
const G=await api('GET',`/v1/apps/${id}/ageRatingDeclaration`);
const B=await api('GET',`/v1/builds?filter[app]=${id}&sort=-uploadedDate&limit=3`);for(const x of B.j?.data||[])console.log('  build',x.attributes.version,x.attributes.processingState,'encryption asked',x.attributes.usesNonExemptEncryption);
