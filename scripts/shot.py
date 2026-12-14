import sys, asyncio
from playwright.async_api import async_playwright
# uso: shot.py url out.png [ancho] [alto] [scrollY...]
async def main():
    url, out = sys.argv[1], sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
    h = int(sys.argv[4]) if len(sys.argv) > 4 else 800
    ys = [int(y) for y in sys.argv[5:]] or [0]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=w<700)
        logs = []
        pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
        await pg.goto(url, wait_until='load')
        await pg.wait_for_timeout(2500)
        for i, y in enumerate(ys):
            await pg.evaluate(f'window.scrollTo(0,{y})')
            await pg.wait_for_timeout(1400)
            await pg.screenshot(path=out.replace('.png', f'_{i}.png') if len(ys) > 1 else out)
        for l in logs[:15]: print(l)
        await b.close()
asyncio.run(main())
