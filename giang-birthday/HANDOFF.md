# HANDOFF — Web chúc mừng sinh nhật Giang (18 tuổi)

Tài liệu cho AI/lập trình viên làm tiếp. Người dùng (tên **Nghĩa**, xưng "anh") làm trang này tặng **Giang** (xưng "em", biệt danh Mango Suor, hay vẽ commission, đang học lớp 12 chuẩn bị thi cuối cấp). Giọng cả trang: **khịa, cợt nhả nhưng thương**, tiếng Việt. Nội dung chat là nhóm 3 người (Nghĩa, Wemmbu, Egg Chan, hai YouTuber Minecraft) + Giang gửi sticker.

## Chạy và kiểm tra
- Trang tĩnh thuần HTML/CSS/JS, đưa thẳng lên GitHub Pages. Cần phục vụ qua http (`python3 -m http.server`); mở `file://` thì nút tải hàng loạt không chạy (chỉ hiện ghi chú).
- Mốc mở khóa: **0h00 ngày 13/12/2026 giờ Việt Nam** (`TARGET` đầu `js/main.js`). Thêm **`?test`** vào link để mở khóa ngay (có chuyển cảnh y như thật). **Không gửi link có `?test` cho Giang.**
- Kiểm thử: `dev/e2e_test.py <url>` (cả luồng) và `dev/outro_timing_test.py <url>` (đo mốc hiện chữ ở màn cuối); dùng Playwright + đồng hồ giả `page.clock`. Nhớ `wait_for_timeout` thật sau khi bấm thông báo để GSAP (tải lười) kịp nạp. Thư mục `dev/` chỉ để làm việc, không cần đưa lên GitHub. Lưu ý: CSS transition chạy giờ thật, còn setTimeout chạy giờ giả; muốn chụp ảnh giữa chuyển cảnh phải `wait_for_timeout` thật.

## Cấu trúc
```
index.html          khung trang (markup các màn s1..s5, #notif, #tapHint)
css/style.css       toàn bộ giao diện (không còn luật thừa)
js/main.js          toàn bộ logic, một IIFE, đọc từ trên xuống
js/gsap.min.js      GSAP 3.11.5 (tải lười, chỉ khi vào màn cuối; có dự phòng cdnjs rồi màn tĩnh)
audio/HPBD.mp3      nhạc nền (đã nén 96 kbps, ~2.7 MB)
images/             tho.webp, cake.webp (WebP động), ballon1-3.svg; tùy chọn: wemmbu.png / eggchan.png (chưa có, tự ẩn nếu thiếu)
stickers/           *.webp dùng trong chat; stickers/hd/g_*.png là 10 ảnh gốc 1280px để tải về
dev/                e2e_test.py
```

## Luồng màn hình
1. **s1 khóa** (nền Minecraft): "? ? ?", khối "?", đồng hồ đếm ngược, nút xám. Hết giờ → đồng hồ đứng ở `00:00:00:00` ~1,2 s → nền Minecraft mờ sang **nền hồng + tim** (`body.love`), màn hiện tại mờ, màn mới (hộp quà trước tim đập) hiện. Vào link sau 0h cũng chạy đúng chuyển cảnh này (không nhảy thẳng).
2. Bấm quà → nhạc phát (Audio đã `preload` từ lúc mở khóa) → **s3 intro**: 4 lời, **bấm mới sang lời tiếp**; sau 3 giây không bấm hiện khung vàng nhắc (`#tapHint`) → nút "BẮN PHÁO GIẤY".
3. Bấm nút → `heartWipe` (trái tim pixel phình ra từ chính nút, kèm 12 tim nhỏ bắn tung tóe, rồi tan ra) → **s2 chat kiểu điện thoại** (khung cố định, cuộn trong khung, `entering` trượt lên). Chạm màn hình = bỏ qua "đang nhập" / sang tin kế. Ô nhắn tin **chỉ trang trí**: bấm Gửi không đăng gì, chỉ hiện toast.
4. Hết chat → thông báo kiểu điện thoại từ Nghĩa → bấm → `heartWipe` (tim pixel phình từ chỗ thông báo) → **s4 màn cuối** (GSAP timeline có `addPause` sau mỗi lời, **bấm mới chạy tiếp** ở 5 lời đầu, cũng có nhắc 3 giây). Sau lời thứ 5 mọi thứ **tự chạy không cần bấm**: Happy Birthday → bong bóng bay → ~2,5 s sau thỏ + bánh + lời chúc tự hiện → ~2,5 s sau "Được rồi, giờ nhắn lại cho anh..." tự hiện → nút quà. Cuối cùng hiện nút "Bấm để nhận món quà bất ngờ của Nghĩa".
5. Bấm nút → `heartWipe` với `{beat:true, sparks:true, color:'#ff3d8b'}` (tim đập hai nhịp rồi nở ra) → **s5 album** 10 bé tóc tím. Chạm ảnh → **lightbox** (`#lb`) xem to bản PNG HD, có nút "Tải ảnh này (.png)", mũi tên trước/sau, và nhắc "nhấn giữ để lưu". Nút "Tải ảnh đẹp về" tải tuần tự 10 PNG HD qua `<a download>` (kiểm tra HEAD trước; thiếu file thì báo đưa `stickers/hd` lên GitHub). Biến `RESTRICTED` (không phải http(s), origin 'null' hoặc đang trong iframe/bản xem trước) → **không thử tải**, chỉ hiện ô ghi chú viền đậm (`.album-note.warn`) giải thích, vì trình duyệt chặn tải ở các chỗ đó.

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

## PROMPT CHO AI TIẾP THEO
Bạn đang tiếp quản dự án web chúc mừng sinh nhật tĩnh (HTML/CSS/JS, thư mục này). Đọc hết HANDOFF.md trước khi làm gì. Người dùng nói tiếng Việt, xưng "tôi", gọi bạn là "bạn"; luôn trả lời bằng tiếng Việt, ngắn gọn, nêu rõ cái gì đã thử và cái gì chưa thử (đặc biệt: chưa thử trên điện thoại thật). Chỉ sửa đúng cái người dùng yêu cầu. Không đổi lời chat, thứ tự sticker, tiêu đề tab "Bí mật" nếu không được bảo. Mọi chỉnh sửa phải kiểm thử bằng Playwright qua `python3 -m http.server` (đồng hồ giả `page.clock`; CSS transition chạy giờ thật), chụp ảnh để xem, cập nhật HANDOFF.md, rồi đóng gói lại `giang-birthday.zip` ở thư mục cha và đặt HANDOFF.md cạnh nó. Nếu sắp hết token: dừng tính năng mới, cập nhật HANDOFF.md, nén zip, xác nhận file tồn tại rồi mới báo.
