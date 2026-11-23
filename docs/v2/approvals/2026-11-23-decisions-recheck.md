# Approvals — recheck DECISIONS.md sau lượt sửa của Codex và owner (2026-11-23)

Nguồn: [DECISIONS.md](../test/DECISIONS.md) (11:29) · [Codex reply 02](../exchange/codex/2026-11-23-02-decisions-reply.md) · [review Claude 03](../exchange/claude/2026-11-23-03-decisions-recheck.md) · [VT-01–VT-18](2026-11-23-v2-test-review.md)

Cách dùng: tick `[x]` để duyệt Pick. Muốn khác thì sửa Pick rồi tick. Pick là đề xuất của Claude.

## Làm rõ luật (chặn code)

- [x] **DR-01 · Echo và hoàn XP.** UT mới: câu gốc đúng thì hoàn khoản đã trừ; Echo đúng thì nhận thưởng dựa trên base. Dòng VT-09 trong "Đã chốt" vẫn ghi +18 trong một lần. Pick: câu gốc đúng → +5 (hoàn, thay XP thường); Echo đúng → +13 (50% base) cộng vào XP của câu gốc. Tổng vẫn là 18 nhưng chia làm hai sự kiện. Note:
- [x] **DR-02 · Pending XP khi chạm sàn 0.** Pick: pending = số XP thực sự bị trừ. Ví dụ câu có 2 XP, sai trừ 5 → mất 2, pending 2. Note:
- [x] **DR-03 · Poke và "normal attack".** UT ghi poke là damage normal (qua shield, gây chết được) nhưng bỏ qua guard/parry, trong khi parry "chỉ áp đòn normal". Pick: tách thành hai tính chất: *loại damage* = normal (shield, cứu sống, có thể gây chết) và *né/đỡ* = không áp guard/parry. Note:
- [x] **DR-04 · Vulnerable lên poke.** Poke cố định 0.5 HP. Nếu player bị Vulnerable thì sao? Pick: poke luôn là 0.5, không nhân hệ số nào. Note: 
- [x] **DR-05 · Thứ tự công thức.** VT-02 nói Vulnerable tính cuối, VT-13 nói guard/parry → shield → HP. Codex hỏi nhưng UT chưa trả lời thẳng. Pick: `base × guard × Vulnerable` → làm tròn lên nửa tim → trừ shield → HP → cứu sống. Note:
- [x] **DR-06 · Đòn một hit áp Stun/Vulnerable.** Opening gây 2 (không ×2), còn QTE hit 2 thì được ×2. Pick: với action một hit, damage tính trước rồi mới áp debuff; action nhiều hit thì các hit sau hưởng debuff. Note:
- [x] **DR-07 · Stun của opening và tụ lực.** Opening có Stun T1–T3 không (VT-02 chỉ kéo dài Vulnerable)? Boss đang Stun có được bắt đầu tụ lực ở cuối T3 không? Pick: Stun opening giữ 2 lượt (T1–T2), chỉ Vulnerable kéo tới T3; boss hết Stun thì được tụ lực bình thường. Note:
- [x] **DR-08 · Đơn vị đếm Vulnerable.** UT Rage dùng "stack", mỗi lượt mất 1 stack. Pick: mọi debuff có thời hạn dùng stack = số lượt còn lại, tính cả lượt áp dụng. Stack cộng dồn, không có trần trong bản test. Note:

## Nguồn câu hỏi

- [x] **DR-09 · Lấy câu từ freeCodeCamp.** UT mới viết "crawl freecodecamp python certificate test as example", trong khi SCOPE.md ghi "soạn câu hỏi riêng" và A-3 yêu cầu kiểm tra quyền sử dụng. Pick: chỉ dùng freeCodeCamp để lấy danh sách chủ đề và độ khó; không crawl hay chép nguyên câu. Kiểm giấy phép trước, và ghi CREDITS.md nếu chuyển thể nội dung. Note:

## Dọn tài liệu

- [x] **DR-10 · Tiêu đề nhóm.** Mọi mục trong "Owner đã ghi hướng, chưa tick" và "Còn mở" giờ đều `[x]` và có UT. Pick: gộp hết vào "Đã chốt", xóa câu hỏi đã có câu trả lời (ví dụ VT-03 "Cần xác nhận…"), sửa dòng R-06–R-08 thành "QTE đúng: Stun T8–T9 (gồm Vulnerable)". Note:
- [x] **DR-11 · Đồng bộ ô tick.** VT-01/03/04/05/07 đã `[x]` trong DECISIONS.md nhưng vẫn `[ ]` trong approval VT. Pick: anh tick trong file approval VT, hoặc ghi một dòng ở đó rằng DECISIONS.md mới là nguồn. Note:
- [x] **DR-12 · Mở rộng "Cần đồng bộ sau khi chốt".** Pick: thêm các mục sau.
  - **COMBAT.md:** Stun do QTE kéo dài T8–T9; địch bị Stun thì bỏ lượt và không có câu hỏi; poke cố định 0.5 qua shield; mô hình stack; Rage CD 9, cần câu đúng.
  - **PROGRESSION.md:** hoàn XP và thưởng Echo là hai sự kiện; pending XP trên thanh XP; câu sai được ghi vào Grimoire.
  - **SCOPE.md:** nguồn câu hỏi theo DR-09.

  Note:

## Để playtest

- [x] **DR-13 · Cân bằng Rage.** Rage ở T3 cho 5 stack, nên các lượt player T3, T5, T7 và counter đều được ×2. Cộng với opening và QTE, Vulnerable có thể phủ gần hết trận 11 lượt. Pick: giữ số hiện tại, theo dõi trong test mode. Note:
