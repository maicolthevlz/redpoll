import asyncio, json
from playwright.async_api import async_playwright
PAGES=['vitrea.html','pulso.html','niebla.html','app.html']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for name in PAGES:
            pg = await b.new_page(viewport={'width':1280,'height':800})
            await pg.goto('http://localhost:8123/'+name); await pg.wait_for_timeout(2500)
            await pg.add_script_tag(url='http://localhost:8123/axe.min.js')
            r = await pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa'],rules:{'color-contrast':{enabled:true}}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes.slice(0,2).map(x=>x.target.join(' ')+' :: '+(x.failureSummary||'').split('\\n')[1])})))")
            print('==', name, len(r), 'violaciones')
            for v in r: print('  ', v['impact'], v['id'], v['n'], v['t'][:2])
            await pg.close()
        # carrito persistente en el HTML exportado
        pg = await b.new_page(viewport={'width':1280,'height':800})
        await pg.goto('http://localhost:8123/exported.html'); await pg.wait_for_timeout(2000)
        await pg.evaluate("document.querySelector('[aria-label=\"Añadir a la bolsa\"]').click()"); await pg.wait_for_timeout(400)
        c1 = await pg.evaluate("[...document.querySelectorAll('span')].find(s=>s.className.includes('rp-')&&/^\\d+$/.test(s.textContent)&&s.closest('button'))?.textContent")
        await pg.reload(); await pg.wait_for_timeout(1500)
        c2 = await pg.evaluate("[...document.querySelectorAll('span')].find(s=>s.className.includes('rp-')&&/^\\d+$/.test(s.textContent)&&s.closest('button'))?.textContent")
        print('carrito antes/después de recargar:', c1, c2)
        await b.close()
asyncio.run(main())
