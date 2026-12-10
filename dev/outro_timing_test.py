import asyncio
from playwright.async_api import async_playwright
import sys
H=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html?test'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':780}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.clock.install(); await pg.goto(H)
        await pg.clock.run_for(1500); await pg.wait_for_timeout(3000)
        await pg.click('#openBtn'); await pg.clock.run_for(1300)
        for _ in range(3): await pg.mouse.click(30,400); await pg.clock.run_for(800)
        await pg.clock.run_for(1500); await pg.click('#boom'); await pg.clock.run_for(3000); await pg.wait_for_timeout(600)
        for _ in range(250):
            await pg.mouse.click(30,700); await pg.clock.run_for(520)
            if await pg.evaluate("notif.classList.contains('show')"): break
        await pg.clock.run_for(800); await pg.click('#notif'); await pg.clock.run_for(1500); await pg.wait_for_timeout(1500); await pg.clock.run_for(2000)
        hint=lambda: pg.evaluate("!tapHint.classList.contains('hidden')")
        clicks=0
        for _ in range(160):
            if clicks==5: break
            await pg.clock.run_for(500)
            if await hint():
                await pg.mouse.click(30,300); clicks+=1
        print('số lần phải bấm (đã bấm đủ):', clicks)
        # từ giờ KHÔNG bấm nữa: đo mốc xuất hiện (giây, giờ giả) tính từ lần bấm cuối
        op=lambda sel: pg.evaluate("parseFloat(getComputedStyle(document.querySelector('%s')).opacity)"%sel)
        seen={}; t=0
        for _ in range(60):
            await pg.clock.run_for(500); t+=0.5
            for name,sel in [('chữ Happy Birthday','.idea-6 span'),('thỏ','.profile-picture'),('bánh','.hat'),('lời chúc','.wish h5'),('"Được rồi, giờ nhắn lại"','.nine p'),('nút quà','#giftBtn')]:
                if name not in seen and await op(sel)>0.9: seen[name]=t
        for k,v in seen.items(): print(f'  {k:28s} hiện lúc +{v:.1f}s')
        print('  tapHint còn hiện ở cuối:', await hint(), '| lỗi JS:', errs)
        await pg.wait_for_timeout(500); await pg.screenshot(path='n_outro_auto.png'); await b.close()
asyncio.run(main())
