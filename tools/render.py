import sys, os, subprocess, shutil
from playwright.sync_api import sync_playwright
name, palette = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv)>3 else 'video'   # 'video' or 'stills:t1,t2,...'
fps=30
html=os.path.abspath(f'build/{name}-{palette}.html')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-gpu-vsync'])
    pg=b.new_page(viewport={'width':1080,'height':1920})
    pg.goto('file://'+html); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
    if mode.startswith('stills:'):
        ts=[float(x) for x in mode[7:].split(',')]
        os.makedirs('stills',exist_ok=True)
        for t in ts:
            pg.evaluate(f'window.render({t})'); pg.wait_for_timeout(30)
            pg.screenshot(path=f'stills/{name}-{palette}-{t:05.2f}.png')
        print('stills', len(ts))
    else:
        dur=pg.evaluate('window.DURATION')
        d=f'frames/{name}-{palette}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
        n=int(dur*fps)
        for i in range(n):
            pg.evaluate(f'window.render({i/fps})')
            pg.screenshot(path=f'{d}/f{i:05d}.jpg', type='jpeg', quality=94)
        b.close()
        out=f'out/{name}-{palette}.mp4'; os.makedirs('out',exist_ok=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i',f'{d}/f%05d.jpg','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
        print('video', out, n)
