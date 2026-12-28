# LAB: which letters the fonts of the iPhone have, and how wide (python3 fonts.py <RuntimeRoot>)
import sys,os,glob,json
from fontTools.ttLib import TTFont,TTCollection
A={'ascii':'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?\'"’“”–—…','vi':'ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ','pl':'ąćęłńóśźż','cs':'áčďéěíňóřšťúůýž','sk':'áäčďéíĺľňóôŕšťúýž','hu':'áéíóöőúüű','ro':'ăâîșț','tr':'çğıöşüİ','hr':'čćđšž','sl':'čšž','de':'äöüßÄÖÜ','fr':'àâæçéèêëîïôœùûüÿ','es':'áéíóúñü¿¡','it':'àèéìòù','pt':'ãõáâàçéêíóôú','nl':'ëïéè','nordic':'æøåäö','ca':'àçèéíïòóúü·','ru':'абвгдежзийклмнопрстуфхцчшщъыьэюяёАБВ','uk':'єіїґ','el':'αβγδεζηθικλμνξοπρσςτυφχψωάέήίόύώ','ko':'가나다책일기','ja':'あいうアイウ漢字日記読書','zh':'书记读写们这个图书馆','zh-Hant':'書記讀寫們這個圖書館','ar':'ابتثجحخدذرزسشصضطظعغفقكلمنهوي','ur':'ٹڈڑںےگچپ','he':'אבגדהוזחטיכלמנסעפצקרשת','hi':'कखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह','th':'กขคงจฉชซญฐณดตถทธนบปผฝพฟภมยรลวศษสหอฮ'}
root=sys.argv[1];out={}
for f in sorted(glob.glob(root+'/System/Library/**/*.tt[fc]',recursive=True)+glob.glob(root+'/System/Library/**/*.otf',recursive=True)):
    try: fs=TTCollection(f).fonts if f.endswith('ttc') else [TTFont(f,lazy=True)]
    except Exception as e: print('no',f[len(root):],str(e)[:60]);continue
    for t in fs:
        try:
            n=t['name'];fam=n.getDebugName(16) or n.getDebugName(1);sub=n.getDebugName(17) or n.getDebugName(2);c=t.getBestCmap();h=t['hmtx'];u=t['head'].unitsPerEm
            r={}
            for l,a in A.items():
                have=[x for x in a if ord(x) in c]
                if have: r[l]=f"{len(have)}/{len(a)} w{round(sum(h[c[ord(x)]][0] for x in have)/len(have)/u,2)}"
            print(json.dumps([fam,sub,os.path.basename(f),r],ensure_ascii=False))
        except Exception as e: print('bad',f[len(root):],str(e)[:80])
