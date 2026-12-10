# HANDOFF — Web chúc mừng sinh nhật Giang (18 tuổi)

Tài liệu cho AI/lập trình viên làm tiếp. Người dùng (tên **Nghĩa**, xưng "anh") làm trang này tặng **Giang** (xưng "em", biệt danh Mango Suor, hay vẽ commission, đang học lớp 12 chuẩn bị thi cuối cấp). Giọng cả trang: **khịa, cợt nhả nhưng thương**, tiếng Việt. Nội dung chat là nhóm 3 người (Nghĩa, Wemmbu, Egg Chan, hai YouTuber Minecraft) + Giang gửi sticker.

## Chạy và kiểm tra
- Trang tĩnh thuần HTML/CSS/JS, đưa thẳng lên GitHub Pages. Cần phục vụ qua http (`python3 -m http.server`); mở `file://` thì nút tải hàng loạt không chạy (chỉ hiện ghi chú).
- Mốc mở khóa: **0h00 ngày 13/12/2026 giờ Việt Nam** (`TARGET` đầu `js/main.js`). Thêm **`?test`** vào link để mở khóa ngay (có chuyển cảnh y như thật). **Không gửi link có `?test` cho Giang.**
- Kiểm thử: `dev/e2e_test.py <url>` (cả luồng), `dev/outro_timing_test.py <url>` (đo mốc hiện chữ ở màn cuối) và `dev/segment_timer_test.py <url>` (test riêng cơ chế chờ 0,5s/tự chuyển 5s của chữ intro, xem mục bên dưới); dùng Playwright + đồng hồ giả `page.clock`. Nhớ `wait_for_timeout` thật sau khi bấm thông báo để GSAP (tải lười) kịp nạp. Thư mục `dev/` chỉ để làm việc, không cần đưa lên GitHub. Lưu ý: CSS transition chạy giờ thật, còn setTimeout chạy giờ giả; muốn chụp ảnh giữa chuyển cảnh phải `wait_for_timeout` thật.
- **Bẫy khi viết test cho cơ chế chuyển chữ mới**: sau khi click hợp lệ, phải `page.clock.run_for(...)` đủ cho `setTimeout(show, 550)` (và thêm 900ms nữa nếu là đoạn cuối cùng trước khi nút hiện) thì chữ mới đổi — click xong đánh giá DOM ngay sẽ luôn thấy "chưa đổi" dù logic đúng. Xem `dev/segment_timer_test.py` để có khoảng `run_for` an toàn.

## Cấu trúc
```
index.html          khung trang (markup các màn s1..s5, #notif, #tapHint)
css/style.css       toàn bộ giao diện (không còn luật thừa)
js/main.js          toàn bộ logic, một IIFE, đọc từ trên xuống
js/gsap.min.js      GSAP 3.11.5 (tải lười, chỉ khi vào màn cuối; có dự phòng cdnjs rồi màn tĩnh)
audio/HPBD.mp3      nhạc nền (đã nén 96 kbps, ~2.7 MB)
images/             tho.webp, cake.webp (WebP động), ballon1-3.svg; tùy chọn: wemmbu.png / eggchan.png (chưa có, tự ẩn nếu thiếu)
stickers/           *.webp dùng trong chat; stickers/hd/g_*.png là 10 ảnh gốc 1280px để tải về
dev/                e2e_test.py, outro_timing_test.py, segment_timer_test.py
```

