(function(){
  // Mốc mở quà: 0h00 ngày 13/12/2026 giờ Việt Nam (UTC+7)
  var TARGET = new Date('2026-12-13T00:00:00+07:00').getTime();
  var testMode = /[?&]test(\b|=|&|$)/.test(location.search);
  var digMode = /[?&]dig(\b|=|&|$)/.test(location.search);   // ?dig hoặc ?test&dig: bấm vào là vào thẳng cảnh đào block, để xem nhanh
  var $ = function(id){return document.getElementById(id)};
  var btn = $('openBtn'), note = $('lockNote'), music = null;
  var LITE = !!(window.matchMedia && matchMedia('(max-width: 600px), (pointer: coarse)').matches);   // điện thoại: bớt hiệu ứng nặng
  if(LITE) document.documentElement.classList.add('lite');
  // nhạc: bắt đầu tải sẵn từ lúc mở khóa để bấm mở quà là phát ngay
  function warmMusic(){
    if(music) return;
    try{ music = new Audio('audio/HPBD.mp3'); music.loop = true; music.volume = MUSIC_VOL; music.preload = 'auto'; }catch(e){}
  }

  // ---- Âm thanh Warden: Web Audio (mở khóa 1 lần bằng cú chạm đầu tiên), lỗi thì dùng thẻ <audio>
  var MUSIC_VOL = 1;   // file HPBD.mp3 đã giảm sẵn 9dB cho cân với tiếng hiệu ứng
  var CHAT_VOL = 1, PHANTOM_VOL = .1;   // phần trăm nhạc khi đang xem tin nhắn (1 = to như lúc đầu, chỉ hạ khi có tiếng phantom) / khi có tiếng phantom
  // [âm lượng, thời lượng giây]
  var SFX = {emerge:[.8,7.3], heart1:[1.2,1.27], heart2:[1.2,1.4], heart3:[1.2,1.29], heart4:[1.2,1.1], roar:[.9,3.31], charge:[.8,1.64], boom:[1,4.02], dig:[1,5.9], shriek:[1,4.18], launch:[2,1.2], blast:[1,.8], largeblast:[1.3,2], twinkle:[1,2.1], swoop:[1,5.11], bite:[.9,0.86], death:[1,1.54]};
  // tiếng Warden chen ngẫu nhiên lúc tim đập: tên file: thời lượng. Giữ nguyên âm lượng gốc (1)
  var WARDEN = {ambient_1:3.0, ambient_10:4.01, ambient_11:3.65, ambient_12:3.5, ambient_2:2.93, ambient_3:3.48, ambient_4:2.11, ambient_5:3.07, ambient_6:3.72, ambient_7:3.84, ambient_8:2.9, ambient_9:4.73, angry_1:3.94, angry_2:4.13, angry_3:4.22, angry_4:4.49, angry_5:4.15, angry_6:4.39, listening_1:2.54, listening_2:2.21, listening_3:2.35, listening_4:2.21, listening_5:2.35, listening_angry_1:2.69, listening_angry_2:2.33, listening_angry_3:2.4, listening_angry_4:2.66, listening_angry_5:2.62, nearby_closer_1:7.44, nearby_closer_2:6.72, nearby_closer_3:7.06, nearby_closest_1:7.39, nearby_closest_2:6.84, nearby_closest_3:6.1, sniff_1:2.93, sniff_2:2.45, sniff_3:2.5, sniff_4:2.33, tendril_clicks_1:1.34, tendril_clicks_2:1.51, tendril_clicks_3:0.98, tendril_clicks_4:1.85, tendril_clicks_5:1.27, tendril_clicks_6:1.06};
  var WARDEN_NAMES = Object.keys(WARDEN);
  WARDEN_NAMES.forEach(function(n){ SFX['warden/' + n] = [1, WARDEN[n]]; });
  var AC = window.AudioContext || window.webkitAudioContext, actx = null;
  try{ if(AC) actx = new AC(); }catch(e){}
  // mọi tiếng hiệu ứng nằm chung trong audio/sfx.mp3: tên -> [giây bắt đầu, độ dài]
  var POS = {"bite":[0.0,0.832],"blast":[1.082,0.8],"boom":[2.132,4.021],"charge":[6.403,1.636],"death":[8.289,1.506],"dig":[10.045,5.9],"emerge":[16.195,7.3],"heart1":[23.745,1.271],"heart2":[25.266,1.399],"heart3":[26.914,1.292],"heart4":[28.456,1.1],"largeblast":[29.806,2.0],"launch":[32.056,1.2],"roar":[33.506,3.313],"shriek":[37.07,4.132],"swoop":[41.451,5.079],"twinkle":[46.78,2.1],"warden/ambient_1":[49.13,2.959],"warden/ambient_10":[52.339,3.961],"warden/ambient_11":[56.55,3.612],"warden/ambient_12":[60.412,3.473],"warden/ambient_2":[64.135,2.889],"warden/ambient_3":[67.275,3.455],"warden/ambient_4":[70.979,2.081],"warden/ambient_5":[73.311,3.025],"warden/ambient_6":[76.586,3.681],"warden/ambient_7":[80.517,3.812],"warden/ambient_8":[84.579,2.86],"warden/ambient_9":[87.689,4.687],"warden/angry_1":[92.626,3.889],"warden/angry_2":[96.765,4.081],"warden/angry_3":[101.097,4.196],"warden/angry_4":[105.543,4.452],"warden/angry_5":[110.245,4.111],"warden/angry_6":[114.605,4.367],"warden/listening_1":[119.222,2.508],"warden/listening_2":[121.98,2.167],"warden/listening_3":[124.397,2.316],"warden/listening_4":[126.963,2.18],"warden/listening_5":[129.393,2.316],"warden/listening_angry_1":[131.959,2.641],"warden/listening_angry_2":[134.85,2.3],"warden/listening_angry_3":[137.4,2.367],"warden/listening_angry_4":[140.017,2.631],"warden/listening_angry_5":[142.897,2.588],"warden/nearby_closer_1":[145.735,7.409],"warden/nearby_closer_2":[153.395,6.689],"warden/nearby_closer_3":[160.334,7.009],"warden/nearby_closest_1":[167.593,7.353],"warden/nearby_closest_2":[175.197,6.796],"warden/nearby_closest_3":[182.243,6.049],"warden/sniff_1":[188.542,2.892],"warden/sniff_2":[191.684,2.417],"warden/sniff_3":[194.351,2.468],"warden/sniff_4":[197.069,2.297],"warden/tendril_clicks_1":[199.617,1.303],"warden/tendril_clicks_2":[201.169,1.465],"warden/tendril_clicks_3":[202.885,0.959],"warden/tendril_clicks_4":[204.093,1.804],"warden/tendril_clicks_5":[206.147,1.231],"warden/tendril_clicks_6":[207.628,1.028]};
  var sprite = null;
  if(actx && window.fetch){
    sprite = fetch('audio/sfx.mp3').then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function(a){ return new Promise(function(ok, no){ actx.decodeAudioData(a, ok, no); }); });
    sprite.catch(function(){});
  }
  // phát 1 tiếng, gọi done() khi phát xong; trả về hàm để tắt nhanh
  function play(name, done, delay, onstart){
    delay = delay || 0;
    var stopped = false, node = null, gain = null, el = null, timer = null, started = false;
    function begun(){ if(started || stopped) return; started = true; if(onstart) onstart(); }   // gọi đúng lúc tiếng thật sự bắt đầu
    function finish(){ if(stopped) return; stopped = true; clearTimeout(timer); if(done) done(); }
    var due = performance.now() + delay*1000;
    function fallback(){
      if(stopped) return;
      if(due - performance.now() > 20){ timer = setTimeout(fallback, due - performance.now()); return; }
      el = new Audio('audio/sfx.mp3#t=' + POS[name][0]); el.volume = Math.min(1, SFX[name][0]);
      var p = el.play(); if(p) p.catch(function(){});
      begun();
      timer = setTimeout(function(){ el.pause(); finish(); }, POS[name][1]*1000);   // bị chặn vẫn đi tiếp, không kẹt
    }
    if(sprite){
      sprite.then(function(buf){
        if(stopped) return;
        if(actx.state !== 'running'){ fallback(); return; }
        node = actx.createBufferSource(); gain = actx.createGain();
        node.buffer = buf; gain.gain.value = SFX[name][0];
        node.connect(gain); gain.connect(actx.destination);
        node.onended = finish; node.start(actx.currentTime + delay, POS[name][0], POS[name][1]);
        setTimeout(begun, delay*1000);
        timer = setTimeout(finish, (delay + POS[name][1])*1000 + 400);
      }, fallback);
    } else fallback();
    return function(){
      if(stopped) return; stopped = true; clearTimeout(timer);
      if(node){ var t = actx.currentTime; gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + .25); node.stop(t + .27); }
      if(el) el.pause();
    };
  }
  // màn hồng: emerge trước, xong thì tim đập lặp lại tới khi bấm mở quà
  var stopAmbient = null, ambientOff = false;
  // Nút mở quà bị khóa suốt tiếng emerge (sound thứ 2). Đồng hồ trên nút chạy từ lúc emerge thật sự phát,
  // về 0.0 đúng lúc emerge hết thì nút mở khóa và tim bắt đầu đập
  var gateRaf = 0, gateOn = false;
  function gateStart(ms){
    var t0 = performance.now(), lastTxt = '';
    gateOn = true; btn.disabled = true; btn.classList.add('counting');
    (function frame(){
      if(!gateOn) return;
      var left = Math.max(0, ms - (performance.now() - t0));
      var txt = 'CHỜ ' + (left/1000).toFixed(1) + 's';
      if(txt !== lastTxt){ lastTxt = txt; btn.textContent = txt; }
      btn.style.setProperty('--p', (100 - left/ms*100).toFixed(1));
      gateRaf = requestAnimationFrame(frame);
    })();
  }
  function gateOpen(){
    gateOn = false; cancelAnimationFrame(gateRaf);
    btn.classList.remove('counting'); btn.style.removeProperty('--p');
    btn.disabled = false; btn.textContent = 'BẤM ĐỂ MỞ QUÀ';
    btn.classList.add('ready');
  }
  function startAmbient(){
    stopAmbient = play('emerge', function(){
      gateOpen();
      var i = 0, hb = $('heartBig');
      (function beat(){
        if(ambientOff) return;
        hb.style.animation = 'none'; void hb.offsetWidth; hb.style.animation = '';   // hình tim đập khớp với tiếng
        stopAmbient = play('heart' + (i++ % 4 + 1), beat);
      })();
      startWarden();
    }, 0, function(){ gateStart(SFX.emerge[1] * 1000); });
  }
  // cứ 1–2s chen thêm 1 tiếng, tối đa 2 tiếng chồng lên tiếng tim (tổng 3 tiếng cùng lúc)
  var wardenLive = [], wardenTimer = null, lastWarden = '';
  function startWarden(){
    (function next(wait){
      wardenTimer = setTimeout(function(){
        if(ambientOff) return;
        if(wardenLive.length < 2){
          var n; do{ n = WARDEN_NAMES[Math.floor(Math.random()*WARDEN_NAMES.length)]; }while(n === lastWarden);
          lastWarden = n;
          var item = {};
          wardenLive.push(item);
          item.stop = play('warden/' + n, function(){ wardenLive.splice(wardenLive.indexOf(item), 1); });
        }
        next(1000 + Math.random()*1000);
      }, wait);
    })(300);
  }
  function endAmbient(){
    ambientOff = true; clearTimeout(wardenTimer);
    if(stopAmbient) stopAmbient();
    wardenLive.forEach(function(w){ w.stop(); }); wardenLive = [];
  }

  // Chỉnh độ lớn nhạc từ từ. iPhone không cho đổi music.volume nên nối nhạc qua Web Audio khi chạy trên host
  var musicGain = null, musicTimer = null;
  function routeMusic(){
    if(musicGain || !music || !actx || !/^https?:$/.test(location.protocol)) return;
    try{
      var src = actx.createMediaElementSource(music), g = actx.createGain();
      g.gain.value = MUSIC_VOL; src.connect(g); g.connect(actx.destination);
      musicGain = g; music.volume = 1;
    }catch(e){}
  }
  function musicTo(target, ms){
    if(!music) return;
    clearInterval(musicTimer);
    if(musicGain){
      var t = actx.currentTime, g = musicGain.gain;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(target, t + ms/1000);
      return;
    }
    var from = music.volume, step = 0, n = Math.max(1, Math.round(ms/50));
    musicTimer = setInterval(function(){
      music.volume = Math.max(0, Math.min(1, from + (target - from) * ++step / n));
      if(step >= n) clearInterval(musicTimer);
    }, 50);
  }

  // ---- Địa tầng dùng chung cho cảnh đào và màn loading (khối rơi): đá ở trên, deepslate ở dưới, giáp ranh loang lổ, có khoáng sản
  var STONE_ORES = ['redstone_ore','gold_ore','lapis_ore','emerald_ore','diamond_ore','gold_ore','redstone_ore','lapis_ore'];
  var DEEP_ORES = ['deepslate_iron_ore','deepslate_redstone_ore','deepslate_gold_ore','deepslate_lapis_ore','deepslate_emerald_ore','deepslate_iron_ore','deepslate_diamond_ore','deepslate_redstone_ore'];
  function hh(c, r, k){ var x = Math.sin(c*127.1 + r*311.7 + k*74.7) * 43758.5453; return x - Math.floor(x); }   // số ngẫu nhiên cố định theo ô
  function isDeepAt(c, r, half){
    var m = hh(c, r, 1), d;
    if(r < half){ d = half - r; return d <= 3 && m < (4 - d)*.15; }     // vài cục deepslate lấn lên mặt đá
    d = r - half; return !(d <= 2 && m < (3 - d)*.15);                   // vài cục đá lấn xuống tầng deepslate
  }
  function rawOre(c, r){ return hh(c, r, 2) < .06; }
  function oreType(c, r){                                                // null = không có quặng
    var t = hh(c, r, 3);
    if(rawOre(c, r)) return t;
    var from = rawOre(c - 1, r) ? [c - 1, r] : (rawOre(c, r - 1) ? [c, r - 1] : null);   // quặng lan thành cụm nhỏ
    return from && hh(c, r, 4) < .35 ? hh(from[0], from[1], 3) : null;
  }
  function strataTex(c, r, half, noOre){
    var deep = isDeepAt(c, r, half), t = noOre ? null : oreType(c, r);
    if(t !== null){ var L = deep ? DEEP_ORES : STONE_ORES; return L[Math.floor(t*L.length)]; }
    return deep ? 'deepslate' : 'stone';
  }

  // ---- Tiếng đập khối deepslate (4 biến thể) + nhạc thắng khi đào được kim cương: giải mã sẵn bằng Web Audio, lỗi thì dùng thẻ <audio>
  function loadClip(url){
    var o = {url:url, buf:null, p:null};
    if(actx && window.fetch){
      o.p = fetch(url).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function(a){ return new Promise(function(ok, no){ actx.decodeAudioData(a, ok, no); }); })
        .then(function(b){ o.buf = b; return b; });
      o.p.catch(function(){});
    }
    return o;
  }
  function playClip(c, vol, delay, rate){
    delay = delay || 0;
    function viaTag(){ try{ var a = new Audio(c.url); a.volume = Math.min(1, vol); var p = a.play(); if(p) p.catch(function(){}); }catch(e){} }
    function viaCtx(buf){
      var n = actx.createBufferSource(), g = actx.createGain();
      n.buffer = buf; if(rate) n.playbackRate.value = rate; g.gain.value = vol;
      n.connect(g); g.connect(actx.destination); n.start(actx.currentTime + delay);
    }
    function fb(){ if(delay) setTimeout(viaTag, delay*1000); else viaTag(); }
    if(c.buf && actx.state === 'running'){ viaCtx(c.buf); return; }
    if(c.p && actx.state === 'running'){ c.p.then(viaCtx, fb); return; }
    fb();
  }
  var BREAKS = [loadClip('audio/break1.mp3'), loadClip('audio/break2.mp3'), loadClip('audio/break3.mp3'), loadClip('audio/break4.mp3')];
  var WINMUSIC = loadClip('audio/winmusic.mp3'), lastBreak = -1;
  var PAGETURNS = [loadClip('audio/pageturn1.mp3'), loadClip('audio/pageturn2.mp3'), loadClip('audio/pageturn3.mp3')];   // tiếng lật trang khi mở khung chat
  function playBreak(delay){                                              // mỗi khối vỡ = 1 tiếng, chọn ngẫu nhiên không lặp liền nhau, hơi lệch cao độ cho tự nhiên
    var i; do{ i = Math.floor(Math.random()*BREAKS.length); }while(i === lastBreak);
    lastBreak = i; playClip(BREAKS[i], 1, delay, .94 + Math.random()*.14);
  }

  // Cảnh đào kim cương trong hang: 0–0,8s hiện hang | giữ tay đào 8 khối, mỗi khối vỡ 1 tiếng deepslate | quặng vỡ, kim cương trồi lên + nhạc thắng 5s | mờ dần sang album: 0–0,8s hiện hang | 0,9–3,0s đào 8 khối | 3,5s quặng sáng | 4,3s vỡ, kim cương trồi lên
  var TEX = {};
  ['stone','deepslate','deepslate_diamond_ore','diamond','redstone_ore','gold_ore','emerald_ore','lapis_ore','diamond_ore','deepslate_iron_ore','deepslate_gold_ore','deepslate_redstone_ore','deepslate_lapis_ore','deepslate_emerald_ore'].forEach(function(n){ var im = new Image(); im.src = 'images/mc/' + n + '.png'; TEX[n] = im; });
  var GEM = '<img src="images/mc/diamond.png" alt="" width="100%" height="100%">';
  // onMined: gọi đúng 1 lần khi đã nhấn giữ đủ DIG_TOTAL (8s) để đào xong kim cương
  function digScene(onMined){
    var ov = document.createElement('div'); ov.id = 'dig'; ov.setAttribute('aria-hidden','true');
    function el(cls, parent){ var e = document.createElement('div'); e.className = cls; (parent||ov).appendChild(e); return e; }
    var W = innerWidth, H = innerHeight, col = column();
    var T = Math.min(col.w/8, H/14), gx = col.x + (col.w - 8*T)/2, rows = Math.ceil(H/T);
    var half = Math.round(rows*.52), floor = Math.max(6, half - 1), oreRow = floor + 4;   // nửa trên đá, nửa dưới deepslate
    var world = el('dg-world'), cv = document.createElement('canvas'); cv.className = 'dg-cave'; world.appendChild(cv);
    var dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W*dpr; cv.height = H*dpr;
    var g = cv.getContext('2d'); g.scale(dpr, dpr);
    // khoảng trống của hang: mỗi hàng một bề rộng cho vách lởm chởm
    var SPAN = [[2,5],[1,5],[1,6],[0,6],[1,7],[0,7]], dug = {};
    function isAir(c, r){
      var k = r - (floor - SPAN.length);
      if(k >= 0 && k < SPAN.length && c >= SPAN[k][0] && c <= SPAN[k][1]) return true;
      return !!dug[c + ',' + r];
    }
    // ---- địa tầng: dùng chung hàm ở trên (strataTex), chừa đường đào sạch quặng và 2 viên kim cương gốc
    function isDeep(c, r){ return isDeepAt(c, r, half); }
    function texOf(c, r){
      if(r === oreRow && (c === 3 || c === 4)) return 'deepslate_diamond_ore';   // 2 viên kim cương gốc
      return strataTex(c, r, half, c >= 3 && c <= 4 && r >= floor && r < oreRow);  // giữ sạch đường đào xuống kim cương
    }
    function cell(c, r){
      var x = Math.floor(gx + c*T), y = Math.floor(r*T), s = Math.ceil(T) + 1, air = isAir(c, r);
      var name = air ? (isDeep(c, r) ? 'deepslate' : 'stone') : texOf(c, r);
      g.fillStyle = '#555'; g.fillRect(x, y, s, s);
      if(TEX[name].complete && TEX[name].naturalWidth) g.drawImage(TEX[name], x, y, s, s);
      if(air){ g.fillStyle = 'rgba(8,6,14,.74)'; g.fillRect(x, y, s, s); }                  // phía sau hang tối
      else {                                                                                // viền khối sát hang
        g.fillStyle = 'rgba(255,255,255,.18)'; if(isAir(c, r-1)) g.fillRect(x, y, s, 3);
        g.fillStyle = 'rgba(0,0,0,.45)';
        if(isAir(c, r+1)) g.fillRect(x, y + s - 6, s, 6);
        if(isAir(c-1, r)) g.fillRect(x, y, 4, s);
        if(isAir(c+1, r)) g.fillRect(x + s - 5, y, 4, s);
      }
    }
    function draw(){
      g.imageSmoothingEnabled = false;
      for(var r = 0; r < rows; r++) for(var c = Math.floor(-gx/T) - 1; c <= Math.ceil((W - gx)/T); c++) cell(c, r);
      var cx = gx + 4*T, cy = (floor - 1)*T, v = g.createRadialGradient(cx, cy, T*2, cx, cy, Math.max(T*11, W*.6));
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.72)');
      g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
    draw(); Object.keys(TEX).forEach(function(n){ if(!TEX[n].complete) TEX[n].addEventListener('load', draw, {once:true}); });

    var title = el('dg-title'), glow = el('dg-glow', world), gem = el('dg-gem', world), tool = el('dg-tool', world);
    gem.innerHTML = GEM;
    var halo = document.createElement('i'); halo.className = 'dg-halo'; gem.appendChild(halo);   // quầng sáng nằm trong kim cương: đi theo, phóng to, xoay cùng kim cương
    var pick = new Image(); pick.src = 'images/pickaxe.png'; pick.alt = ''; tool.appendChild(pick);
    var ts = T*2.1; tool.style.width = tool.style.height = ts + 'px';
    function aim(c, r){ tool.style.left = (gx + (c + .65)*T - ts*.1) + 'px'; tool.style.top = (r*T - ts*.8) + 'px'; }
    aim(3, floor);
    var oreX = gx + 4*T, oreY = (oreRow + .5)*T, gemSize = T*2.6;
    glow.style.left = oreX + 'px'; glow.style.top = oreY + 'px';
    gem.style.width = gemSize + 'px'; gem.style.height = gemSize + 'px';
    gem.style.left = (oreX - gemSize/2) + 'px'; gem.style.top = (oreY - gemSize/2) + 'px';
    var rise = (floor - 2.5)*T - oreY;   // kim cương bay lên giữa hang
    title.textContent = 'Nghĩa đang đào kim cương cho em...';
    var hint = el('dg-hint'); hint.style.display = 'none'; hint.textContent = 'Nhấn giữ màn hình để đào kho báu';
    var barWrap = el('dg-bar'); barWrap.style.display = 'none';
    var barFill = document.createElement('i'); barWrap.appendChild(barFill);
    document.body.appendChild(ov);

    function anim(e, k, o){ if(e.animate) return e.animate(k, o); }
    var realTimers = [];
    function rt(ms, fn){ realTimers.push(setTimeout(fn, ms)); }   // chạy tự động theo thời gian thật, không cần giữ tay
    function debris(c, r, name, n){
      for(var k = 0; k < n; k++){
        var d = el('dg-dirt'); d.style.left = (gx + (c + .5)*T) + 'px'; d.style.top = ((r + .5)*T) + 'px';
        if(name === 'gem'){ d.className = 'dg-chip'; d.innerHTML = GEM; }
        else { d.style.backgroundImage = 'url(images/mc/' + name + '.png)'; d.style.backgroundPosition = (k*13 % 48) + 'px ' + (k*7 % 48) + 'px'; }
        var x = (Math.random() - .5) * T*5, y = -T - Math.random() * T*3;
        anim(d, [{transform:'translate(0,0)', opacity:1},{transform:'translate('+(x*.6)+'px,'+y+'px) rotate(140deg)', opacity:1, offset:.45},
                 {transform:'translate('+x+'px,'+(y + T*6)+'px) rotate(320deg)', opacity:0}], {duration:900, easing:'ease-in-out', fill:'forwards'});
      }
    }

    // ---- Vào hang: cảnh tự chạy, không cần bấm gì ----
    anim(ov, [{opacity:0},{opacity:1}], {duration:500, fill:'both'});
    // 0,35s: cây cúp được ném từ ngoài màn hình (bên trái) bay vòng cung, xoay, cắm xuống mặt đất ở ~1,15s; sau đó mới hiện chữ nhấn giữ để đào (1,5s)
    if(!reduceMotion && tool.animate){
      var tl = parseFloat(tool.style.left) || 0, tt = parseFloat(tool.style.top) || 0, tdx = -(tl + ts*1.8);
      anim(tool, [{opacity:1, transform:'translate('+tdx+'px,'+(-tt*.1)+'px) rotate(-620deg)', easing:'ease-out'},
                  {opacity:1, transform:'translate('+(tdx*.42)+'px,'+(-tt*.75)+'px) rotate(-300deg)', offset:.5, easing:'ease-in'},
                  {opacity:1, transform:'translate(0,0) rotate(15deg)'}],
           {duration:800, delay:350, fill:'both'});
      rt(1150, function(){
        debris(3, floor, 'stone', LITE ? 3 : 6);   // cắm xuống: đá văng ra, đất rung nhẹ
        anim(world, [{transform:'translate(0,0)'},{transform:'translate(-4px,4px)'},{transform:'translate(4px,-2px)'},{transform:'translate(0,0)'}], {duration:140, iterations:2});
      });
    } else { tool.style.opacity = 1; }

    // ---- sau khi cảnh vào hang hiện xong mới tới lượt phải nhấn giữ để đào ----
    var DIG_TARGET = 5200;   // tổng số ms phải giữ tay liên tục để đào xuyên xuống tới quặng (thả tay giữa chừng không mất tiến độ)
    var heldMs = 0, holding = false, rafId = null, lastTs = null, digging = false, digDone = false, mined = false;
    var events = [];   // {t, fn, fired} — chỉ chạy khi đang nhấn giữ, mốc thời gian tính theo heldMs
    function at(ms, fn){ events.push({t:ms, fn:fn, fired:false}); }

    rt(1500, startDig);
    function startDig(){
      digging = true; tool.style.transform = 'rotate(15deg)';
      hint.style.display = ''; barWrap.style.display = '';
      var ORDER = [];
      for(var k = 0; k < 4; k++){ ORDER.push([3, floor + k], [4, floor + k]); }
      ORDER.forEach(function(b, i){
        at(300 + i*560, function(){
          var name = texOf(b[0], b[1]);
          aim(b[0], b[1]); dug[b[0] + ',' + b[1]] = true;
          [[0,0],[-1,0],[1,0],[0,1],[0,-1]].forEach(function(n){ cell(b[0] + n[0], b[1] + n[1]); });
          debris(b[0], b[1], name, LITE ? 5 : 9);
          playBreak();   // khối vỡ đúng lúc cúp chém xuống
        });
      });
      at(DIG_TARGET, finishDig);
    }

    // ---- Ra tới quặng rồi: không cần giữ tay nữa, cảnh tự chạy nốt: quặng vỡ -> kim cương + nhạc thắng 5s -> mờ dần sang album ----
    var BRK = 780, WIN_MS = 5000;   // BRK: lúc quặng vỡ (trùng nhát cúp cuối) | WIN_MS: thời lượng cảnh nhạc thắng (file nhạc ~4,5s, cao trào ở 3,3s)
    function sparkle(n, t){          // pháo lấp lánh quanh kim cương, t = ms kể từ lúc kim cương hiện
      var prog = Math.min(1, t/1500), cx = oreX, cy = oreY + rise*prog;
      if(LITE) n = Math.ceil(n*.6);
      for(var k = 0; k < n; k++){
        var sp = el('dg-spark', world), sz = 4 + Math.floor(Math.random()*3)*2, a = Math.random()*Math.PI*2, d = T*(1.1 + Math.random()*2.3);
        sp.style.left = cx + 'px'; sp.style.top = cy + 'px'; sp.style.width = sp.style.height = sz + 'px'; sp.style.margin = (-sz/2) + 'px 0 0 ' + (-sz/2) + 'px';
        sp.style.background = k % 3 === 0 ? '#fff6b0' : (k % 3 === 1 ? '#bffaf5' : '#7de3c0');
        var an = anim(sp, [{transform:'translate(0,0) scale(1)', opacity:1},{transform:'translate('+(Math.cos(a)*d)+'px,'+(Math.sin(a)*d)+'px) scale(.2)', opacity:0}],
                      {duration:700 + Math.random()*500, easing:'ease-out', fill:'forwards'});
        if(an) an.onfinish = (function(e){ return function(){ e.remove(); }; })(sp); else sp.remove();
      }
    }
    function flash(op, ms){ var f = el('dg-flash'); var an = anim(f, [{opacity:0},{opacity:op, offset:.25},{opacity:0}], {duration:ms, fill:'forwards'}); if(an) an.onfinish = function(){ f.remove(); }; else f.remove(); }
    function finishDig(){
      digging = false; digDone = true; holding = false; swingStop();
      hint.style.display = 'none'; barWrap.style.display = 'none';
      title.textContent = 'Có kim cương kìa!'; aim(4, oreRow);
      anim(glow, [{opacity:0, transform:'scale(.2)'},{opacity:1, transform:'scale(.8)', offset:.4},{opacity:.7, transform:'scale(.6)', offset:.6},{opacity:1, transform:'scale(1.2)'}], {duration:BRK, fill:'both'});
      anim(tool, [{transform:'rotate(15deg)'},{transform:'rotate(-70deg)', offset:.7},{transform:'rotate(15deg)'}], {duration:270, delay:300, iterations:2});
      rt(BRK, function(){
        tool.style.display = 'none';
        [3,4].forEach(function(c){ dug[c + ',' + oreRow] = true; });
        for(var c = 2; c <= 5; c++) for(var r = oreRow - 1; r <= oreRow + 1; r++) cell(c, r);
        debris(3, oreRow, 'deepslate', 6); debris(4, oreRow, 'gem', LITE ? 7 : 12);
        playBreak(); playBreak(.08);          // 2 khối quặng gốc vỡ cùng lúc
        playClip(WINMUSIC, 1);                // đào được kim cương: phát nhạc thắng
        title.textContent = 'Đào được kim cương rồi!';
        flash(.35, 380); sparkle(10, 0);
        // pháo lấp lánh rơi đúng các nhịp nhạc: 0,7s | 1,4s | 1,8s | cao trào 3,3s (kèm chớp sáng)
        rt(700, function(){ sparkle(8, 700); });
        rt(1400, function(){ sparkle(12, 1400); });
        rt(1800, function(){ sparkle(12, 1800); });
        rt(3300, function(){ sparkle(24, 3300); flash(.5, 500); });
      });
      // kim cương trồi lên, lơ lửng đung đưa theo nhạc, phình to ở cao trào, rồi đứng yên tới lúc mờ dần
      var gy = function(dy, sc, rot){ return 'translateY(' + dy + 'px) scale(' + sc + ') rotate(' + rot + 'deg)'; };
      var ZOOM = Math.max(W, H) / gemSize * 2.6;   // đủ lớn để kim cương phủ kín cả màn hình
      anim(gem, [{opacity:0, transform:gy(0, .2, 0), offset:0},
                 {opacity:1, transform:gy(0, .7, 0), offset:.03},
                 {opacity:1, transform:gy(rise*1.08, 1.25, 0), offset:.24},
                 {opacity:1, transform:gy(rise, 1.1, 0), offset:.3},
                 {opacity:1, transform:gy(rise - T*.25, 1.18, -6), offset:.42},
                 {opacity:1, transform:gy(rise, 1.25, 0), offset:.6, easing:'cubic-bezier(.55,0,.9,.5)'},   // 3s: bắt đầu phóng to dần
                 {opacity:1, transform:gy(rise*.4, ZOOM, 0), offset:1}],                                   // 2 giây cuối: phủ kín màn hình
           {duration:WIN_MS, delay:BRK, easing:'ease-in-out', fill:'both'});
      anim(glow, [{opacity:1},{opacity:0}], {duration:260, delay:BRK, fill:'forwards'});   // quầng sáng cũ tắt, quầng sáng gắn vào kim cương nhận tiếp
      anim(halo, [{opacity:0, transform:'scale(.7)', offset:0},{opacity:1, transform:'scale(1.4)', offset:.06},{opacity:.85, transform:'scale(1)', offset:.3},
                  {opacity:1, transform:'scale(1.18)', offset:.5},{opacity:.9, transform:'scale(1)', offset:.62},{opacity:.45, transform:'scale(1)', offset:1}],
           {duration:WIN_MS, delay:BRK, easing:'ease-in-out', fill:'both'});
      var dark = el('dg-dark');   // lớp đen phủ dần ở cuối: kim cương lớn lên rồi màn hình tối thui
      anim(dark, [{opacity:0},{opacity:0, offset:.55},{opacity:1}], {duration:2000, delay:BRK + WIN_MS - 2000, easing:'ease-in', fill:'both'});
      rt(BRK + WIN_MS, function(){ mined = true; if(onMined) onMined(); });   // hết 5s nhạc thắng thì mờ dần sang album
    }

    function step(ts){
      rafId = null;
      if(!holding || !digging) return;
      if(lastTs == null) lastTs = ts;
      heldMs = Math.min(DIG_TARGET, heldMs + (ts - lastTs));
      lastTs = ts;
      barFill.style.width = (heldMs / DIG_TARGET * 100) + '%';
      events.forEach(function(ev){ if(!ev.fired && heldMs >= ev.t){ ev.fired = true; ev.fn(); } });
      if(digging) rafId = requestAnimationFrame(step);
    }
    // cúp vung liên tục khi đang nhấn giữ (mỗi nhát = 1 khối vỡ, chu kỳ 560ms khớp nhịp đào), thả tay thì cúp về tư thế nghỉ
    var SWING_MS = 560, swing = null;
    function swingStart(){
      if(reduceMotion || !tool.animate) return;
      if(swing) swing.cancel();
      swing = tool.animate([{transform:'rotate(15deg)'},{transform:'rotate(15deg)', offset:.12},{transform:'rotate(-70deg)', offset:.54},{transform:'rotate(-70deg)', offset:.6},{transform:'rotate(15deg)'}],
                           {duration:SWING_MS, iterations:Infinity, easing:'ease-in-out'});
      swing.currentTime = heldMs % SWING_MS;   // nhát chém rơi đúng lúc khối vỡ (mốc 300ms + n*560ms)
    }
    function swingStop(){ if(swing){ swing.cancel(); swing = null; } tool.style.transform = 'rotate(15deg)'; }
    function setHold(v){
      if(!digging || v === holding) return;
      holding = v; lastTs = null;
      hint.classList.toggle('holding', holding);
      if(holding) swingStart(); else swingStop();
      if(holding){
        hint.textContent = 'Đang đào...';
        if(!rafId) rafId = requestAnimationFrame(step);
      } else {
        hint.textContent = 'Nhấn giữ màn hình để đào kho báu';
      }
    }
    ov.addEventListener('pointerdown', function(e){ e.preventDefault(); setHold(true); });
    ov.addEventListener('pointerup', function(){ setHold(false); });
    ov.addEventListener('pointercancel', function(){ setHold(false); });
    ov.addEventListener('pointerleave', function(){ setHold(false); });
    window.addEventListener('blur', function(){ setHold(false); });

    return function(fadeMs){
      holding = false; digging = false; swingStop();
      realTimers.forEach(clearTimeout);
      if(rafId) cancelAnimationFrame(rafId);
      if(!ov.animate){ ov.remove(); return; }
      ov.style.pointerEvents = 'none';
      ov.animate([{opacity:1},{opacity:0}], {duration:fadeMs || 700, easing:'ease-in-out', fill:'forwards'}).onfinish = function(){ ov.remove(); };
    };
  }

  // khung diễn hiệu ứng: tưởng tượng màn hình chia 3 phần dọc, phần giữa là điện thoại. Trên điện thoại thì là cả màn hình
  function column(){
    var W = innerWidth, w = W > innerHeight ? Math.min(W, Math.max(W/3, 360)) : W;
    return {x:(W - w)/2, w:w};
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
  var heartLayer = $('hearts'), HEART_MAX = LITE ? 9 : 40, heartTimer = null, heartN = 0;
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
  function stopHearts(){ clearInterval(heartTimer); heartTimer = null; heartLayer.textContent = ''; }
  function startHearts(){
    if(reduceMotion || heartTimer) return;
    for(var i = 0; i < 6; i++){ (function(i){ setTimeout(function(){ spawnHeart(i % 2 ? 'up' : 'down'); }, i*180); })(i); }
    // một bộ đếm giờ duy nhất: 2/5 tim bay lên, 3/5 mưa tim rơi
    heartTimer = setInterval(function(){ spawnHeart(heartN++ % 5 < 2 ? 'up' : 'down'); }, LITE ? 950 : 380);
  }

  // ---- Hết giờ: đồng hồ đứng yên ở 00, màn hiện tại mờ đi, nền hồng + màn mới hiện rõ
  // vòng sóng sculk lan ra trong lúc shriek
  function sculkRings(){
    if(reduceMotion) return null;
    var w = document.createElement('div'); w.id = 'sculk'; w.setAttribute('aria-hidden','true');
    for(var i = 0; i < 6; i++){ var r = document.createElement('i'); r.style.animationDelay = (i*.7) + 's'; w.appendChild(r); }
    document.body.appendChild(w); return w;
  }
  var revealed = false;
  function reveal(hold){
    if(revealed) return; revealed = true; warmMusic();
    var s1 = $('s1'), isTest = testMode && Date.now() < TARGET;
    function swap(){
      s1.classList.remove('locked');
      btn.disabled = true; if(!gateOn) btn.textContent = 'CHỜ...';   // nút chỉ mở khi emerge phát hết
      note.textContent = isTest ? 'Chế độ test: đã mở khóa' : 'Hết giờ rồi nè. Thương em lắm, nhưng sổ nợ vẫn còn đó nha :>';
      note.style.background = isTest ? '#ffe9a8' : '';
    }
    setTimeout(function(){
      var rings = sculkRings();
      play('shriek', function(){
        if(rings) rings.remove();
        document.body.classList.add('love'); startHearts(); startAmbient();
        s1.classList.add('fading');
        setTimeout(function(){ swap(); setTimeout(function(){ s1.classList.remove('fading'); }, 60); }, 900);
      });
    }, hold);
  }
  function tick(first){
    var left = TARGET - Date.now();
    if(left <= 0){
      ['d','h','m','s'].forEach(function(k){ $(k).textContent = '00'; });
      $('cdTitle').textContent = 'Sinh nhật Giang tới rồi!';
      reveal(first ? 300 : 1800);   // vào link sau 0h cũng bắt đầu ở nền Minecraft rồi từ từ đổi sang nền hồng
      return false;                      // dừng đồng hồ: đứng yên ở 00:00:00:00
    }
    var s = Math.floor(left/1000);
    $('d').textContent = pad(Math.floor(s/86400));
    $('h').textContent = pad(Math.floor(s%86400/3600));
    $('m').textContent = pad(Math.floor(s%3600/60));
    $('s').textContent = pad(s%60);
    return true;
  }
  // trình duyệt chỉ cho phát tiếng sau khi người xem chạm: hiện nút "Chạm để vào" nếu bị chặn
  var entered = false;
  function enter(){
    if(entered) return; entered = true;
    warmNotify();
    var g = $('gate'); if(g) g.remove();
    warmMusic();
    if(digMode){                       // bỏ qua đếm ngược, màn hồng, chat, pháo... nhảy thẳng vào bấm nhận quà của Nghĩa
      $('s1').classList.add('hidden'); document.body.classList.add('love');
      if(music){ music.muted = false; music.currentTime = 0; music.volume = MUSIC_VOL; var mp = music.play(); if(mp) mp.catch(function(){}); }
      setTimeout(function(){ $('giftBtn').click(); }, 400);
      return;
    }
    if(testMode && Date.now() < TARGET) reveal(300);
    if(tick(true)){ var t = setInterval(function(){ if(!tick(false)) clearInterval(t); }, 1000); }
  }
  $('gate').addEventListener('click', function(){
    if(actx) actx.resume().catch(function(){});
    warmNotify();
    // mở khóa trước cho nhạc HPBD (iPhone cần cú chạm thật)
    warmMusic();
    if(music){
      music.muted = true;
      var p = music.play();
      if(p) p.then(function(){ if(music.muted){ music.pause(); music.currentTime = 0; music.muted = false; } }).catch(function(){ music.muted = false; });
    }
    enter();
  });
  if(actx && actx.state === 'running') enter();
  ['pointerdown','click','keydown'].forEach(function(ev){ document.addEventListener(ev, function(){ if(actx && actx.state !== 'running') actx.resume().catch(function(){}); warmNotify(); }, {passive:true}); });
  document.addEventListener('touchend', function(){ if(actx && actx.state !== 'running') actx.resume().catch(function(){}); }, {passive:true});

  // Pháo giấy pixel + vòng tròn màu nở ra, cùng vẽ trên một canvas
  var cv = $('fx'), cx = cv.getContext('2d'), parts = [], discs = [], running = false;
  var COLORS = ['#ff8fc7','#ffd93d','#7de3c0','#b38cff','#8fd3ff','#ffffff'];
  var DISC_POS = [[5,7],[35,23],[23,33],[57,43],[7,68],[77,42],[83,68],[37,86],[87,94]];
  var DISC_COL = ['#ff8fc7','#7de3c0','#b38cff','#ffd93d','#8fd3ff','#ff8fc7','#7de3c0','#b38cff','#ffd93d'];
  function size(){ cv.width = innerWidth; cv.height = innerHeight; }
  size(); addEventListener('resize', size);
  function kick(){ if(!running){ running = true; requestAnimationFrame(loop); } }
  function burst(n){
    n = Math.round(n * (LITE ? .35 : 1));
    for(var i = 0; i < n; i++){
      parts.push({x:Math.random()*cv.width, y:-10-Math.random()*cv.height*.3,
        vx:(Math.random()-.5)*3, vy:2+Math.random()*4, s:6+Math.floor(Math.random()*3)*4,
        c:COLORS[Math.floor(Math.random()*COLORS.length)]});
    }
    kick();
  }
  function discBurst(){
    var now = performance.now();
    DISC_POS.slice(0, LITE ? 3 : 9).forEach(function(p, i){ discs.push({x:p[0]/100*cv.width, y:p[1]/100*cv.height, c:DISC_COL[i], t0:now + i*300}); });
    kick();
  }
  function loop(now){
    var dt = Math.min(3, Math.max(.5, (now - (loop.last || now - 16.7))/16.7)); loop.last = now;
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
      p.x += p.vx*dt; p.y += p.vy*dt; p.vx += (Math.random()-.5)*.2;
      cx.fillStyle = p.c; cx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    });
    if(parts.length || discs.length) requestAnimationFrame(loop); else { running = false; loop.last = 0; }
  }


  // Nội dung chat: me = Nghĩa, wem = Wemmbu, egg = Egg Chan
  var RAW = [
    {w:'me', t:"Ê hai đứa ơi", whole:true},
    {w:'me', t:"Hôm nay sinh nhật bé nợ tranh của anh nè @All", whole:true},
    {w:'wem', t:"Ủa ai dạ anh giàaa", whole:true},
    {w:'wem', t:"Cái bạn gì mà bận thi bận học mà vẫn rảnh vẽ cho thiên hạ đó hả anh =))", whole:true},
    {w:'egg', t:"À nhớ ròii", whole:true},
    {w:'egg', t:"Ạc tít của mọi người nhưng trừ anh Nghĩa ra hihi :>", whole:true},
    {w:'giang', s:'g_what.webp'},
    {w:'me', t:"Đúng người đó luôn á hẹ hẹ", whole:true},
    {w:'me', t:"Nay tròn 17 tuổi rồi nhaaaa", whole:true},
    {w:'wem', t:"Uii chúc mừng sinh nhật bé Giang kute phô mai que nha", whole:true},
    {w:'wem', t:"Mong năm nay nợ ít hơn năm ngoái xíu hehe", whole:true},
    {w:'giang', s:'g_happy.webp'},
    {w:'wem', t:"Mà 17 tuổi òi mà vẫn chưa trả tranh cho anh Nghĩa luôn á", whole:true},
    {w:'wem', t:"Nợ tranh cũ cũng lớn theo tuổi luôn rồi đó nha hehe", whole:true},
    {w:'giang', s:'g_angry.webp'},
    {w:'egg', t:"Thành người lớn hơn rồi đó nha Giang", whole:true},
    {w:'egg', t:"Hết được giả bộ \"em còn nhỏ, em chưa kịp vẽ\" nữa đâu á =))", whole:true},
    {w:'me', t:"Thì năm cuối cấp bận thi bận học thiệt mà", whole:true},
    {w:'me', t:"Mà bận tới mức vẽ cho anh thì hông có thời gian vẽ đâu nhưng mà đăng bài vẽ cho khách khác thì có ha", whole:true},
    {w:'me', s:'sticker1.webp'},
    {w:'wem', t:"Công nhận là thời gian công bằng với tất cả mọi người", whole:true},
    {w:'wem', t:"Ngoại trừ anh Nghĩa á =))", whole:true},
    {w:'egg', t:"Thi xong ai cũng khóc 1 trận", whole:true},
    {w:'egg', t:"riêng bé Giang còn nợ tranh của anh chắc phải khóc thêm 1 trận nữa quá :)))", whole:true},
    {w:'giang', s:'g_cry.webp'},
    {w:'egg', t:"Lịch vẽ com thì kín tới tận kỳ thi", whole:true},
    {w:'egg', t:"Còn lịch của anh Nghĩa ghi đúng 3 chữ \"để sau nha\" kkk", whole:true},
    {w:'me', t:"@Egg Chan nè", whole:true},
    {w:'me', t:"Anh nghe được hết đó nha", whole:true},
    {w:'me', s:'sticker2.webp'},
    {w:'egg', t:"ôi thôi chítttt", whole:true},
    {w:'egg', t:"Anh Nghĩa giận thiệt rồi kìa mọi người ơi", whole:true},
    {w:'giang', s:'sticker10.webp'},
    {w:'me', t:"Anh có giận đâuu", whole:true},
    {w:'me', t:"Không hề nhaaa", whole:true},
    {w:'me', t:"Anh chỉ tính ghi sổ nợ thôi à", whole:true},
    {w:'me', s:'sticker3.webp'},
    {w:'wem', t:"Ủa mà sổ nợ đó có tính lãi hông anh giàaa", whole:true},
    {w:'me', t:"Có chứ sao không mầy", whole:true},
    {w:'me', t:"Lãi tình cảm á", whole:true},
    {w:'me', t:"Mỗi ngày không vẽ là cộng thêm một xíu xìu xiu à", whole:true},
    {w:'me', s:'sticker4.webp'},
    {w:'egg', t:"Tròi oiii lãi kép luôn", whole:true},
    {w:'wem', t:"Bé Giang coi cẩn thận nhaaa :>", whole:true},
    {w:'giang', s:'g_dizzy.webp'},
    {w:'wem', t:"Mà Giang cứ thức khuya vẽ com hoài coi chừng phantom đó nha", whole:true},
    {w:'egg', t:"Ở mai cờ ráp không ngủ là mấy con phantom nhảy ra cắn đó biết chưa",x:'swoop', whole:true},
    {w:'egg', t:"Ở bên ngoài thay vì là phantom thì là quầng thâm mắt với cái lưng đau á nhaaa", whole:true},
    {w:'giang', s:'g_sleep.webp'},
    {w:'me', t:"Ác mộng phantom ngoài đời mang tên đét lai dí đó nha", whole:true},
    {w:'me', t:"Giang né hong nổi âu hẹ hẹ :>", whole:true},
    {w:'me', s:'sticker5.webp'},
    {w:'wem', t:"Giang coi mà ngủ sớm đi không là phantom đòi nợ giùm anh Nghĩa luôn á nha",x:'death', whole:true},
    {w:'giang', s:'sticker9.webp'},
    {w:'egg', t:"Mấy con phantom cắn thì đau còn anh Nghĩa chờ đợi còn đau hơn nữa kìa =))",x:'bite', whole:true},
    {w:'me', t:"Hai đứa nói xấu anh vừa vừa thôi nhaaaaa", whole:true},
    {w:'me', s:'sticker6.webp'},
    {w:'wem', t:"Nói thiệt mà anh giàaa", whole:true},
    {w:'wem', t:"Giang mà trả nợ chậm là Giang hư lắm luôn đó anh", whole:true},
    {w:'giang', s:'g_huff.webp'},
    {w:'me', t:"Rồi rồi nghiêm túc nè", whole:true},
    {w:'me', t:"Vào vấn đề chính nè", whole:true},
    {w:'me', t:"Thi xong em muốn vẽ bao nhiêu cũng được miễn là nhớ vẽ cho anh trước là được hè hè", whole:true},
    {w:'me', s:'sticker7.webp'},
    {w:'egg', t:"Anh là khách đầu tiên luôn mà tới giờ chưa thấy nổi cái sketch nào ha =))", whole:true},
    {w:'wem', t:"Khách VIP là chỉ được chờ thôi anh ơi", whole:true},
    {w:'wem', t:"Không có vẽ liền được đâu kkk", whole:true},
    {w:'giang', s:'g_wink.webp'},
    {w:'me', t:"Chúc em tuổi 17 đậu tốt nghiệp cấp 3 nè", whole:true},
    {w:'me', t:"Ví tiền đầy tranh, tay không đau, lưng không mỏi và đang vẽ dở không bị creeper nổ luôn nha", whole:true},
    {w:'giang', s:'g_wow.webp'},
    {w:'wem', t:"Chúc bé Giang vẽ thật là nhiều tranh nè", whole:true},
    {w:'wem', t:"Vẽ cho ai cũng được mà nhớ chừa một vài bức cho anh Nghĩa nha hehe", whole:true},
    {w:'egg', t:"Sinh nhật vui vẻ nha bé Giang", whole:true},
    {w:'egg', t:"Tranh trả nợ nhớ gửi đúng hạn cho anh Nghĩa đó nha =))", whole:true},
    {w:'wem', t:"Happy birthday nhaa!", whole:true},
    {w:'wem', t:"Mà nợ tranh thì vẫn còn đó hihi", whole:true},
    {w:'me', t:"Sinh nhật vui vẻ nha em! Thương em lắm, mà vẫn phải vẽ cho anh đó nha :>", whole:true},
    {w:'me', s:'sticker8.webp'},
    {w:'giang', s:'g_love.webp'}
  ];

  var SCRIPT = [];
  RAW.forEach(function(m){
    if(m.t) (m.whole ? [m.t] : m.t.split(/\.\s+/)).forEach(function(part){
      part = part.replace(/\.+$/, '').trim();
      if(part) SCRIPT.push({w:m.w, t:part, x:m.x});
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
    [1,2,3].forEach(function(n){ new Image().src = 'images/ballon' + n + '.webp'; });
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
    var playing = false, revealTimer = null, gapTimer = null, pending = null, done = false, gateUntil = 0;   // gateUntil: chưa tới mốc này thì bỏ qua click
    ['wem','egg'].forEach(function(k){ var t = new Image(); t.onload = function(){ has[k] = true; }; t.src = IMGS[k]; });
    function atBottom(){ return box.scrollHeight - box.scrollTop - box.clientHeight < 140; }
    function end(){ box.scrollTo({top: box.scrollHeight, behavior:'smooth'}); }
    function next(){
      gapTimer = null;
      if(i >= SCRIPT.length){
        done = true; pending = null; $('skipHint').classList.add('hidden');
        status.textContent = 'Nghĩa, Wemmbu, Egg Chan'; burst(140);
        setTimeout(showNotif, 1800); musicTo(MUSIC_VOL, 2500);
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
        if(m.x){
          // tin có tiếng phantom: chat đứng lại, phát xong mới sang tin kế (chạm cũng không bỏ qua)
          playing = true; $('skipHint').style.visibility = 'hidden'; musicTo(MUSIC_VOL*PHANTOM_VOL, 300);
          play(m.x, function(){
            playing = false; $('skipHint').style.visibility = ''; musicTo(MUSIC_VOL*CHAT_VOL, 800);
            gapTimer = setTimeout(next, 300);
          });
        } else gapTimer = setTimeout(next, m.s ? 1200 : 900);
      }
      pending = reveal;
      revealTimer = setTimeout(reveal, m.s ? 800 : Math.min(3000, 1000 + m.t.length * 35));
    }
    // Chạm vào màn hình: bỏ qua dấu "..." và gửi luôn tin đang chờ (chạm lúc nghỉ giữa hai tin thì sang tin kế tiếp)
    chatSkip = function(){
      if(done || playing) return;
      if(Date.now() < gateUntil) return;            // chưa đủ 0,5s: bỏ qua click, không spam được
      if(pending){ gateUntil = Date.now() + 500; pending(); }   // 1 click = đúng 1 tin, rồi khóa tiếp 0,5s
      else if(gapTimer){ clearTimeout(gapTimer); next(); gateUntil = Date.now() + 500; if(pending) pending(); }
    };
    playClip(PAGETURNS[Math.floor(Math.random()*PAGETURNS.length)], 1);   // khung tin nhắn hiện ra: lật trang trước
    gapTimer = setTimeout(next, 1300);                                      // đợi tiếng lật xong (~0,8s) rồi mới tới tin đầu tiên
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
    {h:'Gửi Giang', p:'Em biết gì chưa?'},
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
  // âm thông báo: audio/notify.mp3 (thay cho tiếng bíp tự tạo trước đây), giải mã sẵn bằng Web Audio, lỗi thì dùng thẻ <audio>
  var notifyBuf = null, notifyFetch = null;
  function warmNotify(){
    if(notifyFetch || !actx || !window.fetch) return;
    notifyFetch = fetch('audio/notify.mp3').then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function(a){ return new Promise(function(ok, no){ actx.decodeAudioData(a, ok, no); }); })
      .then(function(b){ notifyBuf = b; return b; });
    notifyFetch.catch(function(){});
  }
  function ping(){
    function viaTag(){ try{ var a = new Audio('audio/notify.mp3'); a.volume = 1; var p = a.play(); if(p) p.catch(function(){}); }catch(e){} }
    function viaCtx(buf){
      var n = actx.createBufferSource(), g = actx.createGain(); n.buffer = buf; g.gain.value = 1.4;
      n.connect(g); g.connect(actx.destination); n.start();
    }
    try{
      if(actx){
        if(actx.state !== 'running') actx.resume().catch(function(){});
        warmNotify();
        if(notifyBuf){ viaCtx(notifyBuf); return; }
        if(notifyFetch){ notifyFetch.then(viaCtx, viaTag); return; }
      }
    }catch(e){}
    viaTag();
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
      var col = column(), bw = col.w*.24;
      for(var k = 0; k < (LITE ? 12 : 16); k++){
        var im = new Image(); im.alt = '';
        im.src = 'images/ballon' + (1 + k % 3) + '.webp';
        im.style.width = bw + 'px';
        im.style.left = (col.x + (col.w - bw) * Math.max(0, Math.min(1, (k*3 % 4)/3 + (Math.random() - .5)*.16))) + 'px';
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
      .staggerFrom('.nine p:not(.last-smile)', 0.7, T, 0.5, 'party+=1')
      .from('.last-smile', 0.4, T, '-=0.2')
      .to('.last-smile', 0.4, {rotation:90}, '-=0.1')
      .fromTo('#giftBtn', 0.6, {autoAlpha:0, y:24, scale:0.85}, {autoAlpha:1, y:0, scale:1, ease:'back.out(1.7)'}, '-=0.25');
  }
  function fallbackOutro(){
    var root = $('s4');
    ['five','seven'].forEach(function(c){ var e = root.querySelector('.'+c); if(e) e.style.display = 'none'; });
    root.querySelector('.wish-hbd').textContent = 'Happy Birthday!';
    root.style.visibility = 'visible';
  }
  function startOutro(){
    loadGsap(function(){ try{ runOutro(); }catch(e){ fallbackOutro(); } }, fallbackOutro);
  }
  // bấm vào bất kỳ đâu để xem lời nhắn tiếp theo của màn cuối
  document.addEventListener('click', function(e){
    if(!outroWaiting) return;
    if(e.target.closest && e.target.closest('#giftBtn')) return;
    outroNext(false);
  });
  document.addEventListener('keydown', function(e){
    if((e.key === 'Enter' || e.key === ' ') && !(e.target.closest && e.target.closest('button, input'))){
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
    {cap:'Ảnh đặc biệt 2', src:'images/special-2.png'}
  ];
  function albumFile(i){ return 'be-toc-tim-' + pad(i+1) + '-' + ALBUM[i][2] + '.png'; }
  function hdSrc(i){ return 'stickers/hd/g_' + ALBUM[i][0] + '.png'; }      // ảnh tải về luôn là PNG gốc
  // xem bản xem trước / mở thẳng file / nhúng trong khung khác: trình duyệt thường chặn tải về
  var RESTRICTED = !/^https?:$/.test(location.protocol) || window.origin === 'null' || window.self !== window.top;
  var albumBuilt = false, lbIndex = 0;
  // ---- Xem ảnh: 13 vị trí (2 ô đặc biệt + 10 ảnh + ảnh bí mật), phóng to từ ô nhỏ và thu về đúng chỗ cũ
  var lbItems = [], lbBusy = false, lbOpen = false, lbSrcEl = null;
  function lbStage(){ var it = lbItems[lbIndex]; return it && it.ph ? $('lbPh') : $('lbImg'); }
  function lbThumb(it){ return it.el.querySelector('img, .special-ph') || it.el; }
  function lbFill(i){
    lbIndex = (i + lbItems.length) % lbItems.length;
    var it = lbItems[lbIndex], img = $('lbImg'), ph = $('lbPh'), dl = $('lbDl');
    img.classList.toggle('hidden', !!it.ph); ph.classList.toggle('hidden', !it.ph);
    ph.classList.toggle('map', !!it.map);
    ph.querySelector('span').textContent = it.map ? '?' : '🎁';
    ph.querySelector('small').textContent = it.hint || 'Sắp có';
    document.querySelector('.lb-tip').style.display = it.ph ? 'none' : '';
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
      var a = document.createElement('a'); a.className = 'special-card sp' + (i + 1);
      a.style.setProperty('--rot', ((i % 2 ? 1 : -1) * 2) + 'deg');
      a.style.animationDelay = (i * 150) + 'ms';
      if(it.src){
        a.href = it.src; a.download = 'anh-dac-biet-' + pad(i+1) + '.png'; a.title = 'Chạm để xem to';
        var im = new Image(); im.src = it.src.replace(/\.png$/, '-thumb.webp'); im.alt = it.cap; a.appendChild(im);
        var sh = document.createElement('span'); sh.className = 'sp-shine'; a.appendChild(sh);
        var tw = document.createElement('i'); tw.className = 'sp-tw'; a.appendChild(tw);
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
  // Ảnh thứ 13 (siêu đặc biệt, nằm trên cùng): khung map Minecraft + ô vuông có dấu ?. Chưa mở khóa, chỉ để nhìn
  var MAP_HINT = 'Sẽ được biết khi Giang gặp Nghĩa tại Vincom Quảng Ngãi';
  function buildMap(){
    var g = $('albumMap'), a = document.createElement('a');
    a.className = 'map-card'; a.href = '#'; a.title = 'Ảnh bí mật';
    a.setAttribute('aria-label', 'Ảnh thứ 13, ảnh bí mật. ' + MAP_HINT);
    a.innerHTML = '<span class="map-in"><i class="map-halo"></i><span class="map-bg"></span><span class="map-shine"></span>'
      + '<span class="map-cell"><b>?</b></span><span class="map-tag">13 · ẢNH BÍ MẬT</span></span>';
    var li = lbItems.length;
    lbItems.push({el:a, ph:true, map:true, cap:'13. Ảnh bí mật', hint:MAP_HINT});
    a.addEventListener('click', function(e){ e.preventDefault(); openLb(li); });
    g.appendChild(a);
  }
  // khung map xuất hiện cuối cùng: bay xoáy vào, nảy, quét sáng, ô ? đóng dấu + sóng lan + tia vuông bắn ra
  function mapIn(delay){
    var a = document.querySelector('#albumMap .map-card'); if(!a) return;
    if(reduceMotion || !a.animate){ a.classList.add('on'); return; }
    var sparks = LITE ? 8 : 16, cell = a.querySelector('.map-cell');
    for(var k = 0; k < sparks; k++){
      var sp = document.createElement('i'), ang = k / sparks * Math.PI * 2, dist = 46 + (k % 3) * 18;
      sp.className = 'map-spk';
      sp.style.setProperty('--x', Math.round(Math.cos(ang) * dist) + 'px'); sp.style.setProperty('--y', Math.round(Math.sin(ang) * dist) + 'px');
      sp.style.setProperty('--c', ['#ffd93d','#fff','#ff8fc7','#7de3c0'][k % 4]);
      cell.appendChild(sp);
    }
    a.style.setProperty('--md', delay + 'ms');
    a.animate([{transform:'translateY(-60vh) rotate(-540deg) scale(.05)', opacity:0},
               {opacity:1, offset:.2},
               {transform:'translateY(14px) rotate(14deg) scale(1.18)', opacity:1, offset:.62},
               {transform:'translateY(-6px) rotate(-5deg) scale(.94)', opacity:1, offset:.8},
               {transform:'none', opacity:1}],
              {duration:1300, delay:delay, easing:'cubic-bezier(.2,.8,.3,1)', fill:'backwards'});
    setTimeout(function(){ a.classList.add('on'); }, delay + 700);   // bật hiệu ứng của ô ? sau khi map đã đáp xuống
  }
  // 12 ảnh (2 ảnh đặc biệt rồi 10 bé tóc tím) lần lượt bay từ ngoài màn hình vào đúng chỗ, theo thứ tự từ ảnh 1 tới ảnh 12
  function flyIn(){
    if(reduceMotion || !document.body.animate) return;
    var cards = [].slice.call(document.querySelectorAll('#s5 .special-card, #s5 .card'));   // đúng thứ tự trong trang
    var W = innerWidth, H = innerHeight, DUR = 1000, GAP = 380;
    cards.forEach(function(el, k){
      el.style.animation = 'none';
      var r = el.getBoundingClientRect(), rot = el.style.getPropertyValue('--rot') || '0deg';
      var cx = r.left + r.width/2, cy = r.top + r.height/2;
      // bay vào từ mép màn hình gần ảnh nhất theo hướng trái/phải (ảnh nằm nửa trái bay từ trái, nửa phải bay từ phải)
      var dx = cx < W/2 ? -(r.right + 60) : (W - r.left + 60), dy = (k % 2 ? -1 : 1) * Math.min(80, H*.08);
      var R = 'rotate(' + rot + ')', P = 'perspective(700px) ';
      if(el.classList.contains('special-card')){   // ảnh đặc biệt 1 và 2: cùng một animation gộp (lật 3D + xoay tít phóng to + nảy), ảnh 1 vào từ trái, ảnh 2 vào từ phải
        var d = el.classList.contains('sp2') ? -1 : 1;
        function F(x, ry, sc, rz){ return P + 'translateX(' + x + '%) rotateY(' + ry + 'deg) scale(' + sc + ') rotate(' + rz + ')'; }
        el.animate([{transform:F(-130*d, -110*d, .1, (240*d) + 'deg'), opacity:0, filter:'blur(8px)'},
                    {opacity:1, filter:'blur(0)', offset:.3},
                    {transform:F(-3*d, 14*d, 1.22, (-8*d) + 'deg'), opacity:1, offset:.7},
                    {transform:F(0, -5*d, .95, (3*d) + 'deg'), opacity:1, offset:.86},
                    {transform:F(0, 0, 1, rot), opacity:1, filter:'blur(0)'}],
                   {duration:1300, delay:k*GAP, easing:'cubic-bezier(.2,.8,.3,1)', fill:'backwards'});
        return;
      }
      el.animate([{transform:'translate('+dx+'px,'+dy+'px) rotate('+(dx < 0 ? -25 : 25)+'deg) scale(1.15)', opacity:0},
                  {opacity:1, offset:.15},
                  {transform:'translate(0,0) rotate('+rot+') scale(1.07)', opacity:1, offset:.82},
                  {transform:'translate(0,0) rotate('+rot+') scale(1)', opacity:1}],
                 {duration:DUR, delay:k*GAP, easing:'cubic-bezier(.2,.8,.3,1)', fill:'backwards'});
    });
    mapIn(cards.length * GAP + 350);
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
    buildMap();
  }
  $('lbClose').addEventListener('click', closeLb);
  $('lbPrev').addEventListener('click', function(){ openLb(lbIndex - 1); });
  $('lbNext').addEventListener('click', function(){ openLb(lbIndex + 1); });
  $('lb').addEventListener('click', function(e){ if(e.target.closest && e.target.closest('#lbImg,#lbPh,#lbDl,#lbPrev,#lbNext')) return; closeLb(); });
  document.addEventListener('keydown', function(e){
    if($('lb').classList.contains('hidden')) return;
    if(e.key === 'Escape') closeLb(); else if(e.key === 'ArrowLeft') openLb(lbIndex - 1); else if(e.key === 'ArrowRight') openLb(lbIndex + 1);
  });
  // Chuyển cảnh vào hang: lưới khối đá/deepslate rơi từ trên xuống phủ kín màn hình, che lúc dựng cảnh đào rồi vỡ ra để lộ hang
  function blockWipe(onCover){
    if(reduceMotion){ setTimeout(onCover, 1200); return function(){}; }
    var W = innerWidth, H = innerHeight, cols = LITE ? 8 : 14, size = Math.ceil(W / cols), rows = Math.ceil(H / size);
    var w = document.createElement('div'); w.className = 'dgw'; w.setAttribute('aria-hidden', 'true');
    w.style.setProperty('--c', cols); w.style.setProperty('--s', size + 'px');
    var maxIn = 0, half = Math.round(rows * .52);   // cùng cách chia tầng và khoáng sản như cảnh đào: ranh giới đá/deepslate loang lổ, có quặng
    for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++){
      var i = document.createElement('i'), d = r * 55 + Math.random() * 260;   // rơi từ hàng trên xuống, hơi lệch ngẫu nhiên
      i.style.backgroundImage = 'url(images/mc/' + strataTex(c, r, half) + '.png)';
      i.style.setProperty('--d', Math.round(d) + 'ms'); i.style.setProperty('--o', Math.round(Math.random() * 380) + 'ms');
      if(d > maxIn) maxIn = d;
      w.appendChild(i);
    }
    document.body.appendChild(w);
    var s4 = $('s4'); s4.classList.add('dg-shake');   // màn cuối rung nhẹ như đất sắp nứt
    var covered = maxIn + 260 + 120;
    setTimeout(function(){
      s4.classList.remove('dg-shake');
      onCover();                                         // dựng cảnh đào ngay dưới lớp khối đá
      setTimeout(function(){ w.classList.add('out'); setTimeout(function(){ w.remove(); }, 380 + 360); }, 250);
    }, covered);
  }
  $('giftBtn').addEventListener('click', function(){
    var b = this; if(b.disabled) return; b.disabled = true;
    musicTo(0, 1200);                      // 1) nhạc nhỏ dần + khối đá rơi phủ màn hình
    blockWipe(function(){
      var done = digScene(function(){        // 2) cảnh đào: giữ tay đào xong, nhạc thắng 5s, rồi cảnh hang mờ dần và album rõ dần
        var FADE_MS = 1600;
        var s4 = $('s4'); s4.style.visibility = 'hidden'; s4.style.display = 'none';
        buildAlbum(); var al = $('s5'); al.classList.remove('hidden'); al.scrollTop = 0;
        if(al.animate) al.animate([{opacity:0},{opacity:1}], {duration:FADE_MS, easing:'ease-in-out', fill:'backwards'});
        stopHearts(); flyIn();
        done(FADE_MS); setTimeout(function(){ burst(160); }, 500);
        musicTo(MUSIC_VOL, 2500);
      });
    });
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
    gift.classList.remove('rumble'); gift.classList.add('shake');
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
    var nHeart = 0, gap = LITE ? 230 : 65;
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
  // Chuỗi mở quà: roar → sonic charge → sonic boom → nghỉ 1s → HPBD + chữ
  btn.addEventListener('click', function(){
    if(btn.disabled) return;
    btn.disabled = true;
    endAmbient();
    var s1 = $('s1'), gift = $('gift');
    var simple = reduceMotion || !document.body.animate;
    var screenReady = false, soundReady = false;
    function begin(){
      if(!screenReady || !soundReady) return;
      warmMusic();
      if(music){
        routeMusic();
        music.muted = false; music.currentTime = 0;
        if(musicGain) musicGain.gain.value = 0; else music.volume = 0;
        music.play().catch(function(){});
        musicTo(MUSIC_VOL, 1500);
      }
      startIntro();
    }
    function toIntro(){ s1.classList.add('hidden'); $('s3').classList.remove('hidden'); scrollTo(0,0); screenReady = true; begin(); }
    if(!simple){ s1.classList.add('romance'); gift.classList.add('rumble'); }   // hộp quà rung trong lúc Warden gầm
    play('roar', function(){
      // nắp quà bật đúng lúc sonic boom nổ (cảnh mở nắp ở giây 0,7)
      if(!simple) setTimeout(function(){ romanticOpen(function(){ screenReady = true; begin(); }); }, (SFX.charge[1] - .7) * 1000);
      play('charge', function(){
        if(simple){ gift.classList.add('open'); burst(160); }
        play('boom', function(){
          setTimeout(function(){ soundReady = true; if(simple) toIntro(); else begin(); }, 1000);
        });
      });
    });
  });
  // Pháo hoa khớp tiếng: 0s launch (pháo bay lên) → 0,8s blast (nổ) → 1,4s largeblast (nổ lớn) → 2,4s twinkle (lấp lánh)
  //   Vẽ trên 1 canvas, tính theo đồng hồ thật nên máy yếu có rớt khung hình thì hình vẫn khớp tiếng
  function fireworks(x0, y0, t0){
    var ov = document.createElement('canvas'); ov.id = 'fw'; ov.setAttribute('aria-hidden','true');
    var W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, LITE ? 1.5 : 2);
    ov.width = W*dpr; ov.height = H*dpr; document.body.appendChild(ov);
    var g = ov.getContext('2d'); g.scale(dpr, dpr);
    var col = column(), X = function(f){ return col.x + col.w*f; };
    var R = Math.min(col.w*.46, H*.26);
    var cols = ['#ff5fa8','#ffd93d','#9ad7ff','#b69cff','#6ee7b7','#fff'];
    var cx = X(.5), cy = H*.3;
    var bursts = [];
    function add(at, x, y, n, radius, size, life, color){ bursts.push({at:at, x:x, y:y, n:n, r:radius, s:size, life:life, c:color}); }
    var N = LITE ? 18 : 28;
    add(.8, cx, cy, N, R*.75, 10, 1.1);
    add(1.4, cx, H*.38, N + 8, R, 12, 1.8);
    add(1.4, X(.3), H*.66, N, R*.55, 9, 1.5, '#ff5fa8');
    add(1.4, X(.7), H*.15, N, R*.55, 9, 1.5, '#ffd93d');
    var tw = [];
    for(var k = 0; k < (LITE ? 30 : 55); k++) tw.push({x:X(.03 + Math.random()*.94), y:Math.random()*H*.85, s:5 + Math.random()*6, d:2.4 + Math.random()*.7, life:.8 + Math.random()*.6, c:cols[k % cols.length]});
    function sq(x, y, s, c, al){ if(al <= 0) return; g.globalAlpha = Math.min(1, al); g.fillStyle = c; g.fillRect(x - s/2, y - s/2, s, s); }
    function ease(p){ return 1 - Math.pow(1 - p, 3); }
    (function frame(){
      if(!ov.parentNode) return;
      var t = (performance.now() - t0)/1000;
      g.globalAlpha = 1; g.clearRect(0, 0, W, H);
      g.globalAlpha = Math.max(0, Math.min(.92, t*2)); g.fillStyle = '#2b2140'; g.fillRect(0, 0, W, H);
      if(t >= 0 && t < .8){
        for(var j = 0; j < 7; j++){
          var p = ease(Math.max(0, t - j*.03)/.8);
          sq(x0 + (cx - x0)*p, y0 + (cy - y0)*p, 13 - j*1.5, j ? '#ffd93d' : '#fff', 1 - j*.12);
        }
      }
      bursts.forEach(function(b){
        var p = (t - b.at)/b.life; if(p < 0 || p > 1) return;
        var q = ease(Math.min(1, p/.7)), drop = 80*p*p, al = p < .55 ? 1 : (1 - p)/.45;
        for(var i = 0; i < b.n; i++){
          var an = i/b.n*6.2832, r = b.r*(i % 2 ? 1 : .65), c = b.c || cols[i % cols.length];
          sq(b.x + Math.cos(an)*r*q, b.y + Math.sin(an)*r*q + drop, b.s*(1.2 - p*.6), c, al);
          sq(b.x + Math.cos(an)*r*q*.82, b.y + Math.sin(an)*r*q*.82 + drop, b.s*.5, c, al*.45);   // đuôi sáng
        }
      });
      tw.forEach(function(w){
        var p = (t - w.d)/w.life; if(p < 0 || p > 1) return;
        var al = Math.sin(p*3.1416) * (.65 + .35*Math.cos(p*25));
        sq(w.x, w.y, w.s, w.c, al); sq(w.x, w.y, w.s*2.6, w.c, al*.2);
      });
      requestAnimationFrame(frame);
    })();
    return ov;
  }
  $('boom').addEventListener('click', function(){
    var b = $('boom'); if(b.disabled) return; b.disabled = true;
    var r = b.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height/2;
    clearHint(); $('s3').classList.add('fwhide');
    musicTo(MUSIC_VOL*.35, 300);       // hạ nhạc cho nghe rõ pháo
    // hẹn cả 4 tiếng ngay trong cú chạm, trên đồng hồ âm thanh, nên không bị trễ khi máy lag
    var lead = .08, lat = actx ? (actx.outputLatency || actx.baseLatency || 0) : 0;
    play('launch', null, lead); play('blast', null, lead + .8); play('largeblast', null, lead + 1.4); play('twinkle', null, lead + 2.4);
    var ov = reduceMotion ? null : fireworks(x, y, performance.now() + (lead + Math.min(lat, .25))*1000);
    setTimeout(function(){
      heartWipe(innerWidth/2, innerHeight*.34, function(){
        if(ov) ov.remove();
        $('s3').classList.add('hidden');
        var s2 = $('s2'); s2.classList.remove('hidden'); s2.classList.add('entering');
        scrollTo(0,0); startChat(); musicTo(MUSIC_VOL*CHAT_VOL, 1500);
      }, {sparks:true});
    }, 3200);
  });
})();

(function(){
  function inField(e){ var t = e.target; return t && t.closest && t.closest('input,textarea'); }
  document.addEventListener('selectstart', function(e){ if(!inField(e)) e.preventDefault(); });
  document.addEventListener('dragstart', function(e){ if(!inField(e)) e.preventDefault(); });
  document.addEventListener('dblclick', function(e){ if(!inField(e)){ var sel = window.getSelection && getSelection(); if(sel && sel.removeAllRanges) sel.removeAllRanges(); } });
})();
