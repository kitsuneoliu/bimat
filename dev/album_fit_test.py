"""Kiểm tra album 12 vị trí vừa 1 màn hình (không cuộn) ở nhiều kích thước. Chạy: python3 dev/album_fit_test.py [url]"""
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html?test'
import os
SIZES = [tuple(map(int,x.split('x'))) for x in os.environ['SIZES'].split(',')] if os.environ.get('SIZES') else [(390,780),(360,640),(375,667),(412,915),(320,568),(768,1024),(1280,900),(1366,650),(844,390),(1920,1080)]
JS = """() => {
  const al=document.getElementById('s5'), vw=innerWidth, vh=innerHeight;
  const sp=[...document.querySelectorAll('#albumSpecial .special-card')], gr=[...document.querySelectorAll('#albumGrid .card')];
  const inView=e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8&&r.left>=-1&&r.top>=-1&&r.right<=vw+1&&r.bottom<=vh+1};
  const foot=document.querySelector('.album-foot').getBoundingClientRect();
  const imgs=gr.map(c=>c.querySelector('img').getBoundingClientRect());
  const cs=getComputedStyle(al);
  return {sp:sp.length, gr:gr.length, spOk:sp.every(inView), grOk:gr.every(inView),
    footOk: foot.bottom<=vh+1 && foot.top>=0, noInnerScroll: al.scrollHeight<=al.clientHeight+1 && al.scrollWidth<=al.clientWidth+1,
    overflow: cs.overflowY, pageNoScroll: document.documentElement.scrollHeight<=vh+1,
    minImg: Math.round(Math.min(...imgs.map(r=>Math.min(r.width,r.height)))),
    spImg: Math.round(sp[0].getBoundingClientRect().height), cardH: Math.round(gr[0].getBoundingClientRect().height),
    spBigger: sp[0].getBoundingClientRect().height > gr[0].getBoundingClientRect().height};
}"""
async def main():
    bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w,h in SIZES:
            ctx=await b.new_context(viewport={'width':w,'height':h}); pg=await ctx.new_page(); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.clock.install(); await pg.goto(URL)
            await pg.clock.run_for(1500); await pg.wait_for_timeout(3000)
            await pg.click('#openBtn'); await pg.clock.run_for(1300)
            for _ in range(3):
                await pg.mouse.click(30,h//2); await pg.clock.run_for(800)
            await pg.clock.run_for(1200)
            await pg.click('#boom'); await pg.clock.run_for(500); await pg.clock.run_for(2500)
            for _ in range(300):
                await pg.mouse.click(30,h-80); await pg.clock.run_for(520)
                if await pg.evaluate("notif.classList.contains('show')"): break
            await pg.clock.run_for(800); await pg.click('#notif'); await pg.clock.run_for(300)
            await pg.wait_for_timeout(500); await pg.clock.run_for(1500); await pg.clock.run_for(3000)
            for _ in range(60):
                vis = await pg.evaluate("(()=>{const b=document.getElementById('giftBtn');const cs=getComputedStyle(b);return cs.visibility==='visible'&&parseFloat(cs.opacity)>0.95})()")
                if vis: break
                await pg.mouse.click(30,min(300,h//2)); await pg.clock.run_for(2200)
            try:
                await pg.click('#giftBtn', timeout=15000)
            except Exception as e:
                await pg.screenshot(path=f'/home/claude/dbg_fail_{w}x{h}.png'); print('KẸT ở giftBtn', w,h, await pg.evaluate("[...document.querySelectorAll('section')].filter(x=>!x.classList.contains('hidden')).map(x=>x.id)")); raise
            await pg.clock.run_for(3000); await pg.wait_for_timeout(2500)
            r = await pg.evaluate(JS)
            ok = r['sp']==2 and r['gr']==10 and r['spOk'] and r['grOk'] and r['footOk'] and r['noInnerScroll'] and r['pageNoScroll'] and r['overflow']=='hidden' and r['spBigger'] and not errs
            await pg.evaluate("window.__anim=0; new MutationObserver(()=>{}).observe(document.body,{childList:true}); document.getElementById('albumGrid').children[2].addEventListener('click',()=>{requestAnimationFrame(()=>{window.__anim=document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.id==='lbImg').length})},{once:true})")
            await pg.click('#albumGrid .card:nth-child(3)'); await pg.wait_for_timeout(300)
            an = await pg.evaluate("window.__anim"); print('  animation phóng to trên #lbImg:', an); ok = ok and an>0
            lb = await pg.evaluate("({open:!document.getElementById('lb').classList.contains('hidden'),dl:document.getElementById('lbDl').getAttribute('href')||'',cap:document.getElementById('lbCap').textContent})")
            ok = ok and lb['open'] and lb['dl'].endswith('.png')
            print('  lightbox:', lb)
            await pg.wait_for_timeout(700)
            await pg.click('#lbCap'); await pg.wait_for_timeout(700)          # bấm vùng không phải ảnh/nút tải -> thu nhỏ
            ok = ok and await pg.evaluate("document.getElementById('lb').classList.contains('hidden')")
            vis = await pg.evaluate("getComputedStyle(document.querySelector('#albumGrid .card:nth-child(3) img')).visibility")
            ok = ok and vis=='visible'
            await pg.click('#albumSpecial .special-card:nth-child(1)'); await pg.wait_for_timeout(700)
            ph = await pg.evaluate("({open:!document.getElementById('lb').classList.contains('hidden'),ph:!document.getElementById('lbPh').classList.contains('hidden'),dl:document.getElementById('lbDl').classList.contains('hidden')})")
            print('  placeholder lightbox:', ph); ok = ok and ph['open'] and ph['ph'] and ph['dl']
            await pg.click('#lbClose'); await pg.wait_for_timeout(700)
            ok = ok and await pg.evaluate("document.getElementById('lb').classList.contains('hidden')")
            bad += (not ok)
            print(f'{w}x{h}', 'PASS' if ok else 'FAIL', r, errs)
            await pg.screenshot(path=f'/home/claude/shot_album_{w}x{h}.png')
            await ctx.close()
        await b.close()
    print('TỔNG:', 'TẤT CẢ PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