## Luồng màn hình
1. **s1 khóa** (nền Minecraft): "? ? ?", khối "?", đồng hồ đếm ngược, nút xám. Hết giờ → đồng hồ đứng ở `00:00:00:00` ~1,2 s → nền Minecraft mờ sang **nền hồng + tim** (`body.love`), màn hiện tại mờ, màn mới (hộp quà trước tim đập) hiện. Vào link sau 0h cũng chạy đúng chuyển cảnh này (không nhảy thẳng).
2. Bấm quà → nhạc phát (Audio đã `preload` từ lúc mở khóa) → **s3 intro**: 4 lời, **bấm mới sang lời tiếp**; sau 3 giây không bấm hiện khung vàng nhắc (`#tapHint`) → nút "BẮN PHÁO GIẤY". Mỗi lời có cơ chế: **chờ 0,5s đầu không nhận click** (click sớm bị bỏ qua, không hủy đồng hồ), **click hợp lệ chuyển đúng 1 lời rồi khóa lại** tới khi lời mới hiện ra, và **sau 5 giây không bấm thì tự động chuyển** sang lời tiếp (hằng số `SEG_GATE`/`SEG_AUTO` đầu hàm `startIntro`). Cùng cơ chế này áp dụng cho các điểm dừng ở màn cuối (mục 4).
3. Bấm nút → `heartWipe` (trái tim pixel phình ra từ chính nút, kèm 12 tim nhỏ bắn tung tóe, rồi tan ra) → **s2 chat kiểu điện thoại** (khung cố định, cuộn trong khung, `entering` trượt lên). Chạm màn hình = bỏ qua "đang nhập" / sang tin kế. Ô nhắn tin **chỉ trang trí**: bấm Gửi không đăng gì, chỉ hiện toast.
4. Hết chat → thông báo kiểu điện thoại từ Nghĩa → bấm → `heartWipe` (tim pixel phình từ chỗ thông báo) → **s4 màn cuối** (GSAP timeline có `addPause` sau mỗi lời, **bấm mới chạy tiếp** ở 5 lời đầu, cũng có nhắc 3 giây, cùng cơ chế chờ 0,5s/tự chuyển 5s như intro — `outroRest`/`outroNext`). Sau lời thứ 5 mọi thứ **tự chạy không cần bấm**: Happy Birthday → bong bóng bay → ~2,5 s sau thỏ + bánh + lời chúc tự hiện → ~2,5 s sau "Được rồi, giờ nhắn lại cho anh..." tự hiện → nút quà. Cuối cùng hiện nút "Bấm để nhận món quà bất ngờ của Nghĩa".
5. Bấm nút → `heartWipe` với `{beat:true, sparks:true, color:'#ff3d8b'}` (tim đập hai nhịp rồi nở ra) → **s5 album**: 2 ô "Ảnh đặc biệt" nổi bật (viền đứt nét hồng, sáng nhấp nháy nhẹ) trong `#albumSpecial` ngay phía trên, rồi tới 10 bé tóc tím cũ trong `#albumGrid` (không đổi thứ tự/dữ liệu). 2 ô đặc biệt hiện là placeholder (chưa có ảnh thật, bấm vào không làm gì); muốn thay ảnh thật chỉ cần sửa mảng `SPECIAL` trong `js/main.js` (đổi `src:null` thành đường dẫn ảnh). Chạm ảnh thường → **lightbox** (`#lb`) xem to bản PNG HD, có nút "Tải ảnh này (.png)", mũi tên trước/sau, và nhắc "nhấn giữ để lưu". Nút "Tải ảnh đẹp về" tải tuần tự 10 PNG HD qua `<a download>` (kiểm tra HEAD trước; thiếu file thì báo đưa `stickers/hd` lên GitHub) — không liên quan 2 ô đặc biệt. Biến `RESTRICTED` (không phải http(s), origin 'null' hoặc đang trong iframe/bản xem trước) → **không thử tải**, chỉ hiện ô ghi chú viền đậm (`.album-note.warn`) giải thích, vì trình duyệt chặn tải ở các chỗ đó.

## Nội dung chat (`RAW` trong js/main.js)
- `w`: `me`=Nghĩa, `wem`=Wemmbu, `egg`=Egg Chan, `giang`; `t`=lời; `s`=sticker gửi ngay sau.
- Quy tắc người dùng đặt: **câu có dấu chấm thì tách thành ô chat mới, không để dấu chấm** (builder `SCRIPT` tự tách ở ". "); mỗi sticker đúng **1 lần**; 8 sticker của Nghĩa (`sticker1..8`) gắn đúng câu người dùng chỉ định; Giang gửi 10 sticker `g_*` + `sticker9`, `sticker10` làm phản ứng (không còn kiểu Giang im lặng). `@All` và `@Egg Chan` được tô sáng.
- Lời của Wemmbu/Egg Chan là **do AI tự viết theo giọng nhân vật, không phải câu thật**; người dùng chưa cung cấp câu kinh điển thật (có comment TODO).
- Sticker 10 (`sticker10`) giữ nền trắng và hiện nhỏ (`STICKER_CLASS`). Muốn thêm sticker: bỏ file vào `stickers/`, khai kích thước trong `STICKER_DIM`, thêm dòng vào `RAW`.

