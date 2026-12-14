import asyncio, sys, json
from playwright.async_api import async_playwright
BASE='http://localhost:8123/app.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width':1440,'height':900}, accept_downloads=True)
        await ctx.add_init_script("window.__RP_THREE__='http://localhost:8123/three/'")
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERROR '+str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'TUNNEL' not in m.text and '404' not in m.text else None)
        await pg.goto(BASE); await pg.wait_for_timeout(800)
        await pg.screenshot(path='tmp/e_home.png')
        await pg.click('text=Vitrea >> nth=0'); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='tmp/e_editor.png')
        fr = pg.frame_locator('.artboard iframe')
        # seleccionar el titular en el lienzo
        await fr.locator('h1').first.click(); await pg.wait_for_timeout(500)
        print('selected:', await pg.locator('.insp-head b').first.inner_text())
        # cambiar tamaño de fuente
        await pg.locator('.num:has(.num-l:text("Tamaño")) input').first.fill('120'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(600)
        fs = await fr.locator('h1').first.evaluate('e=>getComputedStyle(e).fontSize'); print('font-size h1:', fs)
        # móvil
        await pg.click('.devs button[title^="Móvil"]'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='tmp/e_mobile_bp.png')
        await pg.click('.devs button[title^="Escritorio"]'); await pg.wait_for_timeout(800)
        # movimiento
        await pg.click('.itabs button:has-text("Movimiento")'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='tmp/e_motion.png')
        # interacción en el botón CTA
        await fr.locator('text=Ver las piezas').first.click(); await pg.wait_for_timeout(400)
        await pg.click('.itabs button:has-text("Interacción")'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='tmp/e_interact.png')
        # capas + añadir composición
        await pg.click('.rail button:has-text("Añadir")'); await pg.wait_for_timeout(300)
        await pg.click('.tabs button:has-text("Composiciones")'); await pg.click('text=Acordeón'); await pg.wait_for_timeout(1200)
        print('after insert, selected:', await pg.locator('.insp-head b').first.inner_text())
        await pg.click('.rail button:has-text("Capas")'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='tmp/e_layers.png')
        # deshacer
        await pg.click('button[aria-label="Deshacer"]'); await pg.wait_for_timeout(600)
        # timeline
        await pg.keyboard.press('Escape'); await pg.click('button[aria-label="Línea de tiempo (T)"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path='tmp/e_timeline.png')
        # probar: abrir bolsa
        await pg.click('button.test'); await pg.wait_for_timeout(2500)
        await fr.locator('button:has-text("Bolsa")').first.click(); await pg.wait_for_timeout(1000)
        await pg.screenshot(path='tmp/e_test_cart.png')
        await pg.click('button.test'); await pg.wait_for_timeout(800)
        # export
        await pg.click('button:has-text("Exportar")'); await pg.wait_for_timeout(300)
        async with pg.expect_download() as d:
            await pg.click('text=Sitio web (HTML)')
        dl = await d.value; await dl.save_as('tmp/exported.html'); print('exported ok')
        await pg.keyboard.press('Escape')
        # persistencia: recargar
        await pg.reload(); await pg.wait_for_timeout(2500)
        print('after reload title:', await pg.locator('.ttl b').inner_text())
        print('ERRORS:', errs[:10])
        await b.close()
asyncio.run(main())
