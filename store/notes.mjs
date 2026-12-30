// what the reviewer is told. The contact (name, telephone, e-mail) is left for the owner to fill in on the page.
import {api,theApp} from './asc.mjs';
const app=await theApp(),r=await api('GET',`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&include=appStoreReviewDetail`,null,true),v=r.j.data.find(x=>/PREPARE|REJECT/.test(x.attributes.appStoreState||''));
const notes=`The app has no account. Everything the user writes or photographs is stored on the device and, when iCloud is on, in the user's own iCloud (iCloud Documents, a container that is not shown in the Files app). We cannot read it.

Try it: tap + and "Scan a barcode", then point the camera at any book. With no book at hand, press the shutter once, choose "Type number" and enter an ISBN such as 9780141439761. Book details and covers are looked up by ISBN at YES24 (its official Open API, through a small server of ours that stores nothing), openBD and Open Library; the source is named on the screen, and covers are loaded each time they are shown, not stored.

Diary and purchases: tap + and "Make a diary". The first diary (up to 30 days) is free. For a longer one, tap the dates, choose 100 days or 1 year, and tap Create: the two in-app purchases appear (100-day diary: consumable, one diary; unlimited: non-consumable). "Restore purchases" is on the same sheet and in Settings.

iCloud backup: it runs by itself; see Settings (the gear) > iCloud Backup. To try it, wait until "Last backup" is shown there, delete the app, install it again and press "Agree and start": the app offers to restore. The backup is free.

Shared diary: a diary can be sent to an iPhone nearby with AirDrop. It opens only on the two devices.

The camera is used for barcodes, covers and lines of text in a book; the local network only for sending a diary to the iPhone nearby.

Settings > "Redeem code" (also on the sheet of the passes) opens Apple's own offer code sheet (StoreKit, AppStore.presentOfferCodeRedeemSheet). The app has no code mechanism of its own. Offer codes for the unlimited pass will be created in App Store Connect after approval.`;
const old=await api('GET',`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`,null,true);
const c=old.j?.data?.attributes||{},who={contactFirstName:c.contactFirstName,contactLastName:c.contactLastName,contactEmail:c.contactEmail,contactPhone:c.contactPhone};   // Apple wants them with every change; they are never printed
if(old.j?.data&&!Object.values(who).every(Boolean))console.log('the notes stay as they are until the contact is filled in on the page');
else if(old.j?.data)await api('PATCH','/v1/appStoreReviewDetails/'+old.j.data.id,{data:{type:'appStoreReviewDetails',id:old.j.data.id,attributes:{notes,demoAccountRequired:false,...who}}});
else await api('POST','/v1/appStoreReviewDetails',{data:{type:'appStoreReviewDetails',attributes:{notes,demoAccountRequired:false},relationships:{appStoreVersion:{data:{type:'appStoreVersions',id:v.id}}}}});
console.log('version',v.attributes.versionString,v.attributes.appStoreState,v.attributes.releaseType);