## Đã tối ưu cho điện thoại (lượt gần nhất)
- Ảnh/nhạc: sticker PNG→WebP (1,77 MB→0,38 MB), 2 GIF→WebP động 360px (0,63 MB→0,13 MB), mp3 5,6 MB→2,7 MB.
- Tải lười: GSAP, ảnh màn cuối, bóng bay chỉ tải khi bắt đầu chat; sticker tải trước 4 tin; nhạc tải sẵn từ lúc mở khóa. Lúc mở trang chỉ ~55 KB (trước đó ~750 KB). Font Google nạp không chặn hiển thị.
- Lượt sửa mới nhất: nút "Bắn pháo giấy" và chữ intro có animation xuất hiện (`btnPop`/`btnRing`, `introIn`); chữ nhắc trong chat đổi thành "Chạm vào màn hình để xem tin nhắn tiếp theo" và hiện lại ở đáy màn hình; màn cuối bỏ điểm dừng sau lời chúc; album có lightbox và tải `.png`.
- Bỏ 9 SVG phóng to 80 lần của màn cuối, thay bằng vòng tròn vẽ trên canvas; mây dùng `translate` thay `left`; bỏ `drop-shadow` ở tim lớn; một bộ đếm giờ tim duy nhất, tối đa 20 tim trên điện thoại (`LITE`), tạm dừng khi tab ẩn; số hạt pháo giấy giảm ~45% trên điện thoại; xóa 23 luật CSS thừa.
- `touch-action:manipulation`, chặn kéo-để-tải-lại, chặn bôi chọn chữ khi chạm nhanh; tôn trọng `prefers-reduced-motion`.

## Bài học kỹ thuật (đừng lặp lại lỗi)
- **Đừng dùng `contain:layout`** (hay `transform`/`filter`/`will-change:transform`, hoặc animation có `fill-mode: both/forwards` trên transform) lên tổ tiên của phần tử `position:fixed` — nó biến tổ tiên thành khung tọa độ của phần tử fixed và bị cắt bởi `overflow:hidden`. Chữ nhắc `#skipHint` từng biến mất vì lý do này; giờ nó là con trực tiếp của `#s2`.
- Chạy qua `file://` thì thẻ `<a download>` bị trình duyệt bỏ qua và **chuyển hẳn sang ảnh** (mất trang): luôn kiểm tra `RESTRICTED` trước khi tải.
- GSAP tải lười nên ở bài thử có đồng hồ giả phải chờ thật vài trăm ms sau khi bấm thông báo.

## Lưu ý/ràng buộc
- Tab trình duyệt đặt là "Bí mật" (giữ bí mật). Dòng phụ màn khóa: "Có một bất ngờ đang chờ bà".
- Không lưu/gửi dữ liệu nào về máy chủ; tin Giang gõ chỉ nằm trong ô nhập.
- Nhạc `HPBD.mp3` có thể vướng bản quyền khi public (người dùng đã biết).
- Ảnh Molang (tho.webp) và các sticker do người dùng cung cấp từ họa sĩ khác; người dùng tự chịu trách nhiệm xin phép đăng công khai.

## Ý tưởng người dùng chưa chọn (AI đã gợi ý)
Nút "Nhắn lại cho anh" mở Messenger/Zalo/Telegram; ảnh xem trước khi gửi link (Open Graph); thư thật lòng cuối album; giấy nợ tranh tải về; thổi nến 18 cây; mini game bắt tim; chạm tim đang bay nổ câu khịa; favicon trái tim.

