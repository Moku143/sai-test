// ===== v144 — the little words after a name =====
// "앞표지을(를) 넣었어요" said both endings because the name in front could be anything. It can be read off the name: does its last
// letter end in a consonant? Done where the words are shown, for every message at once. A name in Latin letters keeps both.
(()=>{
const DIGIT=[21,8,0,16,0,0,1,8,8,0];                                       // 영 일 이 삼 사 오 육 칠 팔 구: how each ends when read out
const josa=t=>typeof t!=='string'?t:t.replace(/(.)(['"’”」』]?)(을\(를\)|은\(는\)|이\(가\)|와\(과\)|\(으\)로)/g,(all,ch,q,j)=>{const c=ch.charCodeAt(0),f=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:/\d/.test(ch)?DIGIT[+ch]:null;if(f===null)return all;
  return ch+q+({'을(를)':f?'을':'를','은(는)':f?'은':'는','이(가)':f?'이':'가','와(과)':f?'과':'와','(으)로':f&&f!==8?'으로':'로'})[j]});
window.RWJOSA=josa;
if(typeof showToast==='function'){const _s=showToast;showToast=function(t,...a){return _s.call(this,josa(t),...a)}}
if(typeof askDialog==='function'){const _d=askDialog;askDialog=function(t,...a){return _d.call(this,josa(t),...a)}}
})();
