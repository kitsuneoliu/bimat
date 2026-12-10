import asyncio
from playwright.async_api import async_playwright
import sys
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html?test'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':780}, accept_downloads=True)
        pg = await ctx.new_page(); errs=[]; downloads=[]; reqfail=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('download', lambda d: downloads.append(d.suggested_filename))
        pg.on('requestfailed', lambda r: reqfail.append(r.url.split('/giang-birthday/')[-1]) if 'giang-birthday' in r.url else None)
        await pg.clock.install(); await pg.goto(URL)
        await pg.clock.run_for(1500); await pg.wait_for_timeout(3000)
        await pg.click('#openBtn'); await pg.clock.run_for(5200); await pg.wait_for_timeout(5600)
        txt=lambda: pg.evaluate("document.getElementById('introText').innerText.replace(/\\n/g,' / ')")
        hint=lambda: pg.evaluate("!document.getElementById('tapHint').classList.contains('hidden')")
        print('INTRO 1:', await txt(), '| gợi ý:', await hint())
        await pg.clock.run_for(2000); print('  sau 2s không bấm: gợi ý', await hint(), '| chữ vẫn:', await txt())
        await pg.clock.run_for(2000); print('  sau 4s không bấm: gợi ý', await hint(), '| chữ vẫn:', await txt())
        await pg.wait_for_timeout(300); await pg.screenshot(path='t_hint.png')
        for k in range(3):
            await pg.mouse.click(30,400); await pg.clock.run_for(800)
            print(f'  bấm {k+1}:', await txt(), '| gợi ý:', await hint(), '| nút bắn pháo:', await pg.evaluate("!document.getElementById('boom').classList.contains('hidden')"))
        await pg.clock.run_for(1200); print('  nút bắn pháo hiện:', await pg.evaluate("!document.getElementById('boom').classList.contains('hidden')"))
        await pg.click('#boom'); await pg.clock.run_for(500)
        print('WIPE 1 đang chạy:', await pg.evaluate("document.querySelectorAll('.hw').length"), 'trái tim')
        await pg.wait_for_timeout(300); await pg.screenshot(path='t_wipe1.png')
        await pg.clock.run_for(2500)
        print('  sau chuyển: s2 hiện =', await pg.evaluate("!s2.classList.contains('hidden')"), '| entering =', await pg.evaluate("s2.classList.contains('entering')"), '| lớp wipe còn =', await pg.evaluate("document.querySelectorAll('.wipe').length"))
        for _ in range(250):
            await pg.mouse.click(30,700); await pg.clock.run_for(520)
            if await pg.evaluate("notif.classList.contains('show')"): break
        await pg.clock.run_for(800)
        await pg.click('#notif'); await pg.clock.run_for(300)
        print('WIPE 2 (trái tim):', await pg.evaluate("!!document.querySelector('.hw')"))
        await pg.wait_for_timeout(500); await pg.screenshot(path='t_wipe2.png')
        await pg.clock.run_for(1500); await pg.clock.run_for(3000)
        print('OUTRO: idea-1 opacity', await pg.evaluate("getComputedStyle(document.querySelector('.idea-1')).opacity"), '| gợi ý:', await hint())
        await pg.wait_for_timeout(300); await pg.screenshot(path='t_outro1.png')
        clicks=0
        for _ in range(60):
            vis = await pg.evaluate("(()=>{const b=document.getElementById('giftBtn');const cs=getComputedStyle(b);return cs.visibility==='visible'&&parseFloat(cs.opacity)>0.95})()")
            if vis: break
            await pg.mouse.click(30,300); clicks+=1; await pg.clock.run_for(2200)
        print('số lần bấm để tới nút quà:', clicks, '| nút quà hiện:', vis)
        await pg.wait_for_timeout(400); await pg.screenshot(path='t_outro_end.png')
        await pg.click('#giftBtn'); await pg.clock.run_for(3000)
        print('ALBUM hiện:', await pg.evaluate("!s5.classList.contains('hidden')"), '| số thẻ:', await pg.evaluate("document.querySelectorAll('#albumGrid .card').length"))
        await pg.wait_for_timeout(1800); await pg.screenshot(path='t_album.png')
        await pg.click('#dlBtn'); await pg.clock.run_for(6000); await pg.wait_for_timeout(500)
        print('Tải về:', len(downloads), downloads[:3], '...', '| ghi chú:', await pg.evaluate("(document.getElementById('dlNote')||{}).textContent"))
        print('request lỗi:', reqfail, '| lỗi JS:', errs)
        await b.close()
asyncio.run(main())