## Chuyển cảnh (đã đổi theo ý người dùng)
- Người dùng **không thích** chuyển cảnh "ô gạch pixel xếp chồng" nên đã **xóa hẳn** `pixelWipe`. Cả 3 chuyển cảnh giờ dùng một hàm `heartWipe(cx, cy, onCover, opts)` trong js/main.js: `opts.sparks` (tim nhỏ bắn ra), `opts.beat` (tim đập hai nhịp), `opts.color`. CSS: `.wipe`, `.hw`, `.spark`.
- Đã sửa luôn khối "Thông báo kiểu điện thoại" bị lặp hai lần trong main.js (lỗi từ lần patch cũ). Bài học: khi patch bằng `s.index(marker)` phải kiểm tra marker không xuất hiện nhiều lần (`s.count(marker)==1`).

## TRẠNG THÁI MỚI NHẤT (cập nhật cuối phiên)
- Mọi tính năng đã xong và đã kiểm thử (luồng đầy đủ qua `dev/e2e_test.py`: khóa → intro bấm → chat → thông báo → màn cuối → album → tải 10 ảnh .png; không lỗi JS).
- **Không còn việc dang dở.** Việc tiếp theo chỉ làm khi người dùng yêu cầu: các ý ở mục "Ý tưởng người dùng chưa chọn", hoặc chỉnh lời chat / thời gian / màu.
- Chưa từng thử trên điện thoại thật (chỉ giả lập 390×780 bằng Playwright).

### Lượt sửa mới nhất (phiên này)
- **Cơ chế chuyển chữ (intro `startIntro` và màn cuối `outroRest`/`outroNext`)**: thêm cổng chờ 0,5s đầu mỗi đoạn (click sớm bị bỏ qua, không hủy đồng hồ đang chạy), auto-chuyển sau 5 giây không bấm, click hợp lệ hủy đúng timer cũ và chỉ chuyển đúng 1 đoạn (không spam skip nhiều đoạn). Hằng số `SEG_GATE=500`, `SEG_AUTO=5000` khai báo ngay trước `startIntro`. Logic chuyển màn hình cũ (heartWipe, hiện nút BẮN PHÁO GIẤY, hiện `#giftBtn`...) giữ nguyên.
- **Album 10 → 12 vị trí**: thêm `#albumSpecial` (2 ô "Ảnh đặc biệt" placeholder, CSS viền đứt nét + glow nổi bật) phía trên `#albumGrid` (10 ảnh cũ, không đổi). Mảng `SPECIAL` trong `js/main.js` (`src:null`) — đổi `src` khi có ảnh thật là xong, không cần sửa logic khác. Lightbox và tải PNG hàng loạt (chỉ áp dụng cho 10 ảnh cũ) không đổi.
- Đã kiểm thử thật bằng Playwright: `dev/e2e_test.py`, `dev/outro_timing_test.py` (chạy lại, không lỗi JS), và test mới `dev/segment_timer_test.py` (7 assertion PASS, kiểm tra đúng cổng 0,5s/auto 5s/không spam). Album 12 vị trí đã kiểm tra bằng Playwright ở cả viewport điện thoại (390×780) và desktop (1280×900), có chụp ảnh xem bằng mắt — giao diện cân đối, không vỡ layout. Vẫn chưa thử trên điện thoại thật.

## PROMPT CHO AI TIẾP THEO
Bạn đang tiếp quản dự án web chúc mừng sinh nhật tĩnh (HTML/CSS/JS, thư mục này). Đọc hết HANDOFF.md trước khi làm gì. Người dùng nói tiếng Việt, xưng "tôi", gọi bạn là "bạn"; luôn trả lời bằng tiếng Việt, ngắn gọn, nêu rõ cái gì đã thử và cái gì chưa thử (đặc biệt: chưa thử trên điện thoại thật). Chỉ sửa đúng cái người dùng yêu cầu. Không đổi lời chat, thứ tự sticker, tiêu đề tab "Bí mật" nếu không được bảo. Mọi chỉnh sửa phải kiểm thử bằng Playwright qua `python3 -m http.server` (đồng hồ giả `page.clock`; CSS transition chạy giờ thật), chụp ảnh để xem, cập nhật HANDOFF.md, rồi đóng gói lại `giang-birthday.zip` ở thư mục cha và đặt HANDOFF.md cạnh nó. Nếu sắp hết token: dừng tính năng mới, cập nhật HANDOFF.md, nén zip, xác nhận file tồn tại rồi mới báo.

