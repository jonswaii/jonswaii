import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1]
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':228,'height':348},device_scale_factor=6.25);await g.goto('http://localhost:8766/tools/card/card.html');await g.wait_for_timeout(1200)
        await g.pdf(path=O+'/jon-swaii-card-print.pdf',prefer_css_page_size=True,print_background=True)
        for i,n in enumerate(('front','back')):await g.locator('.p').nth(i).screenshot(path=f'{O}/jon-swaii-card-{n}.png')
        await b.close()
asyncio.run(m())
