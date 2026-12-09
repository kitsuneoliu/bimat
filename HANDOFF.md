# HANDOFF — Web chúc mừng sinh nhật Giang (18 tuổi)

Tài liệu cho AI/lập trình viên làm tiếp. Người dùng (tên **Nghĩa**, xưng "anh") làm trang này tặng **Giang** (xưng "em", biệt danh Mango Suor, hay vẽ commission, đang học lớp 12 chuẩn bị thi cuối cấp). Giọng cả trang: **khịa, cợt nhả nhưng thương**, tiếng Việt. Nội dung chat là nhóm 3 người (Nghĩa, Wemmbu, Egg Chan, hai YouTuber Minecraft) + Giang gửi sticker.

## Chạy và kiểm tra
- Trang tĩnh thuần HTML/CSS/JS, đưa thẳng lên GitHub Pages. Cần phục vụ qua http (`python3 -m http.server`); mở `file://` thì nút tải hàng loạt không chạy (chỉ hiện ghi chú).
- Mốc mở khóa: **0h00 ngày 13/12/2026 giờ Việt Nam** (`TARGET` đầu `js/main.js`). Thêm **`?test`** vào link để mở khóa ngay (có chuyển cảnh y như thật). **Không gửi link có `?test` cho Giang.**
- Kiểm thử đầu-cuối: `dev/e2e_test.py <url>` (Playwright + đồng hồ giả `page.clock`). Thư mục `dev/` chỉ để làm việc, không cần đưa lên GitHub. Lưu ý: CSS transition chạy giờ thật, còn setTimeout chạy giờ giả; muốn chụp ảnh giữa chuyển cảnh phải `wait_for_timeout` thật.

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
3. Bấm nút → `pixelWipe` (ô pixel quét chéo) → **s2 chat kiểu điện thoại** (khung cố định, cuộn trong khung, `entering` trượt lên). Chạm màn hình = bỏ qua "đang nhập" / sang tin kế. Ô nhắn tin **chỉ trang trí**: bấm Gửi không đăng gì, chỉ hiện toast.
4. Hết chat → thông báo kiểu điện thoại từ Nghĩa → bấm → `heartWipe` (tim pixel phình từ chỗ thông báo) → **s4 màn cuối** (GSAP timeline có `addPause` sau mỗi lời, **bấm mới chạy tiếp**, cũng có nhắc 3 giây). Cuối cùng hiện nút "Bấm để nhận món quà bất ngờ của Nghĩa".
5. Bấm nút → `pixelWipe` → **s5 album** 10 bé tóc tím + nút "Tải ảnh đẹp về" (tải tuần tự 10 PNG HD qua thẻ `<a download>`; chạm từng ảnh tải riêng).

## Nội dung chat (`RAW` trong js/main.js)
- `w`: `me`=Nghĩa, `wem`=Wemmbu, `egg`=Egg Chan, `giang`; `t`=lời; `s`=sticker gửi ngay sau.
- Quy tắc người dùng đặt: **câu có dấu chấm thì tách thành ô chat mới, không để dấu chấm** (builder `SCRIPT` tự tách ở ". "); mỗi sticker đúng **1 lần**; 8 sticker của Nghĩa (`sticker1..8`) gắn đúng câu người dùng chỉ định; Giang gửi 10 sticker `g_*` + `sticker9`, `sticker10` làm phản ứng (không còn kiểu Giang im lặng). `@All` và `@Egg Chan` được tô sáng.
- Lời của Wemmbu/Egg Chan là **do AI tự viết theo giọng nhân vật, không phải câu thật**; người dùng chưa cung cấp câu kinh điển thật (có comment TODO).
- Sticker 10 (`sticker10`) giữ nền trắng và hiện nhỏ (`STICKER_CLASS`). Muốn thêm sticker: bỏ file vào `stickers/`, khai kích thước trong `STICKER_DIM`, thêm dòng vào `RAW`.

## Đã tối ưu cho điện thoại (lượt gần nhất)
- Ảnh/nhạc: sticker PNG→WebP (1,77 MB→0,38 MB), 2 GIF→WebP động 360px (0,63 MB→0,13 MB), mp3 5,6 MB→2,7 MB.
- Tải lười: GSAP, ảnh màn cuối, bóng bay chỉ tải khi bắt đầu chat; sticker tải trước 4 tin; nhạc tải sẵn từ lúc mở khóa. Lúc mở trang chỉ ~55 KB (trước đó ~750 KB). Font Google nạp không chặn hiển thị.
- Bỏ 9 SVG phóng to 80 lần của màn cuối, thay bằng vòng tròn vẽ trên canvas; mây dùng `translate` thay `left`; bỏ `drop-shadow` ở tim lớn; một bộ đếm giờ tim duy nhất, tối đa 20 tim trên điện thoại (`LITE`), tạm dừng khi tab ẩn; số hạt pháo giấy giảm ~45% trên điện thoại; xóa 23 luật CSS thừa.
- `touch-action:manipulation`, chặn kéo-để-tải-lại, chặn bôi chọn chữ khi chạm nhanh; tôn trọng `prefers-reduced-motion`.

## Lưu ý/ràng buộc
- Tab trình duyệt đặt là "Bí mật" (giữ bí mật). Dòng phụ màn khóa: "Có một bất ngờ đang chờ bà".
- Không lưu/gửi dữ liệu nào về máy chủ; tin Giang gõ chỉ nằm trong ô nhập.
- Nhạc `HPBD.mp3` có thể vướng bản quyền khi public (người dùng đã biết).
- Ảnh Molang (tho.webp) và các sticker do người dùng cung cấp từ họa sĩ khác; người dùng tự chịu trách nhiệm xin phép đăng công khai.

## Ý tưởng người dùng chưa chọn (AI đã gợi ý)
Nút "Nhắn lại cho anh" mở Messenger/Zalo/Telegram; ảnh xem trước khi gửi link (Open Graph); thư thật lòng cuối album; giấy nợ tranh tải về; thổi nến 18 cây; mini game bắt tim; chạm tim đang bay nổ câu khịa; favicon trái tim.
