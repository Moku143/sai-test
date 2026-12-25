#!/usr/bin/env python3
# Writes src/v87.css: the open book's tinted page.
# (The name is from v129, when a "glass texture" picture was laid over the gradient. It is gone, piece by piece, each
#  after the reader saw it on the phone: the speckle read as paper (v130), the light along the top rim made the page
#  begin white under the status bar, and without the rim the slanted sweeps were only smudges (v131). What the reader
#  asked for in the end is the colour itself, from the top of the screen down.)
# Run:  python3 src/mk_glass_tex.py   (then src/build.py as usual)
import os,zlib,struct,base64,random
HERE=os.path.dirname(os.path.abspath(__file__))+'/'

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
TR=','.join('--bk-%s .55s ease'%v for v in VARS)
props=''.join("@property --bk-%s{syntax:'<color>';inherits:false;initial-value:rgba(0,0,0,0)}\n"%v for v in VARS)
css=f"""
/* ===== v129–v132 — an open book colours its page with the colours of its own cover, from the very top of the screen =====
   사용자: "이거 아이디어 좋은데? 책 색상 따서 위에 저렇게 색 투명하게 유리처럼 넣는거?" → "좀만 더 연하게 유리 질감 챙겨줘" →
   "아니 색상 저렇게 해서 저 그라데이션에 질감" → (아이폰) "유리가 이니라 종이질감이야 표지 윗색상 따라가는게 자연스럽나…" →
   (아이폰) "맨 윗부분이 왜 흰색으로 시작을 하지? 그 부분까지 쭉 채워줘 다이나믹 아일랜드 쓰는폰은 좀 걸리적거릴듯
   시작부터 색상으류 그라데이샨 채워서ㅜ내려줘".
   Written by src/mk_glass_tex.py — change it there. From the top: a dither no one can see (it only keeps a dark gradient
   from showing steps), a soft light behind the book, the cover's middle colour glowing at the book's side and its foot
   colour below, and the cover's top colour running down the page in one hue to a foot as dark (or light) as the theme's
   ground. Nothing white is laid over it, and none of the glows reaches the strip under the status bar: there the page
   is the gradient alone, the same from edge to edge. Each glow fades to its own colour at no strength (not to
   "transparent", which older phones fade through grey). The colours are registered, so when a barcode book's cover
   arrives a moment late the page turns to it, not jumps. */
{props}html body #modal,html body #diaryView{{--bk-dz:{DZ}}}
html[data-theme=light] body #modal,html[data-theme=light] body #diaryView{{--bk-dz:none}}
html body #modal.rw-tint{{background:
  var(--bk-dz) 0 0/32px 32px repeat,
  radial-gradient(92% 34% at 50% 31%,var(--bk-glow) 0%,var(--bk-glow0) 74%),
  radial-gradient(62% 30% at 88% 31%,var(--bk-m) 0%,var(--bk-m0) 72%),
  radial-gradient(70% 27% at 14% 50%,var(--bk-c) 0%,var(--bk-c0) 72%),
  linear-gradient(180deg,var(--bk-top) 0%,var(--bk-mid) 46%,var(--bk-bot) 100%)!important;--rw-ground:var(--bk-bot);
  transition:{TR}}}
/* v132: the reading view a tapped book opens into is the same room — the same gradient, with the soft lights moved down
   to where its book lies (the middle of the screen). The id is doubled to outrank the themes' own rule for this layer. */
html body #diaryView#diaryView.rw-tint{{background:
  var(--bk-dz) 0 0/32px 32px repeat,
  radial-gradient(92% 34% at 50% 51%,var(--bk-glow) 0%,var(--bk-glow0) 74%),
  radial-gradient(62% 30% at 88% 50%,var(--bk-m) 0%,var(--bk-m0) 72%),
  radial-gradient(70% 27% at 14% 69%,var(--bk-c) 0%,var(--bk-c0) 72%),
  linear-gradient(180deg,var(--bk-top) 0%,var(--bk-mid) 46%,var(--bk-bot) 100%)!important;--rw-ground:var(--bk-bot);
  transition:{TR}}}
html body #modal.rw-tint.rw-tint-now,html body #diaryView#diaryView.rw-tint.rw-tint-now{{transition:none}}
"""
open(HERE+'v87.css','w',encoding='utf-8').write(css)
print('v87.css',len(css),'bytes; dither',len(DZ))
