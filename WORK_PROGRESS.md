# WORK_PROGRESS.md — tiến độ phiên làm việc này

## Yêu cầu đã nhận
1. Sửa cơ chế chuyển chữ (chờ 0,5s, bỏ qua click sớm, chỉ chuyển 1 đoạn/click, tự chuyển sau 5s, timer không trùng).
2. Mở rộng album từ 10 lên 12 vị trí (10 ảnh cũ + 2 placeholder nổi bật phía trên).
3. Không phá chức năng cũ.
4. Kiểm thử bằng Playwright, chạy test có sẵn trong `dev/`.
5. Chống mất tiến độ: backup, WORK_PROGRESS.md, HANDOFF.md, đóng gói khi cần.

## Trạng thái: ĐÃ HOÀN THÀNH TOÀN BỘ, ĐÃ KIỂM THỬ THỰC TẾ

### File đã sửa
- `js/main.js`:
  - Thêm cơ chế cổng thời gian chung `SEG_GATE=500` (ms chờ trước khi nhận click) và `SEG_AUTO=5000` (ms tự động chuyển nếu không bấm).
  - `startIntro()` (màn s3, 4 lời đầu): viết lại `show()`/`advance(forced)` — mỗi đoạn có `readyAt` (mốc hết giờ chờ) và `autoT` (timer tự chuyển 5s). Click trước `readyAt` bị bỏ qua (không hủy timer, không tính là đã chuyển). Click hợp lệ hoặc auto-timer gọi `advance()`, bên trong đặt `waiting=false` ngay để chặn spam chuyển nhiều đoạn, hủy timer cũ (`clearAuto()`) rồi mới set lại khi đoạn tiếp theo hiện ra.
  - Outro (màn s4, GSAP `addPause`): `outroRest()`/`outroNext(forced)` áp dụng đúng cơ chế y hệt (biến module-level `outroReadyAt`, `outroAutoT`). `replay()` cũng hủy `outroAutoT` khi chạy lại timeline.
  - Các nơi gọi `outroNext()` (click toàn trang, phím Enter/Space) đổi thành `outroNext(false)` cho rõ ràng (hành vi không đổi, forced chỉ dùng cho auto-timer).
  - Không đổi logic chat (`s2`) và chuyển cảnh `heartWipe` — đúng yêu cầu "giữ nguyên logic chuyển màn hình cũ".
  - Thêm mảng `SPECIAL` (2 placeholder, `src:null`) và hàm `buildSpecial()` dựng 2 ô đặc biệt vào `#albumSpecial` (gọi từ `buildAlbum()` trước khi dựng 10 ảnh cũ). Khi có ảnh thật, chỉ cần đổi `src: 'images/...'` trong mảng `SPECIAL` — tự động hiện ảnh thay placeholder (không cần sửa logic khác). Mảng `ALBUM`/`hdSrc`/`albumFile`/`openLb` (10 ảnh + lightbox + tải PNG) giữ nguyên 100%, không đụng tới.
- `index.html`: thêm `<div class="album-special" id="albumSpecial"></div>` ngay trên `#albumGrid` trong `#s5`.
- `css/style.css`: thêm khối CSS `.album-special`, `.special-card`, `.special-ph`, hiệu ứng `specialGlow` (viền đứt nét màu hồng + sáng nhấp nháy nhẹ, tôn trọng `prefers-reduced-motion`) để 2 ô đặc biệt nổi bật hơn 10 ảnh thường.

