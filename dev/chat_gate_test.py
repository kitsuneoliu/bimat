"""Chat (Nghĩa/Giang/Wemmbu/Egg Chan): click < 0,5s bị bỏ qua; 1 click = đúng 1 tin; mỗi tin khóa 0,5s. Chạy: python3 dev/chat_gate_test.py"""
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html?test'
ROWS="document.querySelectorAll('#msgs .row').length"
BUB="document.querySelectorAll('#msgs .row .b:not(:has(.dots)), #msgs .row > img').length"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':780}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.clock.install(); await pg.goto(URL)
        await pg.clock.run_for(1500); await pg.wait_for_timeout(3000)
        await pg.click('#openBtn'); await pg.clock.run_for(1300)
        for _ in range(3): await pg.mouse.click(30,390); await pg.clock.run_for(800)
        await pg.clock.run_for(1200); await pg.click('#boom'); await pg.clock.run_for(500); await pg.clock.run_for(2500)
        res=[]
        def chk(name,ok): res.append(ok); print('PASS' if ok else 'FAIL', name)
        DOTS="(()=>{const r=[...document.querySelectorAll('#msgs .row')].pop();return !!(r&&r.querySelector('.dots'))})()"
        # chờ tới lúc có 1 tin đang gõ (dấu ...), ngay sau khi tin vừa được tạo
        base=await pg.evaluate(ROWS)
        for _ in range(200):                                     # đợi 1 hàng MỚI vừa được tạo
            if await pg.evaluate(ROWS)>base and await pg.evaluate(DOTS): break
            await pg.clock.run_for(20)
        for _ in range(8): await pg.mouse.click(195,300); await pg.clock.run_for(40)      # ~0,3s sau khi tin tạo
        chk('spam trong 0,5s đầu: tin vẫn đang gõ, không bị skip', await pg.evaluate(DOTS))
        await pg.clock.run_for(300)                                                       # đã >0,5s
        await pg.mouse.click(195,300); await pg.clock.run_for(10); rows0=await pg.evaluate(ROWS)
        chk('click hợp lệ: tin hiện ra ngay', not await pg.evaluate(DOTS))
        for _ in range(12): await pg.mouse.click(195,300); await pg.clock.run_for(30)     # spam ngay sau khi skip (~0,36s)
        rows1=await pg.evaluate(ROWS)
        chk(f'spam ngay sau đó bị khóa, không sang tin mới (hàng {rows0}->{rows1})', rows1==rows0)
        await pg.clock.run_for(300)                                                       # qua mốc 0,5s sau lần skip
        await pg.mouse.click(195,300); await pg.clock.run_for(10)
        rows2=await pg.evaluate(ROWS)
        chk(f'sau 0,5s click tiếp được và chỉ sang đúng 1 tin (hàng {rows1}->{rows2})', rows2==rows1+1 and not await pg.evaluate(DOTS))
        chk('không lỗi JS', not errs); print(errs)
        await b.close()
    print('TỔNG:', 'PASS' if all(res) else 'FAIL')
asyncio.run(main())