### Lượt sửa album vừa một màn hình
- Album (`#s5`) giờ là cột flex `100dvh`, `overflow:hidden`: không cuộn trang, không thanh cuộn riêng. Đầu trang + 2 ô đặc biệt (hàng riêng phía trên, cao ~28dvh, to hơn ảnh thường) + lưới 10 ảnh co theo phần còn lại (`flex:1`, ảnh `object-fit:contain`) + nút tải ở đáy (không còn sticky).
- Màn dọc: lưới 8 cột (mỗi ảnh span 2) x 3 hàng, ảnh 9-10 căn giữa; màn ngang (`min-aspect-ratio:1/1`): 5 cột x 2 hàng. Phụ đề ẩn khi cao <600px.
- Chỉ đổi CSS (khối "album quà"/"ô đặc biệt" trong `css/style.css`), không đổi JS/HTML. Lightbox, tải PNG, `SPECIAL` giữ nguyên.
- Đã kiểm thử Playwright: 10 kích thước (320x568 đến 1920x1080) đều đủ 12 ô trong khung nhìn, không cuộn, không lỗi JS; lightbox mở đúng; `e2e_test`, `segment_timer_test`, `outro_timing_test` chạy lại đều ổn. Chưa thử trên điện thoại thật.

### Lượt sửa: hiệu ứng + khóa chat + zoom ảnh
- Nút BẮN PHÁO GIẤY: `showBoom()` trong `js/main.js` thêm class `boom-grand` (CSS cuối `style.css`): bật nảy từ dưới lên, 2 vòng sóng xung kích, 18 mảnh lấp lánh, confetti, rồi nhấp nháy phát sáng liên tục.
- Chat (Nghĩa/Giang/Wemmbu/Egg Chan): biến `gateUntil` trong `startChat()`. Click trong 0,5s kể từ lúc tin mới xuất hiện hoặc từ lần skip trước bị bỏ qua; 1 click = đúng 1 tin. Test: `dev/chat_gate_test.py`. Các test cũ (`e2e`, `album_fit`, `outro_timing`) đã đổi nhịp click chat thành 520ms cho khớp.
- Xem ảnh: lightbox giờ có 12 mục (2 ô đặc biệt + 10 ảnh, mảng `lbItems`). Mở = ảnh phóng to từ ô nhỏ (FLIP bằng Web Animations), đóng (nút X, Esc, hoặc bấm bất cứ chỗ nào không phải ảnh / nút Tải / nút trước-sau) = thu nhỏ về đúng ô cũ. Placeholder cũng zoom (`#lbPh`, ẩn nút Tải). Ảnh đặc biệt thật (có `src`) tự có nút tải.
- Chữ intro: trước đây `@keyframes introIn` bị thiếu nên không có animation; đã thêm `introIn`/`introOut` (chữ cũ bay ra + mờ, chữ mới nảy vào từ hai phía).

### Lượt sửa: intro giống chữ kết thúc + không bôi đen
- Intro (`startIntro`): chữ mới chỉ nhận click sau khi bay vào xong (`INTRO_SETTLE` 750ms) rồi khóa thêm 0,5s; tự chuyển sau 5s tính từ lúc chữ hiện xong. Cùng nhịp với `outroRest`.
- Không bôi đen: CSS cuối `style.css` (`user-select:none` toàn trang, riêng `input,textarea` vẫn chọn/gõ được) + chặn `selectstart`/`dragstart` ở cuối `main.js`. Ảnh trong lightbox vẫn nhấn giữ để lưu được.
- `dev/segment_timer_test.py` đã đổi mốc thời gian và thêm kiểm tra bôi đen.


