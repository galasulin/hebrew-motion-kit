"""Builds one self-contained HTML stage for a video script.
usage: python tools/build.py <name> [palette]
reads  fonts.css, kit/gal-video-kit.js, videos/<name>.js and, if present, every PNG in assets/ (window.ASSETS[<file stem>])
       and assets/photo.png (window.GAL_PHOTO, used by the signature card)
writes build/<name>-<palette>.html  ->  then: python tools/render.py <name> <palette>"""
import base64, os, sys
name, palette = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'paper')
W, H = (1080, 1920)
fonts = open('fonts.css', encoding='utf-8').read()
# inline every url(fonts/...) as base64, so the built HTML works from any folder and offline
import re as _re
fonts = _re.sub(r"url\((fonts/[^)]+\.woff2)\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode(open(m.group(1), 'rb').read()).decode() + ")", fonts)
kit = open('kit/gal-video-kit.js', encoding='utf-8').read()
vid = open(f'videos/{name}.js', encoding='utf-8').read()
uri = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
assets = {f[:-4]: uri(os.path.join('assets', f)) for f in sorted(os.listdir('assets'))} if os.path.isdir('assets') else {}
photo = assets.pop('photo', '')
js_assets = '{' + ','.join(f"{k.replace('-', '_')}:'{v}'" for k, v in assets.items()) + '}'
html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{fonts}
html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden;background:#000}}
#stage{{position:absolute;left:0;top:0;width:{W}px;height:{H}px;overflow:hidden;font-family:H;-webkit-font-smoothing:antialiased}}
</style></head><body><div id="stage"></div>
<script>window.ASSETS={js_assets};window.PALETTE="{palette}";window.GAL_PHOTO="{photo}";</script>
<script>{kit}</script><script>{vid}</script>
<script>window.render(0)</script></body></html>'''
os.makedirs('build', exist_ok=True)
open(f'build/{name}-{palette}.html', 'w', encoding='utf-8').write(html)
print('ok', len(html))
