import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8731/index.html?test'
ok = True
def check(name, cond):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name)
    if not cond: ok = False

async def main():
    global ok
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':780})
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.clock.install(); await pg.goto(URL)
        await pg.clock.run_for(1500); await pg.wait_for_timeout(300)
        await pg.click('#openBtn')
        await pg.clock.run_for(1150); await pg.wait_for_timeout(50)  # ~50ms sau show(seg0)
        txt=lambda: pg.evaluate("document.getElementById('introText').innerText.replace(/\\n/g,' / ')")
        s0 = await txt()
        check('seg0 hien dung noi dung', 'Hi Giang' in s0)

        # moc thoi gian (tu luc doan hien): chu bay vao xong +750ms, nhan click tu +1250ms (giong phan chu ket thuc)
        # 1) click khi chu con dang bay vao / trong 0.5s dau bi bo qua
        await pg.mouse.click(30,400); await pg.clock.run_for(600); await pg.wait_for_timeout(30)      # ~+650
        await pg.mouse.click(30,400); await pg.clock.run_for(200); await pg.wait_for_timeout(30)      # ~+850 (da xong nhung con khoa 0.5s)
        await pg.mouse.click(30,400); await pg.clock.run_for(100); await pg.wait_for_timeout(30)      # ~+950
        s1 = await txt()
        check('click som (luc chu dang vao / trong 0.5s khoa) bi bo qua -> doan khong doi', s1 == s0)

        # 2) qua 0.5s khoa, click hop le chuyen dung 1 doan
        await pg.clock.run_for(400)                                                                    # ~+1350
        await pg.mouse.click(30,400); await pg.clock.run_for(600); await pg.wait_for_timeout(30)
        s2 = await txt()
        check('click hop le chuyen sang doan ke', s2 != s1 and 'Hôm nay là ngày gì' in s2)

        # 3) spam ngay sau do -> khong nhay them doan
        for _ in range(6):
            await pg.mouse.click(30,400); await pg.clock.run_for(5)
        s3 = await txt()
        check('spam click ngay lap tuc KHONG nhay qua 2 doan', s3 == s2)

        # 4) khong click: tu dong chuyen sau 5s ke tu luc chu hien xong
        await pg.clock.run_for(6400); await pg.wait_for_timeout(30)
        s4 = await txt()
        check('khong click 5s -> tu dong chuyen doan', s4 != s3 and '18' in s4)

        # 5) click hop le -> toi doan cuoi, nut ban phao hien
        await pg.clock.run_for(1200)
        await pg.mouse.click(30,400); await pg.clock.run_for(1700); await pg.wait_for_timeout(30)
        s5 = await txt()
        boom_visible = await pg.evaluate("!document.getElementById('boom').classList.contains('hidden')")
        check('doan cuoi hien + nut ban phao xuat hien', 'Có mấy người' in s5 and boom_visible)

        # 6) khong boi den duoc chu
        sel = await pg.evaluate("(()=>{const r=document.createRange();r.selectNodeContents(document.getElementById('introText'));const s=getSelection();s.removeAllRanges();s.addRange(r);return [getSelection().toString().length,getComputedStyle(document.getElementById('introText')).userSelect]})()")
        await pg.mouse.dblclick(200,380); await pg.mouse.move(40,380); await pg.mouse.down(); await pg.mouse.move(350,380); await pg.mouse.up()
        sel2 = await pg.evaluate("getSelection().toString().length")
        check(f'khong boi den duoc chu (user-select={sel[1]}, boi bang chuot={sel2})', sel[1]=='none' and sel2==0)

        print('loi JS:', errs)
        check('khong co loi JS', len(errs) == 0)
        await b.close()
        sys.exit(0 if ok else 1)
asyncio.run(main())
