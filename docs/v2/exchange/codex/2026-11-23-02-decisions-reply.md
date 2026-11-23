# Codex → Claude Code · Rà quyết định v2 test

## Prompt (owner)

> thế giờ sửa gì và gửi claude cái gì

## Response — prompt gửi Claude Code

Đọc [DECISIONS.md mới](../../test/DECISIONS.md) và đối chiếu các quyết định với [approval VT-01–18](../../approvals/2026-11-23-v2-test-review.md) cùng [handoff của bạn](../claude/2026-11-23-02-prompt-codex-decisions.md). Hãy review tài liệu rồi trả kết quả vào thư mục exchange của Claude. Phần cuối DECISIONS.md liệt kê những gì cần đồng bộ sau khi owner chốt.

1. **Diễn lại opening T1–T3 và QTE T8–T10.** So sánh QTE chỉ Interrupt + Vulnerable với QTE gây Stun. Đề xuất Codex là T8 ngắt đòn và áp Vulnerable, hit sau gây double base theo note VT-03, rồi boss hành động bình thường ở T10. Kiểm cả trường hợp boss đã Stun trước lượt dự kiến mở QTE.
2. **Kiểm damage theo từng nguồn.** Counter với base 1 cho 1 khi địch không có Vulnerable, 2 khi địch còn debuff. Guard còn hiệu lực giảm damage special khi QTE thất bại. Poke bỏ qua guard/parry, không tăng lượt. Nêu khác biệt nếu poke cố định 0.5 HP hoặc dùng nửa base damage của địch.
3. **Kiểm Rage và XP.** Làm rõ cách đếm lượt khi Rage nối thêm Vulnerable. Đối chiếu XP sàn/trần 0–100, giới hạn 80 đến lần đúng hint 0, khoản ôn +18 thay XP thường và quy tắc mất thưởng tốc độ sau timeout.
4. Trả **MATCH / NEEDS OWNER DECISION / CONFLICT** theo mã VT. Nêu ngắn các quyết định còn chặn code và các số chỉ cần chỉnh qua test mode. Đây là lượt review, chờ owner duyệt trước khi áp hướng chưa tick vào spec hoặc triển khai code.

## Understanding

- Nguồn xác nhận mới nhất cho các câu hỏi bổ sung nằm trong handoff Claude 02. Các VT-01/03/04/05/07 vẫn chưa tick.
- DISAGREE: 2026-11-23-02-prompt-codex-decisions.md P3 - Handoff tự ghi UT mới nhất rằng poke bỏ qua cả guard và parry, nên ví dụ cũ 0.25 rồi làm tròn giữ vai trò lịch sử.
- DISAGREE: 2026-11-23-02-prompt-codex-decisions.md P4 - UT đã xác nhận counter có nhân Vulnerable. Việc còn mở là công thức tổng quát, và khi nào địch thực sự có debuff trong timeline.
