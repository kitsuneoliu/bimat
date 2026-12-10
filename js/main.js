(function(){
  // Mốc mở quà: 0h00 ngày 13/12/2026 giờ Việt Nam (UTC+7)
  var TARGET = new Date('2026-12-13T00:00:00+07:00').getTime();
  var testMode = /[?&]test(\b|=|&|$)/.test(location.search);
  var $ = function(id){return document.getElementById(id)};
  var btn = $('openBtn'), note = $('lockNote'), music = null;
  var LITE = !!(window.matchMedia && matchMedia('(max-width: 600px), (pointer: coarse)').matches);   // điện thoại: bớt hiệu ứng nặng
  // nhạc: bắt đầu tải sẵn từ lúc mở khóa để bấm mở quà là phát ngay
  function warmMusic(){
    if(music) return;
    try{ music = new Audio('audio/HPBD.mp3'); music.loop = true; music.volume = .8; music.preload = 'auto'; }catch(e){}
  }

  function pad(n){return String(n).padStart(2,'0')}
  // ---- Tim pixel (SVG tự dựng, không cần file ảnh)
  var HEART = ['..XXX...XXX..','.XXXXX.XXXXX.','XXXXXXXXXXXXX','XXXXXXXXXXXXX','XXXXXXXXXXXXX','.XXXXXXXXXXX.','..XXXXXXXXX..','...XXXXXXX...','....XXXXX....','.....XXX.....','......X......'];
  function heartSVG(fill, outline, shine){
    var o = '', f = '';
    HEART.forEach(function(row, y){
      var m, re = /X+/g;
      while((m = re.exec(row))){
        var x = m.index, w = m[0].length;
        o += '<rect x="'+(x-1)+'" y="'+y+'" width="'+(w+2)+'" height="1"/><rect x="'+x+'" y="'+(y-1)+'" width="'+w+'" height="1"/><rect x="'+x+'" y="'+(y+1)+'" width="'+w+'" height="1"/>';
        f += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="1"/>';
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 15 13" shape-rendering="crispEdges"><g fill="'+outline+'">'+o+'</g><g fill="'+fill+'">'+f+'</g>'
      + (shine ? '<g fill="#fff" opacity=".85"><rect x="2" y="1" width="2" height="1"/><rect x="1" y="2" width="1" height="1"/></g>' : '') + '</svg>';
  }
  $('heartBig').innerHTML = heartSVG('#ff5fa8', '#2b2140', true);
  var HURI = ['#ff5fa8','#ff8fc7','#ffffff','#ff3d8b','#ffd1e8'].map(function(c){
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(heartSVG(c, '#2b2140', false));
  });
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heartLayer = $('hearts'), HEART_MAX = LITE ? 20 : 40, heartTimer = null, heartN = 0;
  function spawnHeart(kind){
    if(document.hidden || heartLayer.childElementCount > HEART_MAX) return;
    var d = document.createElement('i'), sz = 14 + Math.floor(Math.random()*4)*6;
    d.className = 'fh ' + kind;
    d.style.left = (Math.random()*96) + 'vw';
    d.style.width = sz + 'px'; d.style.height = Math.round(sz*13/15) + 'px';
    d.style.backgroundImage = 'url("' + HURI[Math.floor(Math.random()*HURI.length)] + '")';
    d.style.animationDuration = (kind === 'up' ? 6 + Math.random()*5 : 4 + Math.random()*4) + 's';
    d.addEventListener('animationend', function(){ d.remove(); });
    heartLayer.appendChild(d);
  }
  function startHearts(){
    if(reduceMotion || heartTimer) return;
    for(var i = 0; i < 6; i++){ (function(i){ setTimeout(function(){ spawnHeart(i % 2 ? 'up' : 'down'); }, i*180); })(i); }
    // một bộ đếm giờ duy nhất: 2/5 tim bay lên, 3/5 mưa tim rơi
    heartTimer = setInterval(function(){ spawnHeart(heartN++ % 5 < 2 ? 'up' : 'down'); }, LITE ? 520 : 380);
  }

  // ---- Hết giờ: đồng hồ đứng yên ở 00, màn hiện tại mờ đi, nền hồng + màn mới hiện rõ
  var revealed = false;
  function reveal(hold){
    if(revealed) return; revealed = true; warmMusic();
    var s1 = $('s1'), isTest = testMode && Date.now() < TARGET;
    function swap(){
      s1.classList.remove('locked');
      btn.disabled = false; btn.textContent = 'BẤM ĐỂ MỞ QUÀ';
      note.textContent = isTest ? 'Chế độ test: đã mở khóa' : 'Hết giờ rồi nè. Thương em lắm, nhưng sổ nợ vẫn còn đó nha :>';
      note.style.background = isTest ? '#ffe9a8' : '';
    }
    setTimeout(function(){
      document.body.classList.add('love'); startHearts();
      s1.classList.add('fading');
      setTimeout(function(){ swap(); setTimeout(function(){ s1.classList.remove('fading'); }, 60); }, 900);
    }, hold);
  }
  function tick(first){
    var left = TARGET - Date.now();
    if(left <= 0){
      ['d','h','m','s'].forEach(function(k){ $(k).textContent = '00'; });
      $('cdTitle').textContent = 'Sinh nhật Giang tới rồi!';
      reveal(first ? 1200 : 1800);   // vào link sau 0h cũng bắt đầu ở nền Minecraft rồi từ từ đổi sang nền hồng
      return false;                      // dừng đồng hồ: đứng yên ở 00:00:00:00
    }
    var s = Math.floor(left/1000);
    $('d').textContent = pad(Math.floor(s/86400));
    $('h').textContent = pad(Math.floor(s%86400/3600));
    $('m').textContent = pad(Math.floor(s%3600/60));
    $('s').textContent = pad(s%60);
    return true;
  }
  if(testMode && Date.now() < TARGET) reveal(1200);
  if(tick(true)){ var t = setInterval(function(){ if(!tick(false)) clearInterval(t); }, 1000); }

  // Pháo giấy pixel + vòng tròn màu nở ra, cùng vẽ trên một canvas
  var cv = $('fx'), cx = cv.getContext('2d'), parts = [], discs = [], running = false;
  var COLORS = ['#ff8fc7','#ffd93d','#7de3c0','#b38cff','#8fd3ff','#ffffff'];
  var DISC_POS = [[5,7],[35,23],[23,33],[57,43],[7,68],[77,42],[83,68],[37,86],[87,94]];
  var DISC_COL = ['#ff8fc7','#7de3c0','#b38cff','#ffd93d','#8fd3ff','#ff8fc7','#7de3c0','#b38cff','#ffd93d'];
  function size(){ cv.width = innerWidth; cv.height = innerHeight; }
  size(); addEventListener('resize', size);
  function kick(){ if(!running){ running = true; requestAnimationFrame(loop); } }
  function burst(n){
    n = Math.round(n * (LITE ? .55 : 1));
    for(var i = 0; i < n; i++){
      parts.push({x:Math.random()*cv.width, y:-10-Math.random()*cv.height*.3,
        vx:(Math.random()-.5)*3, vy:2+Math.random()*4, s:6+Math.floor(Math.random()*3)*4,
        c:COLORS[Math.floor(Math.random()*COLORS.length)]});
    }
    kick();
  }
  function discBurst(){
    var now = performance.now();
    DISC_POS.forEach(function(p, i){ discs.push({x:p[0]/100*cv.width, y:p[1]/100*cv.height, c:DISC_COL[i], t0:now + i*300}); });
    kick();
  }
  function loop(now){
    cx.clearRect(0, 0, cv.width, cv.height);
    var maxR = Math.hypot(cv.width, cv.height);
    discs = discs.filter(function(d){
      var e = now - d.t0, cyc = 2900, k = Math.floor(e / cyc);
      if(k > 2) return false;                       // mỗi vòng nở 3 lần
      if(e < 0) return true;
      var ph = e - k*cyc; if(ph > 1500) return true; // nghỉ giữa các lần
      var pr = ph / 1500, r = (1 - Math.pow(1 - pr, 3)) * maxR;
      cx.globalAlpha = .5 * (1 - pr); cx.fillStyle = d.c;
      cx.beginPath(); cx.arc(d.x, d.y, r, 0, 6.2832); cx.fill();
      return true;
    });
    cx.globalAlpha = 1;
    parts = parts.filter(function(p){ return p.y < cv.height + 20; });
    parts.forEach(function(p){
      p.x += p.vx; p.y += p.vy; p.vx += (Math.random()-.5)*.2;
      cx.fillStyle = p.c; cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    });
    if(parts.length || discs.length) requestAnimationFrame(loop); else running = false;
  }


  // Nội dung chat: me = Nghĩa, wem = Wemmbu, egg = Egg Chan
  // TODO: thay câu của Wemmbu / Egg Chan bằng câu thật nếu nhớ
  var RAW = [
    {w:'me', t:'Ê hai đứa, hôm nay sinh nhật bé nợ tranh anh nè @All'},
    {w:'wem', t:'Ai? Cái bạn bận thi mà vẫn rảnh vẽ cho thiên hạ hả?'},
    {w:'egg', t:'À nhớ rồi, họa sĩ của mọi người trừ anh Nghĩa'},
    {w:'giang', s:'g_what.webp'},
    {w:'me', t:'Đúng người đó. Hôm nay 17 tuổi rồi nha'},
    {w:'wem', t:'Chúc mừng sinh nhật Giang! Mong năm nay nợ ít hơn năm ngoái'},
    {w:'giang', s:'g_happy.webp'},
    {w:'wem', t:'17 mà nợ tranh vẫn chưa trả. Nợ cũng lớn theo tuổi luôn rồi'},
    {w:'giang', s:'g_angry.webp'},
    {w:'egg', t:'Giờ thành người lớn rồi, hết được giả vờ "em còn nhỏ, em chưa kịp vẽ" nha Giang'},
    {w:'me', t:'Năm cuối cấp bận thi lắm mà. Bận tới mức vẽ cho anh thì không có thời gian, vẽ cho khách thì có', s:'sticker1.webp'},
    {w:'wem', t:'Thời gian công bằng với mọi người, trừ anh Nghĩa'},
    {w:'egg', t:'Thi xong ai cũng khóc một lần, còn nợ tranh thì khóc thêm lần nữa'},
    {w:'giang', s:'g_cry.webp'},
    {w:'egg', t:'Lịch commission kín tới tận kỳ thi, còn lịch của anh Nghĩa ghi "để sau nha"'},
    {w:'me', t:'@Egg Chan, nhắc nhẹ thôi, anh nghe được đó', s:'sticker2.webp'},
    {w:'egg', t:'Anh Nghĩa giận thiệt rồi kìa'},
    {w:'giang', s:'sticker10.webp'},
    {w:'me', t:'Anh không giận đâu. Anh ghi sổ nợ thôi', s:'sticker3.webp'},
    {w:'wem', t:'Sổ nợ có tính lãi không?'},
    {w:'me', t:'Có chứ. Lãi tình cảm, mỗi ngày không được vẽ là cộng thêm một chút', s:'sticker4.webp'},
    {w:'egg', t:'Lãi kép nữa đó. Giang liệu hồn'},
    {w:'giang', s:'g_dizzy.webp'},
    {w:'wem', t:'Giang thức khuya vẽ commission hoài, coi chừng phantom'},
    {w:'egg', t:'Trong Minecraft không ngủ là phantom bay ra cắn. Ngoài đời là quầng thâm với cái lưng đau'},
    {w:'giang', s:'g_sleep.webp'},
    {w:'me', t:'Phantom ngoài đời tên là deadline. Giang né không nổi đâu', s:'sticker5.webp'},
    {w:'wem', t:'Giang ngủ sớm đi, không là phantom đòi nợ giùm anh Nghĩa luôn'},
    {w:'giang', s:'sticker9.webp'},
    {w:'egg', t:'Phantom cắn thì đau, anh Nghĩa đòi nợ còn đau hơn'},
    {w:'me', t:'Nói xấu anh vừa thôi', s:'sticker6.webp'},
    {w:'wem', t:'Nói thật mà. Mà Giang trả nợ chậm là Giang hư luôn đó'},
    {w:'giang', s:'g_huff.webp'},
    {w:'me', t:'Thôi nghiêm túc. Thi xong muốn vẽ bao nhiêu cũng được, nhớ vẽ cho anh trước', s:'sticker7.webp'},
    {w:'egg', t:'Anh là khách hàng đầu tiên, mà tới giờ chưa thấy bản phác thảo nào luôn'},
    {w:'wem', t:'Khách hàng VIP chỉ được ghi nợ thôi, không được giao hàng'},
    {w:'giang', s:'g_wink.webp'},
    {w:'me', t:'Chúc em tuổi 17 đậu đại học, ví đầy commission, tay không đau, và không bị creeper nổ lúc đang vẽ dở'},
    {w:'giang', s:'g_wow.webp'},
    {w:'wem', t:'Chúc Giang vẽ thật nhiều tranh. Của người khác cũng được, nhưng chừa một bức cho anh Nghĩa'},
    {w:'egg', t:'Sinh nhật vui nha Giang! Tranh trả nợ nhớ gửi đúng hạn'},
    {w:'wem', t:'Happy birthday! Nợ vẫn còn đó nha'},
    {w:'me', t:'Sinh nhật vui nha em! Thương em lắm, nhưng vẫn ghi sổ nợ :> - Nghĩa', s:'sticker8.webp'},
    {w:'giang', s:'g_love.webp'}
  ];

  var SCRIPT = [];
  RAW.forEach(function(m){
    if(m.t) m.t.split(/\.\s+/).forEach(function(part){
      part = part.replace(/\.+$/, '').trim();
      if(part) SCRIPT.push({w:m.w, t:part});
    });
    if(m.s) SCRIPT.push({w:m.w, s:m.s});
  });
  var NAMES = {me:'Nghĩa', wem:'Wemmbu', egg:'Egg Chan', giang:'Giang'}, TAGCOL = {me:'#ff8fc7', wem:'#b38cff', egg:'#ffd93d', giang:'#7de3c0'}, IMGS = {wem:'images/wemmbu.png', egg:'images/eggchan.png'};
  var STICKER_DIM = {'sticker1.webp':[284,300],'sticker2.webp':[262,300],'sticker3.webp':[300,290],'sticker4.webp':[253,300],'sticker5.webp':[300,294],'sticker6.webp':[300,245],'sticker7.webp':[300,294],'sticker8.webp':[300,294],'g_happy.webp':[300,284],'g_wink.webp':[300,284],'g_love.webp':[300,292],'g_cry.webp':[300,284],'g_sleep.webp':[300,271],'g_angry.webp':[300,284],'g_wow.webp':[300,287],'g_huff.webp':[300,284],'g_what.webp':[300,291],'g_dizzy.webp':[300,284],'sticker9.webp':[300,288],'sticker10.webp':[240,240]};
  var STICKER_CLASS = {'sticker10.webp':'small'};   // sticker 10 giữ nền trắng, hiện nhỏ
  function fillBubble(b, text){
    b.textContent = '';
    text.split(/(@All|@Egg Chan|@Wemmbu|@Giang)/).forEach(function(part){
      if(!part) return;
      if(part.charAt(0) === '@'){ var sp = document.createElement('span'); sp.className = 'mention'; sp.textContent = part; b.appendChild(sp); }
      else b.appendChild(document.createTextNode(part));
    });
  }
  var chatSkip = null, warmed = false, warmedSt = {};
  // trong lúc chat: tải sẵn ảnh màn cuối, bóng bay và GSAP để chuyển cảnh mượt
  function warmOutro(){
    if(warmed) return; warmed = true;
    document.querySelectorAll('img[data-src]').forEach(function(im){ im.src = im.getAttribute('data-src'); });
    [1,2,3].forEach(function(n){ new Image().src = 'images/ballon' + n + '.svg'; });
    loadGsap(function(){}, function(){});
  }
  function preloadAhead(from){
    for(var j = from; j < Math.min(from + 4, SCRIPT.length); j++){
      var f = SCRIPT[j].s; if(f && !warmedSt[f]){ warmedSt[f] = 1; new Image().src = 'stickers/' + f; }
    }
  }
  function startChat(){
    warmOutro();
    var box = $('msgs'), status = $('status'), i = 0, has = {}, lastWho = '';
    var revealTimer = null, gapTimer = null, pending = null, done = false, gateUntil = 0;   // gateUntil: chưa tới mốc này thì bỏ qua click
    ['wem','egg'].forEach(function(k){ var t = new Image(); t.onload = function(){ has[k] = true; }; t.src = IMGS[k]; });
    function atBottom(){ return box.scrollHeight - box.scrollTop - box.clientHeight < 140; }
    function end(){ box.scrollTo({top: box.scrollHeight, behavior:'smooth'}); }
    function next(){
      gapTimer = null;
      if(i >= SCRIPT.length){
        done = true; pending = null; $('skipHint').classList.add('hidden');
        status.textContent = 'Nghĩa, Wemmbu, Egg Chan'; burst(140);
        setTimeout(showNotif, 1800);
        return;
      }
      gateUntil = Date.now() + 500;   // mỗi tin mới: khóa skip 0,5s
      var m = SCRIPT[i++], row = document.createElement('div'), cont = (m.w === lastWho);
      preloadAhead(i);
      lastWho = m.w;
      row.className = 'row ' + m.w + (m.s ? ' sticker' : '') + (cont ? ' cont' : '');
      if(!cont){
        var wl = document.createElement('div'); wl.className = 'who-line';
        var img = null; if(has[m.w]){ img = new Image(); img.src = IMGS[m.w]; img.alt = ''; }
        var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = NAMES[m.w].toUpperCase();
        tag.style.background = TAGCOL[m.w];
        if(img) wl.appendChild(img); wl.appendChild(tag); row.appendChild(wl);
      }
      var b = document.createElement('div'); b.className = 'b';
      b.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      var stick = atBottom();
      row.appendChild(b); box.appendChild(row);
      status.textContent = (NAMES[m.w] || 'Nghĩa') + ' đang nhập...';
      if(stick) end();
      function reveal(){
        clearTimeout(revealTimer); pending = null;
        var stick2 = atBottom();
        if(m.s){
          var im = new Image(); im.alt = 'Sticker'; var d = STICKER_DIM[m.s];
          if(d){ im.width = d[0]; im.height = d[1]; }
          im.onload = function(){ if(stick2) end(); };
          if(STICKER_CLASS[m.s]) im.className = STICKER_CLASS[m.s];
          im.src = 'stickers/' + m.s; row.replaceChild(im, b);
        } else { fillBubble(b, m.t); }
        if(stick2) end();
        gapTimer = setTimeout(next, m.s ? 1200 : 900);
      }
      pending = reveal;
      revealTimer = setTimeout(reveal, m.s ? 800 : Math.min(3000, 1000 + m.t.length * 35));
    }
    // Chạm vào màn hình: bỏ qua dấu "..." và gửi luôn tin đang chờ (chạm lúc nghỉ giữa hai tin thì sang tin kế tiếp)
    chatSkip = function(){
      if(done) return;
      if(Date.now() < gateUntil) return;            // chưa đủ 0,5s: bỏ qua click, không spam được
      if(pending){ gateUntil = Date.now() + 500; pending(); }   // 1 click = đúng 1 tin, rồi khóa tiếp 0,5s
      else if(gapTimer){ clearTimeout(gapTimer); next(); gateUntil = Date.now() + 500; if(pending) pending(); }
    };
    gapTimer = setTimeout(next, 900);
  }
  $('s2').addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('.composer')) return;
    if(chatSkip) chatSkip();
  });


  // ---- Gợi ý nổi bật "bấm vào bất kỳ đâu": hiện nếu sau 3 giây người xem chưa bấm
  var hintTimer = null;
  function armHint(){ clearTimeout(hintTimer); hintTimer = setTimeout(function(){ $('tapHint').classList.remove('hidden'); }, 3000); }
  function clearHint(){ clearTimeout(hintTimer); $('tapHint').classList.add('hidden'); }

  // ---- Intro: mỗi lời nhắn chỉ hiện tiếp khi người xem bấm
  var INTRO = [
    {h:'Hi Giang', p:'Em biết gì chưa?'},
    {p:'Hôm nay là ngày gì nhỉ?'},
    {h:'17', p:'Hôm nay em tròn 17 tuổi rồi đó!'},
    {p:'Có mấy người muốn nhắn cho em nè'}
  ];
  // Mỗi đoạn chữ: khóa click 0,5s đầu (click sớm bị bỏ qua, không hủy đồng hồ),
  // tự chuyển tiếp sau 5s nếu không bấm; click hợp lệ hủy đồng hồ cũ và chỉ chuyển đúng 1 đoạn.
  function showBoom(){
    var b = $('boom'); if(!b || !b.classList.contains('hidden')) return;
    b.classList.remove('hidden'); b.classList.add('boom-grand');
    burst(LITE ? 70 : 120);
    if(reduceMotion) return;
    var cols = ['#ff5fa8','#ffd93d','#9ad7ff','#b69cff','#6ee7b7','#fff'];
    for(var k = 0; k < 18; k++){
      var sp = document.createElement('i'); sp.className = 'spk';
      var ang = (k / 18) * Math.PI * 2, dist = 90 + (k % 3) * 40;
      sp.style.setProperty('--x', Math.round(Math.cos(ang) * dist) + 'px');
      sp.style.setProperty('--y', Math.round(Math.sin(ang) * dist * .8) + 'px');
      sp.style.setProperty('--c', cols[k % cols.length]);
      sp.style.setProperty('--d', (k % 3) * 0.08 + 's');
      b.appendChild(sp);
      (function(n){ setTimeout(function(){ if(n.parentNode) n.parentNode.removeChild(n); }, 1500); })(sp);
    }
    setTimeout(function(){ if(!b.disabled) burst(60); }, 650);
  }
  var SEG_GATE = 500, SEG_AUTO = 5000, INTRO_SETTLE = 750;   // INTRO_SETTLE: thời gian chữ mới bay vào xong
  var introAdvance = null;
  function startIntro(){
    var el = $('introText'), i = 0, waiting = false, readyAt = 0, autoT = null, restT = null;
    function clearAuto(){ clearTimeout(autoT); autoT = null; }
    function show(){
      clearTimeout(restT);
      var it = INTRO[i++], last = i >= INTRO.length;
      el.innerHTML = '';
      if(it.h){ var h = document.createElement('h2'); h.className = 'in'; h.textContent = it.h; el.appendChild(h); }
      var p = document.createElement('p'); p.className = 'in'; p.textContent = it.p; el.appendChild(p);
      if(last){ waiting = false; clearHint(); clearAuto(); setTimeout(showBoom, 900); return; }
      waiting = false; clearAuto();
      restT = setTimeout(function(){            // chữ hiện xong mới nhận click (giống phần chữ kết thúc)
        waiting = true; armHint();
        readyAt = Date.now() + SEG_GATE;
        clearAuto();
        autoT = setTimeout(function(){ advance(true); }, SEG_AUTO);
      }, INTRO_SETTLE);
    }
    function advance(forced){
      if(!waiting) return;                         // đã chuyển rồi hoặc chưa tới lúc chờ click: bỏ qua, không spam
      if(!forced && Date.now() < readyAt) return;   // còn trong 0,5s chờ: bỏ qua click, không hủy timer
      clearAuto();
      waiting = false; clearHint();
      Array.prototype.forEach.call(el.children, function(c){ c.classList.add('out'); });
      setTimeout(show, 550);
    }
    introAdvance = function(){ advance(false); };
    show();
  }
  $('s3').addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('#boom')) return;
    if(introAdvance) introAdvance();
  });

  // ---- Ô nhắn tin chỉ để trông giống thật: bấm Gửi không đăng tin lên khung chat
  var toastTimer = null;
  function fakeSend(){
    var inp = $('msgIn'); if(!inp.value.trim()) return;
    var t = $('toast');
    t.textContent = 'Tin nhắn không gửi được ở đây đâu nha. Muốn nhắn thật thì nhắn riêng cho anh Nghĩa :>';
    t.classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 3500);
  }
  $('msgIn').addEventListener('input', function(){ $('sendBtn').disabled = !this.value.trim(); });
  $('msgIn').addEventListener('keydown', function(e){
    if(e.key === 'Enter' && !e.isComposing && e.keyCode !== 229){ e.preventDefault(); fakeSend(); }
  });
  $('sendBtn').addEventListener('click', fakeSend);

  // ---- Thông báo kiểu điện thoại khi chat xong
  function ping(){
    try{
      var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
      var c = new AC(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = 'square'; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1320, t + .1);
      g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + .3);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .32);
    }catch(e){}
  }
  function showNotif(){
    var n = $('notif'); n.classList.remove('hidden');
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ n.classList.add('show'); }); });
    ping();
    try{ if(navigator.vibrate) navigator.vibrate([80,60,80]); }catch(e){}
  }

  // ---- Chuyển cảnh tình yêu: trái tim pixel phình ra từ chỗ vừa bấm, phủ kín màn hình rồi tan ra
  //   opts.sparks: tim nhỏ bắn tung tóe từ chỗ bấm | opts.beat: tim đập hai nhịp trước khi phình | opts.color: màu tim
  function heartWipe(cx, cy, onCover, opts){
    opts = opts || {};
    if(reduceMotion){ onCover(); return; }
    var wrap = document.createElement('div'), h = document.createElement('div');
    wrap.className = 'wipe'; h.className = 'hw';
    h.innerHTML = heartSVG(opts.color || '#ff5fa8', '#2b2140', false);
    h.style.left = cx + 'px'; h.style.top = cy + 'px';
    wrap.appendChild(h);
    if(opts.sparks){
      for(var i = 0; i < 12; i++){
        var sp = document.createElement('i'), ang = Math.random() * 6.283, dist = 70 + Math.random() * 150, sz = 14 + Math.floor(Math.random() * 3) * 6;
        sp.className = 'spark';
        sp.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + sz + 'px;height:' + Math.round(sz * 13 / 15) + 'px;background-image:url("' + HURI[i % HURI.length] + '")';
        wrap.appendChild(sp);
        (function(sp, ang, dist){
          requestAnimationFrame(function(){ requestAnimationFrame(function(){
            sp.style.transform = 'translate(' + (Math.cos(ang) * dist) + 'px,' + (Math.sin(ang) * dist - 40) + 'px) rotate(' + (Math.random() * 60 - 30) + 'deg)';
            sp.style.opacity = '0';
          }); });
        })(sp, ang, dist);
      }
    }
    document.body.appendChild(wrap); void h.offsetWidth;
    var wait = 0;
    if(opts.beat){
      h.style.transition = 'transform .22s ease-out';
      [[0, 1.6], [260, 1.3], [420, 1.8], [700, 1.35]].forEach(function(st){ setTimeout(function(){ h.style.transform = 'scale(' + st[1] + ')'; }, st[0]); });
      wait = 860;
    }
    setTimeout(function(){
      h.style.transition = 'transform 1s cubic-bezier(.55,0,.85,.35)';
      h.style.transform = 'scale(' + (Math.max(innerWidth, innerHeight) / 70 * 3.4) + ')';
    }, wait);
    setTimeout(function(){
      onCover();
      wrap.style.transition = 'opacity .8s ease'; wrap.style.opacity = '0';
      setTimeout(function(){ wrap.remove(); }, 900);
    }, wait + 1000);
  }

  // ---- Màn cuối: mỗi lời nhắn chỉ hiện tiếp khi người xem bấm (timeline dừng sau mỗi lời)
  var outroTL = null, outroWaiting = false, outroReadyAt = 0, outroAutoT = null;
  function outroClearAuto(){ clearTimeout(outroAutoT); outroAutoT = null; }
  function outroRest(){
    outroWaiting = true; armHint();
    outroReadyAt = Date.now() + SEG_GATE;
    outroClearAuto();
    outroAutoT = setTimeout(function(){ outroNext(true); }, SEG_AUTO);
  }
  function outroNext(forced){
    if(!outroWaiting || !outroTL) return;           // đã chạy tiếp rồi: bỏ qua, không spam
    if(!forced && Date.now() < outroReadyAt) return; // còn trong 0,5s chờ: bỏ qua click
    outroClearAuto();
    outroWaiting = false; clearHint(); outroTL.play();
  }
  function loadGsap(ok, fail){
    if(typeof TimelineMax !== 'undefined'){ ok(); return; }
    if(loadGsap.q){ loadGsap.q.push([ok, fail]); return; }
    loadGsap.q = [[ok, fail]];
    function done(good){ var q = loadGsap.q; loadGsap.q = null; q.forEach(function(p){ p[good ? 0 : 1](); }); }
    function add(src, onerr){
      var sc = document.createElement('script'); sc.src = src; sc.async = true;
      sc.onload = function(){ if(typeof TimelineMax !== 'undefined') done(true); else onerr(); };
      sc.onerror = onerr; document.head.appendChild(sc);
    }
    add('js/gsap.min.js', function(){ add('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.11.5/gsap.min.js', function(){ done(false); }); });
  }
  function runOutro(){
    var root = $('s4'), H = window.innerHeight;
    var bl = root.querySelector('.baloons');
    if(!bl.children.length){
      for(var k = 0; k < (LITE ? 16 : 22); k++){
        var im = new Image(); im.alt = '';
        im.src = 'images/ballon' + (1 + Math.floor(Math.random()*3)) + '.svg';
        im.style.left = (-12 + Math.random()*70) + '%';
        bl.appendChild(im);
      }
    }
    var hbd = root.querySelector('.wish-hbd');
    hbd.innerHTML = '<span>' + 'Happy Birthday!'.split('').map(function(c){ return c === ' ' ? '&nbsp;' : c; }).join('</span><span>') + '</span>';

    var T = {opacity:0, y:-20, rotationX:5, skewX:'15deg'};
    var L = {opacity:0, y:20, rotationY:5, skewX:'-15deg'};
    var tl = new TimelineMax(); outroTL = tl;
    tl.to('#s4', 0.6, {visibility:'visible'})
      .from('.idea-1', 0.7, T).addPause('+=0.3', outroRest)
      .to('.idea-1', 0.7, L)
      .from('.idea-2', 0.7, T).addPause('+=0.3', outroRest)
      .to('.idea-2', 0.7, L)
      .from('.idea-3', 0.7, T)
      .to('.idea-3 strong', 0.5, {scale:1.2, x:10, backgroundColor:'#b38cff', color:'#fff'}).addPause('+=0.3', outroRest)
      .to('.idea-3', 0.7, L)
      .from('.idea-4', 0.7, T).addPause('+=0.3', outroRest)
      .to('.idea-4', 0.7, L)
      .from('.idea-5', 0.7, {rotationX:15, rotationZ:-10, skewY:'-5deg', y:50, z:10, opacity:0})
      .to('.idea-5 span', 0.7, {rotation:90, x:8}, '+=0.7').addPause('+=0.3', outroRest)
      .to('.idea-5', 0.7, {scale:0.2, opacity:0})
      .staggerFrom('.idea-6 span', 0.8, {scale:3, opacity:0, rotation:15, ease:Expo.easeOut}, 0.2)
      .staggerTo('.idea-6 span', 0.8, {scale:3, opacity:0, rotation:-15, ease:Expo.easeOut}, 0.2, '+=1.2')
      .addLabel('balloons')
      .staggerFromTo('.baloons img', 2.5, {opacity:0.9, y:H + 120}, {opacity:1, y:-(H + 400)}, 0.2)
      .from('.profile-picture', 0.5, {scale:3.5, opacity:0, x:25, y:-25, rotationZ:-45}, 'balloons+=2.4')
      .from('.hat', 0.5, {x:-100, y:350, rotation:-180, opacity:0}, 'balloons+=2.8')
      .staggerFrom('.wish-hbd span', 0.7, {opacity:0, y:-50, rotation:150, skewX:'30deg', ease:Elastic.easeOut.config(1, 0.5)}, 0.06, 'balloons+=3.2')
      .addLabel('party', 'balloons+=4.7')
      .staggerFromTo('.wish-hbd span', 0.7, {scale:1.4, rotationY:150}, {scale:1, rotationY:0, color:'#d81b72', ease:Expo.easeOut}, 0.06, 'party')
      .from('.wish h5', 0.5, {opacity:0, y:10, skewX:'-15deg'}, 'party')
      .add(discBurst, 'party')
      .staggerFrom('.nine p:not(.last-smile)', 0.9, T, 0.8, 'party+=2.5')
      .from('.last-smile', 0.5, T, '+=0.4')
      .to('.last-smile', 0.5, {rotation:90}, '+=0.3')
      .fromTo('#giftBtn', 0.7, {autoAlpha:0, y:24, scale:0.85}, {autoAlpha:1, y:0, scale:1, ease:'back.out(1.7)'}, '+=0.3');
    function replay(){ outroWaiting = false; clearHint(); outroClearAuto(); discs.length = 0; tl.restart(); }
    var rp = $('replay');
    rp.addEventListener('click', replay);
    rp.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); replay(); } });
  }
  function fallbackOutro(){
    var root = $('s4');
    ['five','seven'].forEach(function(c){ var e = root.querySelector('.'+c); if(e) e.style.display = 'none'; });
    root.querySelector('.wish-hbd').textContent = 'Happy Birthday!';
    $('replay').style.display = 'none';
    root.style.visibility = 'visible';
  }
  function startOutro(){
    loadGsap(function(){ try{ runOutro(); }catch(e){ fallbackOutro(); } }, fallbackOutro);
  }
  // bấm vào bất kỳ đâu để xem lời nhắn tiếp theo của màn cuối
  document.addEventListener('click', function(e){
    if(!outroWaiting) return;
    if(e.target.closest && e.target.closest('#replay, #giftBtn')) return;
    outroNext(false);
  });
  document.addEventListener('keydown', function(e){
    if((e.key === 'Enter' || e.key === ' ') && !(e.target.closest && e.target.closest('button, #replay, input'))){
      if(outroWaiting){ e.preventDefault(); outroNext(false); } else if(introAdvance && !$('s3').classList.contains('hidden')){ e.preventDefault(); introAdvance(); }
    }
  });

  var outroStarted = false;
  $('notif').addEventListener('click', function(){
    if(outroStarted) return; outroStarted = true;
    var n = this, r = n.getBoundingClientRect();
    burst(60);
    heartWipe(r.left + r.width/2, r.top + r.height/2, function(){
      $('s2').classList.add('hidden'); n.classList.remove('show'); n.classList.add('hidden');
      startOutro();
    }, {sparks:true});
  });

  // ---- Món quà bất ngờ của Nghĩa: album 10 bé tóc tím + tải ảnh đẹp về
  var ALBUM = [['happy','Vui vẻ','vui-ve'],['wink','Tinh nghịch','tinh-nghich'],['love','Ngại ngùng','ngai-ngung'],['cry','Khóc nhè','khoc-nhe'],['sleep','Ngủ gật','ngu-gat'],
               ['angry','Giận rồi','gian-roi'],['wow','Lấp lánh','lap-lanh'],['huff','Dỗi','doi'],['what','Ngạc nhiên','ngac-nhien'],['dizzy','Chóng mặt','chong-mat']];
  // 2 ô đặc biệt phía trên album: chưa có ảnh thật, chỉ cần đổi "src" khi có ảnh (vd 'images/special1.jpg')
  var SPECIAL = [
    {cap:'Ảnh đặc biệt 1', src:'images/special-1.png'},
    {cap:'Ảnh đặc biệt 2', src:null}
  ];
  function albumFile(i){ return 'be-toc-tim-' + pad(i+1) + '-' + ALBUM[i][2] + '.png'; }
  function hdSrc(i){ return 'stickers/hd/g_' + ALBUM[i][0] + '.png'; }      // ảnh tải về luôn là PNG gốc
  // xem bản xem trước / mở thẳng file / nhúng trong khung khác: trình duyệt thường chặn tải về
  var RESTRICTED = !/^https?:$/.test(location.protocol) || window.origin === 'null' || window.self !== window.top;
  var albumBuilt = false, lbIndex = 0;
  // ---- Xem ảnh: 12 vị trí (2 ô đặc biệt + 10 ảnh), phóng to từ ô nhỏ và thu về đúng chỗ cũ
  var lbItems = [], lbBusy = false, lbOpen = false, lbSrcEl = null;
  function lbStage(){ var it = lbItems[lbIndex]; return it && it.ph ? $('lbPh') : $('lbImg'); }
  function lbThumb(it){ return it.el.querySelector('img, .special-ph') || it.el; }
  function lbFill(i){
    lbIndex = (i + lbItems.length) % lbItems.length;
    var it = lbItems[lbIndex], img = $('lbImg'), ph = $('lbPh'), dl = $('lbDl');
    img.classList.toggle('hidden', !!it.ph); ph.classList.toggle('hidden', !it.ph);
    if(!it.ph){
      img.alt = it.cap; img.src = it.thumb || it.src;              // hiện ngay ảnh nhỏ đã có, rồi đổi sang bản HD
      if(it.thumb && it.thumb !== it.src){ var h = new Image(), idx = lbIndex; h.onload = function(){ if(lbIndex === idx && lbOpen) img.src = it.src; }; h.src = it.src; }
    }
    $('lbCap').textContent = it.cap;
    dl.classList.toggle('hidden', !!it.ph);
    if(!it.ph){ dl.href = it.src; dl.download = it.file; }
    lbSrcEl = it.el;
  }
  function lbAnim(el, from, to, ms, done){
    if(reduceMotion || !el.animate){ if(done) done(); return; }
    var a = el.animate([from, to], {duration: ms, easing: 'cubic-bezier(.2,.9,.25,1.08)', fill: 'both'});
    a.onfinish = function(){ if(done) done(); };
    return a;
  }
  function lbFlip(stage, thumbEl){
    var t = thumbEl.getBoundingClientRect(), r = stage.getBoundingClientRect();
    if(!r.width || !t.width) return null;
    return 'translate(' + ((t.left + t.width/2) - (r.left + r.width/2)) + 'px,' + ((t.top + t.height/2) - (r.top + r.height/2)) + 'px) scale(' + (t.width / r.width) + ',' + (t.height / r.height) + ')';
  }
  function openLb(i){
    if(lbBusy) return;
    var wasOpen = lbOpen, lb = $('lb');
    if(wasOpen && lbItems[lbIndex]) lbThumb(lbItems[lbIndex]).style.visibility = '';
    lbFill(i);
    var it = lbItems[lbIndex], thumb = lbThumb(it), stage = lbStage();
    lb.classList.remove('hidden'); lbOpen = true;
    if(wasOpen){                                  // lướt trái/phải: ảnh mới nảy nhẹ vào
      thumb.style.visibility = 'hidden';
      lbAnim(stage, {transform:'scale(.82)', opacity:0}, {transform:'none', opacity:1}, 260);
      return;
    }
    var from = lbFlip(stage, thumb); lbBusy = true;
    thumb.style.visibility = 'hidden';
    lbAnim(lb, {opacity:0}, {opacity:1}, 260);
    lbAnim($('lbCap'), {opacity:0, transform:'translateY(14px)'}, {opacity:1, transform:'none'}, 420);
    lbAnim(document.querySelector('.lb-row'), {opacity:0, transform:'translateY(24px)'}, {opacity:1, transform:'none'}, 460);
    if(!from){ lbBusy = false; return; }
    lbAnim(stage, {transform: from, opacity:.9}, {transform:'none', opacity:1}, 460, function(){ lbBusy = false; });
  }
  function closeLb(){
    if(!lbOpen || lbBusy) return;
    var lb = $('lb'), it = lbItems[lbIndex], thumb = lbThumb(it), stage = lbStage();
    lbBusy = true;
    function fin(){ lb.classList.add('hidden'); thumb.style.visibility = ''; lbOpen = false; lbBusy = false; }
    var to = lbFlip(stage, thumb);
    if(reduceMotion || !to || !lb.animate){ fin(); return; }
    lbAnim($('lbCap'), {opacity:1}, {opacity:0}, 180);
    lbAnim(document.querySelector('.lb-row'), {opacity:1, transform:'none'}, {opacity:0, transform:'translateY(24px)'}, 220);
    lbAnim(lb, {opacity:1}, {opacity:0}, 380);
    lbAnim(stage, {transform:'none', opacity:1}, {transform: to, opacity:.9}, 380, fin);
  }
  function buildSpecial(){
    var g = $('albumSpecial');
    SPECIAL.forEach(function(it, i){
      var a = document.createElement('a'); a.className = 'special-card';
      a.style.setProperty('--rot', ((i % 2 ? 1 : -1) * 2) + 'deg');
      a.style.animationDelay = (i * 150) + 'ms';
      if(it.src){
        a.href = it.src; a.download = 'anh-dac-biet-' + pad(i+1) + '.png'; a.title = 'Chạm để xem to';
        var im = new Image(); im.src = it.src; im.alt = it.cap; a.appendChild(im);
        lbItems.push({el:a, ph:false, src:it.src, thumb:it.src, cap:it.cap, file:'anh-dac-biet-' + pad(i+1) + '.png'});
        var li = lbItems.length - 1; a.addEventListener('click', function(e){ e.preventDefault(); openLb(li); });
      } else {
        a.href = '#'; a.title = 'Chưa có ảnh, sẽ thêm sau';
        lbItems.push({el:a, ph:true, cap:it.cap});
        var li = lbItems.length - 1; a.addEventListener('click', function(e){ e.preventDefault(); openLb(li); });
        var ph = document.createElement('span'); ph.className = 'special-ph'; ph.textContent = '🎁'; a.appendChild(ph);
        var sub = document.createElement('span'); sub.className = 'sub'; sub.textContent = 'Sắp có'; a.appendChild(sub);
      }
      var cap = document.createElement('span'); cap.className = 'cap'; cap.textContent = it.cap;
      a.appendChild(cap); g.appendChild(a);
    });
  }
  function buildAlbum(){
    if(albumBuilt) return; albumBuilt = true;
    buildSpecial();
    var g = $('albumGrid');
    ALBUM.forEach(function(it, i){
      var a = document.createElement('a'); a.className = 'card';
      a.href = hdSrc(i); a.download = albumFile(i); a.title = 'Chạm để xem to và tải ảnh này';
      a.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (1 + (i % 3) * 0.6)) + 'deg');
      a.style.animationDelay = (i * 120) + 'ms';
      var li = lbItems.length; lbItems.push({el:a, ph:false, src:hdSrc(i), thumb:'stickers/g_' + it[0] + '.webp', cap:pad(i+1) + '. ' + it[1], file:albumFile(i)});
      a.addEventListener('click', function(e){ e.preventDefault(); openLb(li); });
      var im = new Image(); im.src = 'stickers/g_' + it[0] + '.webp'; im.alt = it[1];
      var cap = document.createElement('span'); cap.textContent = pad(i+1) + '. ' + it[1];
      a.appendChild(im); a.appendChild(cap); g.appendChild(a);
    });
  }
  $('lbClose').addEventListener('click', closeLb);
  $('lbPrev').addEventListener('click', function(){ openLb(lbIndex - 1); });
  $('lbNext').addEventListener('click', function(){ openLb(lbIndex + 1); });
  $('lb').addEventListener('click', function(e){ if(e.target.closest && e.target.closest('#lbImg,#lbPh,#lbDl,#lbPrev,#lbNext')) return; closeLb(); });
  document.addEventListener('keydown', function(e){
    if($('lb').classList.contains('hidden')) return;
    if(e.key === 'Escape') closeLb(); else if(e.key === 'ArrowLeft') openLb(lbIndex - 1); else if(e.key === 'ArrowRight') openLb(lbIndex + 1);
  });
  $('giftBtn').addEventListener('click', function(){
    var b = this; if(b.disabled) return; b.disabled = true; burst(140);
    var r = b.getBoundingClientRect();
    heartWipe(r.left + r.width/2, r.top + r.height/2, function(){
      var s4 = $('s4'); s4.style.visibility = 'hidden'; s4.style.display = 'none';
      buildAlbum(); var al = $('s5'); al.classList.remove('hidden'); al.scrollTop = 0; burst(120);
    }, {beat:true, sparks:true, color:'#ff3d8b'});
  });
  var dlBusy = false;
  $('dlBtn').addEventListener('click', function(){
    var btn = this, note = $('dlNote');
    function say(t, warn){ note.textContent = t; note.classList.toggle('warn', !!warn); }
    if(RESTRICTED){
      say('Bạn đang xem bản xem trước hoặc mở trực tiếp từ máy nên trình duyệt chặn tải hàng loạt. Khi đưa lên GitHub thì bấm nút này là tải đủ 10 ảnh .png. Bây giờ chạm vào từng ảnh rồi nhấn giữ để lưu nhé', true);
      return;
    }
    if(dlBusy) return; dlBusy = true; btn.disabled = true; say('Đang kiểm tra ảnh...');
    function finish(msg, warn){ say(msg, warn); btn.disabled = false; dlBusy = false; }
    function go(){
      var i = 0;
      (function next(){
        if(i >= ALBUM.length){ finish('Xong rồi, đã gửi lệnh tải đủ ' + ALBUM.length + ' ảnh .png! Thiếu ảnh nào thì chạm vào ảnh đó, rồi nhấn Tải ảnh này', false); return; }
        var a = document.createElement('a'); a.href = hdSrc(i); a.download = albumFile(i); a.target = '_blank'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove(); i++;
        say('Đang tải ' + i + '/' + ALBUM.length + ' (.png)...');
        setTimeout(next, 450);
      })();
    }
    if(!window.fetch){ go(); return; }
    fetch(hdSrc(0), {method:'HEAD', cache:'no-store'}).then(function(r){
      if(r.ok) go(); else finish('Không thấy file ảnh tải về. Nhớ đưa cả thư mục stickers/hd lên GitHub nha', true);
    }).catch(function(){ finish('Không kết nối được để tải ảnh. Thử lại hoặc chạm vào từng ảnh rồi nhấn giữ để lưu nhé', true); });
  });

  // Mở quà: cảnh lãng mạn 5 giây (hộp quà mở, ánh sáng, tim bay ra, vòng tim xoay, tim nở phủ màn hình) rồi sang intro
  var ROMANCE_MS = 5000;
  function romanticOpen(done){
    var s1 = $('s1'), gift = $('gift');
    var gr = gift.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    var gx = gr.left + gr.width/2, gy = gr.top + gr.height/2;
    var cx = W/2, cy = Math.max(H*0.40, 150);
    var ov = document.createElement('div'); ov.id = 'romance'; ov.setAttribute('aria-hidden','true');
    function mk(cls, parent){ var e = document.createElement('div'); e.className = cls; (parent||ov).appendChild(e); return e; }
    function T(x, y, s, r){ return 'translate('+(x-115)+'px,'+(y-100)+'px) scale('+s+')' + (r ? ' rotate('+r+'deg)' : ''); }
    var timers = [];
    function at(ms, fn){ timers.push(setTimeout(fn, ms)); }

    var vig = mk('rm-vig'), rays = mk('rm-rays'), glow = mk('rm-glow');
    rays.style.left = gx + 'px'; rays.style.top = (gy - 24) + 'px';
    glow.style.left = cx + 'px'; glow.style.top = cy + 'px';
    document.body.appendChild(ov);

    vig.animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.5},{opacity:0,offset:.72}], {duration:ROMANCE_MS, fill:'forwards'});
    // 1) lắc hộp, mờ các chữ khác
    s1.classList.add('romance');
    gift.classList.add('shake');
    // 2) 0,7s: mở nắp, tia sáng + vòng sóng + pháo giấy
    at(700, function(){
      gift.classList.remove('shake'); gift.classList.add('open'); burst(110);
      rays.animate([{opacity:0, transform:'translate(-50%,-50%) rotate(0deg) scale(.4)'},
                    {opacity:.95, offset:.3},
                    {opacity:.8, offset:.7},
                    {opacity:0, transform:'translate(-50%,-50%) rotate(90deg) scale(1.1)'}], {duration:2800, easing:'ease-out', fill:'forwards'});
      for(var k = 0; k < 3; k++){
        var ring = mk('rm-ring'); ring.style.left = gx + 'px'; ring.style.top = (gy - 24) + 'px';
        ring.animate([{transform:'translate(-50%,-50%) scale(.2)', opacity:.9},{transform:'translate(-50%,-50%) scale(7)', opacity:0}],
                     {duration:1300, delay:k*260, easing:'ease-out', fill:'both'});
      }
    });
    // 3) 0,8s: trái tim lớn trồi lên từ hộp, bay vào giữa màn hình, đập hai nhịp, rồi nở ra phủ kín
    var heart = mk('rm-heart'); heart.innerHTML = heartSVG('#ff4f9a', '#2b2140', true);
    var t0 = 800, t1 = 3600, D = t1 - t0;     // heart sống từ 0,8s tới 3,6s
    function o(t){ return (t - t0) / D; }
    var BIG = Math.max(W, H) * 1.7 / 160;
    heart.animate([
      {transform:T(gx, gy-20, .1), opacity:0, offset:0},
      {transform:T(gx, gy-70, .25), opacity:1, offset:o(950), easing:'cubic-bezier(.2,.8,.3,1)'},
      {transform:T(cx, cy, 1.1), offset:o(2200)},
      {transform:T(cx, cy, 1.32), offset:o(2300)},
      {transform:T(cx, cy, 1.1), offset:o(2600)},
      {transform:T(cx, cy, 1.38), offset:o(2800)},
      {transform:T(cx, cy, 1.14), offset:o(3000), easing:'cubic-bezier(.6,0,.9,.35)'},
      {transform:T(cx, cy, BIG), opacity:1, offset:1}
    ], {duration:D, delay:t0, fill:'both'});
    at(700, function(){ var hb = $('heartBig'); hb.style.transition = 'opacity .4s'; hb.style.opacity = 0; });
    at(1900, function(){ $('s1').querySelector('.stage').style.transition = 'opacity .8s'; gift.style.transition = 'opacity .8s'; gift.style.opacity = 0; });
    glow.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.5)'},{opacity:.9, offset:.25, transform:'translate(-50%,-50%) scale(1)'},
                  {opacity:.9, offset:.45, transform:'translate(-50%,-50%) scale(1.25)'},{opacity:.9, offset:.6, transform:'translate(-50%,-50%) scale(1)'},
                  {opacity:0, transform:'translate(-50%,-50%) scale(2)'}], {duration:2500, delay:1500, fill:'both'});

    // 4) 0,9s..2,9s: tim nhỏ + lấp lánh bay ra từ hộp
    var nHeart = 0, gap = LITE ? 120 : 65;
    for(var ts = 900; ts < 2900; ts += gap){ (function(ts){
      at(ts, function(){
        var h = document.createElement('i'); h.className = 'rm-h'; var sz = 14 + Math.floor(Math.random()*4)*6;
        h.style.width = sz + 'px'; h.style.height = Math.round(sz*13/15) + 'px';
        h.style.backgroundImage = 'url("' + HURI[nHeart++ % HURI.length] + '")';
        h.style.left = (gx - sz/2) + 'px'; h.style.top = (gy - 40) + 'px';
        var ang = (-90 + (Math.random()-.5)*130) * Math.PI/180, dist = 140 + Math.random()*Math.min(260, H*.4);
        var ex = Math.cos(ang)*dist, ey = Math.sin(ang)*dist - 40, sw = (Math.random()-.5)*60;
        h.animate([{transform:'translate(0,0) scale(.3) rotate(0deg)', opacity:0},
                   {transform:'translate('+(ex*.45+sw)+'px,'+(ey*.5)+'px) scale(1) rotate('+(sw/3)+'deg)', opacity:1, offset:.35},
                   {transform:'translate('+ex+'px,'+ey+'px) scale(.8) rotate('+(-sw/3)+'deg)', opacity:0}],
                  {duration:1700 + Math.random()*900, easing:'ease-out', fill:'forwards'});
        ov.appendChild(h);
        if(!LITE || nHeart % 2){
          var st = document.createElement('i'); st.className = 'rm-star';
          st.style.left = (cx + (Math.random()-.5)*W*.9) + 'px'; st.style.top = (cy + (Math.random()-.5)*H*.6) + 'px';
          st.animate([{transform:'scale(0)', opacity:0},{transform:'scale(1.4)', opacity:1, offset:.4},{transform:'scale(0)', opacity:0}],
                     {duration:900 + Math.random()*700, fill:'forwards'});
          ov.appendChild(st);
        }
      });
    })(ts); }

    // 5) 2,0s: vòng tim nhỏ xoay quanh trái tim lớn, rồi hút vào tim
    var orb = mk('rm-orbit'); orb.style.left = cx + 'px'; orb.style.top = cy + 'px';
    var R = Math.min(150, W*.36), NO = LITE ? 6 : 8;
    for(var q = 0; q < NO; q++){
      var s = document.createElement('i'); var a = q/NO*2*Math.PI;
      s.style.backgroundImage = 'url("' + HURI[q % HURI.length] + '")';
      s.style.transform = 'translate('+(Math.cos(a)*R-9)+'px,'+(Math.sin(a)*R*.85-8)+'px)';
      orb.appendChild(s);
    }
    orb.animate([{transform:'rotate(0deg) scale(1.5)', opacity:0},{transform:'rotate(200deg) scale(1)', opacity:1, offset:.25},
                 {transform:'rotate(520deg) scale(1)', opacity:1, offset:.7},{transform:'rotate(800deg) scale(.1)', opacity:0}],
                {duration:1700, delay:1900, easing:'ease-in-out', fill:'both'});

    // 6) lời nhắn
    var txt = mk('rm-text'); txt.style.top = (cy + 150) + 'px';
    txt.innerHTML = '<b>Gửi Giang</b><span>17 tuổi rồi nè ♡</span>';
    txt.animate([{opacity:0, transform:'translate(-50%,14px)'},{opacity:1, transform:'translate(-50%,0)', offset:.2},
                 {opacity:1, transform:'translate(-50%,0)', offset:.8},{opacity:0, transform:'translate(-50%,-8px)'}],
                {duration:1300, delay:2200, fill:'both'});

    // 7) lớp `.rm-fill` có CÙNG gradient với nền hồng của intro (#bgLove) mờ dần phủ lên cả cảnh (tim đang nở) từ 2,9s tới 3,9s: màu đậm → nhạt trôi liền mạch.
    //    Tại 3,9s lớp này trùng khít nền phía sau nên đổi màn + gỡ lớp là vô hình; chữ intro bật vào ngay sau đó.
    var fill = mk('rm-fill');
    fill.animate([{opacity:0},{opacity:1}], {duration:1000, delay:2900, easing:'cubic-bezier(.45,0,.55,1)', fill:'both'});
    at(3900, function(){
      s1.classList.add('hidden'); s1.classList.remove('romance'); $('s3').classList.remove('hidden');
      scrollTo(0,0);
      if(ov.parentNode) ov.parentNode.removeChild(ov);
      done();
    });
    at(ROMANCE_MS + 100, function(){ timers.forEach(clearTimeout); if(ov.parentNode) ov.parentNode.removeChild(ov); });
  }
  btn.addEventListener('click', function(){
    if(btn.disabled) return;
    btn.disabled = true;
    warmMusic();
    try{ music.play().catch(function(){}); }catch(e){}
    if(reduceMotion || !document.body.animate){
      $('gift').classList.add('open'); burst(160);
      setTimeout(function(){ $('s1').classList.add('hidden'); $('s3').classList.remove('hidden'); scrollTo(0,0); burst(120); startIntro(); }, 1100);
      return;
    }
    romanticOpen(startIntro);
  });
  // Bấm bắn pháo giấy: pháo nổ, trái tim phình ra từ nút kèm tim nhỏ bắn tung tóe, điện thoại trượt lên
  $('boom').addEventListener('click', function(){
    var b = $('boom'); if(b.disabled) return; b.disabled = true; burst(220);
    var r = b.getBoundingClientRect();
    setTimeout(function(){
      heartWipe(r.left + r.width/2, r.top + r.height/2, function(){
        $('s3').classList.add('hidden'); clearHint();
        var s2 = $('s2'); s2.classList.remove('hidden'); s2.classList.add('entering');
        scrollTo(0,0); startChat();
      }, {sparks:true});
    }, 450);
  });
})();

(function(){
  function inField(e){ var t = e.target; return t && t.closest && t.closest('input,textarea'); }
  document.addEventListener('selectstart', function(e){ if(!inField(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function(e){ if(!inField(e)) e.preventDefault(); });
  document.addEventListener('dblclick', function(e){ if(!inField(e)){ var sel = window.getSelection && getSelection(); if(sel && sel.removeAllRanges) sel.removeAllRanges(); } });
})();
