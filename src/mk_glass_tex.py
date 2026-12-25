#!/usr/bin/env python3
# Writes src/v87.css: the open book's tinted page and the glass texture laid over its gradient.
# The texture is one small SVG per theme family, drawn at the size it is shown (no stretching): light along the top rim,
# two slanted reflections, and a fine grain — all fading out downward, so the page below stays plain for the words.
# Run:  python3 src/mk_glass_tex.py   (then src/build.py as usual)
import os,urllib.parse
HERE=os.path.dirname(os.path.abspath(__file__))+'/'

def svg(rim,gloss,band1,band2,white_grain,dark_grain,fade_mid):
    return f"""<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'>
<defs>
<linearGradient id='f' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff'/><stop offset='.5' stop-color='#fff' stop-opacity='{fade_mid}'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></linearGradient>
<mask id='m'><rect width='100%' height='100%' fill='url(#f)'/></mask>
<filter id='w' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='1' seed='7'/><feColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 2.2 0 0 0 -1.05'/></filter>
<filter id='k' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='1' seed='23'/><feColorMatrix type='matrix' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 0 0 0 1.15'/></filter>
<linearGradient id='a' x1='0' y1='0' x2='1' y2='.6'><stop offset='.04' stop-color='#fff' stop-opacity='0'/><stop offset='.17' stop-color='#fff' stop-opacity='{band1}'/><stop offset='.30' stop-color='#fff' stop-opacity='0'/><stop offset='.36' stop-color='#fff' stop-opacity='0'/><stop offset='.43' stop-color='#fff' stop-opacity='{band2}'/><stop offset='.52' stop-color='#fff' stop-opacity='0'/></linearGradient>
<linearGradient id='r' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='{rim}'/><stop offset='.035' stop-color='#fff' stop-opacity='{gloss}'/><stop offset='.42' stop-color='#fff' stop-opacity='0'/></linearGradient>
</defs>
<g mask='url(#m)'>
<rect width='100%' height='100%' fill='url(#a)'/>
<rect width='100%' height='100%' fill='url(#r)'/>
<rect width='100%' height='100%' filter='url(#w)' opacity='{white_grain}'/>
<rect width='100%' height='100%' filter='url(#k)' opacity='{dark_grain}'/>
</g>
</svg>"""

def uri(s):
    s=''.join(line.strip() for line in s.splitlines())
    return 'url("data:image/svg+xml,'+urllib.parse.quote(s,safe="/:=;,' ()-._")+'")'

# on a deep tint the lights do the work; on a pale tint the lights are pushed harder and the grain leans dark
DEEP=uri(svg(rim=.26,gloss=.06,band1=.075,band2=.04,white_grain=.22,dark_grain=.2,fade_mid=.8))
PALE=uri(svg(rim=.75,gloss=.15,band1=.3,band2=.16,white_grain=.22,dark_grain=.1,fade_mid=.85))

css=f"""
/* ===== v129 — an open book colours the top of its page with its own colour; the gradient carries a glass texture =====
   사용자: "이거 아이디어 좋은데? 책 색상 따서 위에 저렇게 색 투명하게 유리처럼 넣는거?" → "좀만 더 연하게 유리 질감 챙겨줘" →
   "아니 색상 저렇게 해서 저 그라데이션에 질감".
   Written by src/mk_glass_tex.py — change it there. Three layers, from the top: the texture (rim light, two slanted
   reflections, fine grain; fades out downward), a soft light behind the book, and the book's colour, which stays one
   colour all the way down: the foot of the page is the theme's ground turned to the book's hue, not another colour. */
html body #modal{{--bk-tex:{DEEP}}}
html[data-theme=light] body #modal{{--bk-tex:{PALE}}}
html body #modal.rw-tint{{background:
  var(--bk-tex) top center/100% 74% no-repeat,
  radial-gradient(92% 40% at 50% 28%,var(--bk-glow) 0%,transparent 74%),
  linear-gradient(180deg,var(--bk-top) 0%,var(--bk-mid) 46%,var(--bk-bot) 100%)!important;--rw-ground:var(--bk-bot)}}
"""
open(HERE+'v87.css','w',encoding='utf-8').write(css)
print('v87.css',len(css),'bytes; texture',len(DEEP),len(PALE))
