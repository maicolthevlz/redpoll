import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script("window.__RP_THREE__='http://localhost:8123/three/'")
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8123/app.html'); await pg.wait_for_timeout(700)
        await pg.screenshot(path='tmp/m_home.png')
        await pg.tap('text=Pulso >> nth=0'); await pg.wait_for_timeout(3500)
        await pg.screenshot(path='tmp/m_editor.png')
        fr = pg.frame_locator('.artboard iframe')
        await fr.locator('h1').first.tap(); await pg.wait_for_timeout(700)
        await pg.screenshot(path='tmp/m_selected.png')
        await pg.tap('.quick button[aria-label="Editar estilo"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path='tmp/m_style.png')
        await pg.tap('.sheet-h .itabs button:has-text("Movimiento")'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='tmp/m_motion.png')
        await pg.tap('.dock button:has-text("Añadir")'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='tmp/m_insert.png')
        await pg.tap('.lib-i:has-text("Botón")'); await pg.wait_for_timeout(900)
        print('selected after insert:', await pg.locator('.quick .qn').inner_text())
        await pg.screenshot(path='tmp/m_after.png')
        print('ERR', errs[:5])
        await b.close()
asyncio.run(main())
