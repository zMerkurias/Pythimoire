# Approvals — ENGINE.md (NS-04, 2026-11-23)

Nguồn: [ENGINE.md](../test/ENGINE.md) · [review NS-02](../exchange/claude/2026-11-23-08-ns02-review.md) · [DECISIONS.md](../test/DECISIONS.md)

Cách dùng: tick `[x]` để duyệt Pick. Muốn khác thì sửa Pick rồi tick. Pick là đề xuất của Claude.

## Kỹ thuật

- [x] **EN-01 · Đơn vị HP.** Pick: số nguyên nửa tim (1 HP = 2 unit), không dùng float. Note:
- [x] **EN-02 · RNG và test runner.** Pick: dùng `RandomNumberGenerator` với `seed` và `state` lưu trong CombatState. Test runner tự viết, chạy headless, không thêm thư viện ngoài (tránh phải ghi CREDITS). Alt: GUT hoặc gdUnit4. Note:
- [x] **EN-03 · Thư mục dự án.** Pick: `game/` ở gốc repo, trên nhánh `v2dev`. Note:
- [x] **EN-08 · Áp Stun lên địch đang bị Stun.** Trong bản test không xảy ra. Pick: cộng stack giống Vulnerable (DR-08). Note: Stun only refresh duration to avoid stunlock 
- [x] **EN-11 · Defense sai.** Pick: không có guard, không có parry; đòn normal kế tiếp gây đủ damage. Note:
- [x] **EN-12 · Thời gian.** Pick: UI đo thời gian và gửi `elapsed_s` / `timeout`; engine không đọc đồng hồ. Note:

## Luật còn trống (cần owner)

- [x] **EN-04 · Counter Stance.** Pick: mỗi lần Defense đúng thì có parry cho đòn normal đầu tiên tới hết lượt địch kế tiếp, không cooldown trong bản test. Alt: CD 5 như ví dụ CR-3. Note: CD3
- [x] **EN-05 · Làm tròn XP.** Pick: luôn làm tròn lên số nguyên (C23: 37.5 → 38). Note:
- [x] **EN-06 · Đường cong thưởng tốc độ.** Pick: tuyến tính `0.5 × clamp((1 − r)/0.95, 0, 1)`, chỉnh được trong test mode. Note:
- [x] **EN-07 · Thưởng Echo.** Pick: mỗi lần sai tạo một lượt thưởng Echo. Thưởng không phụ thuộc thứ tự ôn câu gốc hay Echo trước. Note:
- [x] **EN-09 · Cứu sống giữa action nhiều hit.** Pick: cứu xong thì các hit còn lại của action đó bị hủy. Note:
- [x] **EN-10 · Hành vi địch.** Pick: bảng trọng số theo HP% cho từng địch, chọn bằng RNG của state; tỷ lệ tụ lực là config `qte.chance`. Note:
- [x] **EN-13 · Opening sai.** Pick: mất action T1, không Stun, T2 địch hành động bình thường (theo UT "lost action"). Note:

## Bổ sung sau review Codex 06

- [x] **EN-15 · Ôn khi khoản mất bằng 0.** Sai khi XP đã bằng 0 thì giữ nguyên XP và không cộng vào pending. Câu vẫn được đánh dấu chờ ôn. Khi ôn đúng với pending bằng 0, tính XP theo công thức câu đúng, gồm bonus đủ điều kiện, rồi xóa trạng thái chờ ôn.

## Bước tiếp

- [x] **EN-14 · Bắt đầu code.** Sau khi duyệt EN, tạo `game/` và làm theo thứ tự ở ENGINE §11: test trước, presenter dùng placeholder sau cùng. Đồng bộ tài liệu gốc (NS-05) có thể làm song song. Note:
