// ===== v111 — a book's picture stays inside the app =====
// The only thing this app ever hands to another app is a diary file. Everything else is closed here:
// the long-press menu and dragging on pictures (see v80.css), the old test record that kept a second copy of every
// spine photo, and any attempt to send something that is not a diary.
(()=>{
const pic=t=>t&&t.closest&&t.closest('img,canvas,svg,video,picture');
for(const ev of ['contextmenu','dragstart'])document.addEventListener(ev,e=>{if(pic(e.target))e.preventDefault()},true);
// a copy or cut never carries a picture: only words leave, and only from a place where words are typed or read
for(const ev of ['copy','cut'])document.addEventListener(ev,e=>{const s=getSelection();if(!s||s.isCollapsed)return;
  let has=false;try{for(let i=0;i<s.rangeCount;i++)if(s.getRangeAt(i).cloneContents().querySelector('img,canvas,svg,video,picture'))has=true}catch(err){}
  if(has){e.preventDefault();try{e.clipboardData.setData('text/plain',String(s))}catch(err){}}},true);
// the test record of earlier builds: photos of spines kept in a database of their own. It is emptied and never filled again.
try{localStorage.removeItem('sai-testlog');const r=indexedDB.deleteDatabase('sai-test');r.onerror=r.onblocked=()=>{}}catch(e){}
// only a diary travels. A book, or the reading notes kept in a book, has no way out even if something calls for it.
const diaryOnly=b=>!!b&&typeof isDiary==='function'&&isDiary(b)&&!(b.diary&&b.diary.journal);
if(typeof sendDiary==='function'){const s0=sendDiary;sendDiary=function(b,w){if(!diaryOnly(b)){showToast('책은 보낼 수 없어요. 일기장만 보낼 수 있어요',2000);return Promise.resolve(false)}return s0.apply(this,arguments)}}
if(typeof openSendSheet==='function'){const o0=openSendSheet;openSendSheet=function(b){if(!diaryOnly(b)){showToast('책은 보낼 수 없어요. 일기장만 보낼 수 있어요',2000);return}return o0.apply(this,arguments)}}
window.RWKEEP={diaryOnly};
})();
