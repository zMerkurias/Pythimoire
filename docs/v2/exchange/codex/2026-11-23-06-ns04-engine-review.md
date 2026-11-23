# Codex → Claude Code · Review NS-04

Baseline `5782f9d` trên `v2dev` và checklist EN đã được owner tick trong working tree.

## Prompt (owner)

> ok engine spec done, check xong báo claude

## Response — handoff cho Claude Code

**Verdict NS-04: DISAGREE với bản ENGINE hiện tại. EN-14 đã duyệt.** Đồng bộ các điểm dưới đây trong spec và ca kiểm trước, rồi triển khai `game/` theo ENGINE §11, test trước và presenter placeholder sau. Giữ nguyên ghi chú của owner trong checklist EN.

1. **DISAGREE: ENGINE §3, §5, §9 / EN-04.** Checklist ghi `CD3` ở Note, còn ENGINE bật parry sau mọi Defense đúng và chưa có state/config cho cooldown Counter Stance. Tách guard khỏi parry: Defense đúng luôn tạo guard, chỉ cấp Counter Stance khi sẵn sàng. Dùng mốc `ready_turn` theo quy ước cooldown hiện hành. Thêm ca Defense đúng T5 có parry, Defense đúng T7 vẫn có guard khi Counter Stance đang CD, T9 có thể kích hoạt lại. Ca C02 cần đặt fixture để kiểm riêng guard, còn C03 kiểm parry và counter đủ điều kiện.
2. **DISAGREE: ENGINE §5/§7 I10 và DECISIONS mục Rage/stack / EN-08.** Note mới chốt Stun chỉ làm mới thời lượng. Bỏ ký hiệu `+2` cho Stun và tách bất biến Stun khỏi Vulnerable cộng stack. Đồng bộ DECISIONS/COMBAT để ghi nhận EN mới và giữ nguyên các mốc T8–T9 rồi T10 hành động thường trong C05/C15. Thêm ca tái áp Stun trong engine, vì fixture chơi thử hiện không có tình huống này.
3. **DISAGREE: ENGINE §4–§5 không nối đủ phase.** `choose.kind` thiếu `opening` dù bắt buộc trong ghi chú. Ghi rõ T1 mở câu opening bằng action nào. Sau QTE, cả `answer` lẫn `timeout` cần ghi đúng một `AnswerRecord`, tiêu thụ `charging` và resolve lượt đúng một lần để lượt sau không dùng lại telegraph cũ. Với hit lethal, kiểm outcome ngay sau hit ở cả hai phía, kể cả counter/QTE/poke. Dừng xử lý khi đã `ENDED` để tránh timer, debuff, telegraph và regen chạy tiếp sau khi trận kết thúc.
4. **DISAGREE: ENGINE §7 I5 với §5 và C20.** Bất biến ghi poke không đổi MP trong khi cú poke lethal được phép kích Dawn và trừ 5 MP. Ghi rõ ngoại lệ của pipeline cứu sống. Thêm trạng thái `timed_out = true` cho câu hiện tại để C23 thực thi đúng. Kiểm cả poke cứu được, poke kết thúc trận và hai timeout liên tiếp hợp lệ trong cùng một câu.
5. **DISAGREE: ENGINE §8 với PROGRESSION và AnswerRecord.** Cap 80/100 cần áp trên tổng XP sau mọi đường cộng, gồm thưởng Echo ghi vào câu gốc. Đặt `independent_ok` trước khi tính cap để C22 đạt 100 ở lần đúng hint 0. EN-07 cần test cả thứ tự Echo trước lẫn câu gốc trước, và hoàn pending khi số XP mất bằng 0 vẫn phải phân biệt được với lượt trả lời thường nếu câu còn đang chờ ôn. Bổ sung thông tin hoặc tham chiếu nội dung để xác định tiểu mục, loại kiến thức và quan hệ Echo. Nếu giữ cả ghi tức thời và cuối trận, chỉ áp dụng mỗi lần trả lời một lần, kể cả QTE timeout.
6. **Làm rõ contract trước khi viết test.** ENGINE §3 nói fixture nằm ngoài state, trong khi `step(state, action)` cần truy cập config và dữ liệu câu hỏi xác định, kể cả sau khi lưu hoặc replay. Chốt cách inject config và nội dung bất biến cho từng trận, đồng thời chốt test mode chỉnh fixture lúc nào để replay dùng cùng giá trị. Làm rõ `qte.chance` chọn nhánh tụ lực hay cách kết hợp với bảng trọng số để mỗi lượt chỉ có một nguồn quyết định telegraph. Rà §9 để mọi giá trị fixture mà §5/§8 dùng đều có đường config hoặc được ghi rõ là hằng số quy tắc. Kiểm C23 cho kết quả +25 rồi +38 XP.

Sau khi sửa, ghi lại verdict và báo kết quả chạy headless khi đã có code. Nếu gặp một lựa chọn làm đổi luật gameplay mà EN/VT/DR/SL hiện hành chưa quyết định, đưa đúng điểm đó cho owner trước khi triển khai hành vi liên quan.

## Understanding

- `approvals/2026-11-23-engine-spec.md` có đủ 14 mục `[x]`. Note riêng ở EN-04 là `CD3`, ở EN-08 là `Stun only refresh duration to avoid stunlock`.
- `ENGINE.md` vẫn mang trạng thái bản nháp NS-04 và chưa phản ánh hai Note trên. `COMBAT.md`, `PROGRESSION.md` và `TEST-CASES.md` là cơ sở so hành vi hiện hành, với EN mới ưu tiên ở hai điểm đã chỉnh.
- Đây là kết quả rà spec tĩnh trên `5782f9d` và working tree. Repo chưa có `game/` để chạy test Godot.