### Việc đã hoàn thành & đã kiểm thử thật (không chỉ chạy script có sẵn, có viết thêm test riêng)
- Chạy `dev/e2e_test.py` (toàn luồng: khóa → intro → chat → thông báo → outro → album → tải 10 ảnh .png) — **0 lỗi JS, 0 request lỗi**, tải đủ 10 ảnh.
- Chạy `dev/outro_timing_test.py` — các mốc hiện chữ/thỏ/bánh/lời chúc/nút quà ở màn cuối vẫn đúng thứ tự, không lỗi JS.
- Viết thêm `dev/segment_timer_test.py` (test riêng cho yêu cầu #1), chạy thật bằng Playwright + đồng hồ giả, cả 7 assertion đều PASS:
  1. Đoạn chữ đầu hiện đúng nội dung.
  2. Click trong 0,5s đầu bị bỏ qua, chữ không đổi.
  3. Click hợp lệ (sau 0,5s) chuyển đúng 1 đoạn.
  4. Spam click liên tiếp ngay sau khi vừa chuyển không nhảy quá 1 đoạn.
  5. Không bấm trong 5s thì tự động chuyển đoạn tiếp theo.
  6. Chuyển tới đoạn cuối cùng → nút "BẮN PHÁO GIẤY" hiện đúng lúc.
  7. Không có lỗi JS trong suốt quá trình.
- Kiểm tra album 12 vị trí bằng Playwright (viewport điện thoại 390×780 và desktop 1280×900, có chụp ảnh màn hình xem bằng mắt):
  - `#albumSpecial` có đúng 2 `.special-card` (placeholder), `#albumGrid` vẫn có đúng 10 `.card` ảnh cũ (dữ liệu không mất).
  - Bấm vào ảnh thường vẫn mở lightbox đúng ảnh, nút "Tải ảnh này (.png)" vẫn có.
  - Bấm vào placeholder không gây lỗi, không điều hướng linh tinh (đã `preventDefault`).
  - Giao diện desktop và mobile đều hiển thị cân đối, không vỡ layout (xem ảnh chụp đã lưu trong quá trình làm, không đính kèm vào repo).
- Toàn bộ chức năng cũ (đếm ngược, mở khóa, chuyển cảnh heartWipe, chat, thông báo điện thoại, confetti, âm thanh ping, GSAP outro, tải album) chạy xuyên suốt không lỗi trong e2e test ở trên.

### Việc còn thiếu / lưu ý cho người kế tiếp (nếu có)
- Không còn việc nào dang dở theo yêu cầu đã giao trong phiên này.
- 2 ảnh đặc biệt vẫn là placeholder (chưa có ảnh thật) — đúng như yêu cầu "thêm 2 placeholder dành cho 2 ảnh đặc biệt chưa có". Khi có ảnh thật: mở `js/main.js`, tìm biến `SPECIAL` (gần định nghĩa `ALBUM`), đổi `src:null` thành đường dẫn ảnh thật (vd đặt ảnh vào `images/` rồi `src:'images/special1.jpg'`).
- Vẫn **chưa từng thử trên điện thoại thật** (chỉ giả lập bằng Playwright + DevTools viewport), giống trạng thái đã ghi từ trước trong HANDOFF.md.
- Các ý tưởng ở mục "Ý tưởng người dùng chưa chọn" trong HANDOFF.md vẫn chưa làm (không nằm trong yêu cầu lần này).

### Lỗi hiện tại
- Không có lỗi JS hay request lỗi nào được phát hiện qua toàn bộ các lần kiểm thử ở trên.

## Phiên tiếp theo: album vừa 1 màn hình (HOÀN THÀNH)
- Backup: /home/claude/backup_before_edit_* (ngoài dự án).
- Sửa: `css/style.css` (khối album), thêm `dev/album_fit_test.py`, cập nhật `HANDOFF.md`.
- Test: album_fit_test 10 kích thước PASS; e2e (tải 10 PNG) ổn; segment_timer_test PASS; outro_timing_test ổn; lightbox mở đúng, bấm placeholder không lỗi.
- Không có file prompt cũ để xóa. Không cần PROJECT_HANDOFF.zip vì đã xong.

## Lượt 4 yêu cầu (nút pháo, khóa chat 0,5s, zoom ảnh, chuyển chữ intro): HOÀN THÀNH
Test: chat_gate_test PASS, album_fit_test PASS (kèm animation + placeholder), e2e_test ổn, segment_timer_test PASS. Chưa chạy outro_timing_test sau lượt này.
