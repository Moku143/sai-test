#!/usr/bin/env python3
# Writes src/v87.css: the open book's tinted page and the glass texture laid over its gradient.
# The gloss is one small SVG per theme family, drawn at the size it is shown (no stretching): light along the top rim
# and two soft slanted sweeps, fading out downward, so the page below stays plain for the words.
# Run:  python3 src/mk_glass_tex.py   (then src/build.py as usual)
import os,urllib.parse,zlib,struct,base64,random
HERE=os.path.dirname(os.path.abspath(__file__))+'/'

def svg(rim,gloss,band1,band2,fade_mid):
    return f"""<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'>
<defs>
<linearGradient id='f' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff'/><stop offset='.5' stop-color='#fff' stop-opacity='{fade_mid}'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></linearGradient>
<mask id='m'><rect width='100%' height='100%' fill='url(#f)'/></mask>
<linearGradient id='a' x1='0' y1='0' x2='1' y2='.6'><stop offset='.04' stop-color='#fff' stop-opacity='0'/><stop offset='.17' stop-color='#fff' stop-opacity='{band1}'/><stop offset='.30' stop-color='#fff' stop-opacity='0'/><stop offset='.36' stop-color='#fff' stop-opacity='0'/><stop offset='.43' stop-color='#fff' stop-opacity='{band2}'/><stop offset='.52' stop-color='#fff' stop-opacity='0'/></linearGradient>
<linearGradient id='r' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='{rim}'/><stop offset='.035' stop-color='#fff' stop-opacity='{gloss}'/><stop offset='.42' stop-color='#fff' stop-opacity='0'/></linearGradient>
</defs>
<g mask='url(#m)'>
<rect width='100%' height='100%' fill='url(#a)'/>
<rect width='100%' height='100%' fill='url(#r)'/>
</g>
</svg>"""

def uri(s):
    s=''.join(line.strip() for line in s.splitlines())
    return 'url("data:image/svg+xml,'+urllib.parse.quote(s,safe="/:=;,' ()-._")+'")'

# no grain: on the phone the speckle read as paper ("유리가 이니라 종이질감이야"). What is left is smooth — light along the
# top rim, a gloss under it, and two broad slanted sweeps without an edge.
DEEP=uri(svg(rim=.30,gloss=.075,band1=.10,band2=.05,fade_mid=.8))
PALE=uri(svg(rim=.75,gloss=.16,band1=.32,band2=.17,fade_mid=.85))
# A smooth dark gradient shows its 8-bit steps as faint contour lines on a phone's screen. The speckle used to hide
# them; in its place is a dither nobody can see as a texture: a 96 px tile shown at 32 px (one tile pixel per screen pixel
# on a 3x phone) whose pixels lift the page by 0 to 3 of 255 levels, at random. Dark themes only; a pale page has no
# visible steps.
def dither(n=96,seed=7):
    r=random.Random(seed);raw=b''.join(b'\x00'+bytes(v for _ in range(n) for v in (255,r.choice((0,1,1,2,2,3)))) for _ in range(n))
    ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    png=b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',n,n,8,4,0,0,0))+ch(b'IDAT',zlib.compress(raw,9))+ch(b'IEND',b'')
    return 'url("data:image/png;base64,'+base64.b64encode(png).decode()+'")'
DZ=dither()
VARS=['top','mid','bot','glow','glow0','m','m0','c','c0']
props=''.join("@property --bk-%s{syntax:'<color>';inherits:false;initial-value:rgba(0,0,0,0)}\n"%v for v in VARS)
css=f"""
/* ===== v129–v130 — an open book colours its page with the colours of its own cover; the gradient is glossed like glass =====
   사용자: "이거 아이디어 좋은데? 책 색상 따서 위에 저렇게 색 투명하게 유리처럼 넣는거?" → "좀만 더 연하게 유리 질감 챙겨줘" →
   "아니 색상 저렇게 해서 저 그라데이션에 질감" → (아이폰) "유리가 이니라 종이질감이야 표지 윗색상 따라가는게 자연스럽나…".
   Written by src/mk_glass_tex.py — change it there. From the top: a dither no one can see (it only keeps a dark gradient
   from showing steps), the gloss (rim light, two soft slanted sweeps; fades out downward), a soft light behind the book,
   the cover's middle colour glowing at the book's side and its foot colour below, and the cover's top colour running
   down the page in one hue to a foot as dark (or light) as the theme's ground. Each glow fades to its own colour at no
   strength (not to "transparent", which older phones fade through grey). The colours are registered, so when a barcode
   book's cover arrives a moment late the page turns to it, not jumps. */
{props}html body #modal{{--bk-tex:{DEEP};--bk-dz:{DZ}}}
html[data-theme=light] body #modal{{--bk-tex:{PALE};--bk-dz:none}}
html body #modal.rw-tint{{background:
  var(--bk-dz) 0 0/32px 32px repeat,
  var(--bk-tex) top center/100% 74% no-repeat,
  radial-gradient(92% 40% at 50% 28%,var(--bk-glow) 0%,var(--bk-glow0) 74%),
  radial-gradient(62% 30% at 88% 31%,var(--bk-m) 0%,var(--bk-m0) 72%),
  radial-gradient(70% 27% at 14% 50%,var(--bk-c) 0%,var(--bk-c0) 72%),
  linear-gradient(180deg,var(--bk-top) 0%,var(--bk-mid) 46%,var(--bk-bot) 100%)!important;--rw-ground:var(--bk-bot);
  transition:{','.join('--bk-%s .55s ease'%v for v in VARS)}}}
html body #modal.rw-tint.rw-tint-now{{transition:none}}
"""
open(HERE+'v87.css','w',encoding='utf-8').write(css)
print('v87.css',len(css),'bytes; texture',len(DEEP),len(PALE),'dither',len(DZ))