### Lượt sửa: cảnh mở quà lãng mạn 5 giây
- Bấm "BẤM ĐỂ MỞ QUÀ" ở s1 giờ chạy `romanticOpen()` (js/main.js, ngay trên handler `$('boom')`), dài `ROMANCE_MS = 5000`: hộp lắc (0s) → mở nắp + tia sáng + vòng sóng + pháo giấy (0,7s) → tim lớn trồi từ hộp bay vào giữa màn hình, tim nhỏ + lấp lánh bay ra (0,8-2,9s) → vòng tim xoay (1,9s) → "Gửi Giang / 18 tuổi rồi nè" (2,25s) → tim đập 2 nhịp rồi nở phủ kín (3,2-4,2s) → ánh sáng hồng trắng, đổi s1→s3 và `startIntro` (4,2s) → mờ dần (đến 5s).
- Dùng Web Animations API + overlay `#romance` (CSS cuối style.css, tiền tố `.rm-`), không phụ thuộc GSAP. `prefers-reduced-motion` dùng lại kiểu cũ (1,1s). Lưu ý: WAAPI chạy giờ thật, còn setTimeout chạy giờ giả nếu dùng `page.clock`; `dev/e2e_test.py` đang `run_for(1300)` sau khi bấm quà nên cần tăng lên ~5000 (hoặc test bằng giờ thật). Chưa thử trên điện thoại thật.
- Đồng bộ chuyển cảnh (đã đo bằng đồng hồ trong trang): tim nở phủ kín 3,0-4,0s; lớp `.rm-flash` (cùng màu nền hồng intro) phủ 3,6-4,0s rồi mờ dần tới 4,9s; đổi s1→s3 lúc 4,0s, `startIntro` lúc 4,05s nên chữ "Hi Giang" bật vào 4,1-4,7s ngay khi lớp hồng đang tan, không còn khoảng hồng trống. Chụp ảnh Playwright bị trễ nên đừng dựa vào mốc ảnh để đo thời gian.
- Sửa lần 2 (bỏ "bụp" hồng đậm→hồng nhạt): đã BỎ lớp `.rm-flash`. Tim hồng đậm phủ kín lúc 3,6s, đổi s1→s3 phía sau lúc đó, rồi chính trái tim mờ dần (opacity 1→0, 3,7→5,0s, ease-in-out) nên màu chuyển liền mạch sang nền hồng nhạt; `startIntro` lúc 4,15s, chữ bật vào lúc tim còn ~0,7→0,3 độ mờ. Vignette tối kết thúc trước 3,6s. Đã đo opacity trong trang: giảm đều, không nhảy.
- Sửa lần 3 (màu liền mạch thật sự): thay cách mờ tim bằng lớp `.rm-fill` (cùng gradient `#bgLove`, cùng tâm 50% 38%) mờ dần phủ lên cả cảnh từ 2,9s đến 3,9s (tim vẫn đang nở bên dưới), nên hồng đậm trôi sang hồng nhạt từ từ. Lúc 3,9s lớp này trùng khít nền intro nên gỡ overlay + đổi s1→s3 + `startIntro` là vô hình (đã so pixel: lệch ≤4/255 trước khi gỡ, về 0 khi gỡ). Chữ intro bật vào 3,95-4,6s trên nền hồng nhạt sạch.
- Căn lại màn s1 (khóa ↔ mở khóa cùng một trục pixel): markup s1 giờ chia 2 khung `.slot-head` (? ? ? + dòng phụ ↔ HAPPY BIRTHDAY GIANG 18) và `.slot-main` (ô đồng hồ + khối ? ↔ trái tim + hộp quà), xếp chồng bằng grid (`grid-area:1/1`). Phần đang ẩn dùng `visibility:hidden` (không còn `display:none`) nên khung luôn giữ nguyên kích thước ở cả hai trạng thái. Đã đo: head, main, nút, ghi chú trùng tọa độ ở 1920x1100, 390x780, 320x568; đáy trái tim trùng đáy khối ? (lệch ≤4px). Ô đồng hồ khi mở khóa chỉ ẩn, vẫn giữ chỗ (phía trên trái tim). Luật `#s1.romance > *:not(.slot-main)` thay cho `:not(.stage)`.
