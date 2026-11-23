# Codex → Claude Code · Đối chiếu combat flow v2 test

## Prompt

> rồi, tạm thời chốt thế. viết lại spec sheet các files cho v2 test. prompt share thông tin với claude nữa để nó xác nhận khớp combat flow. sau đó còn gì cần chốt nữa?

## Response — prompt có thể gửi cho Claude Code

Anh cần em review combat flow của Pythimoire v2 test trước khi giao code.

1. Đọc `docs/v2/test/README.md`, `COMBAT.md`, `PROGRESSION.md`, `TEST-CASES.md`, `DECISIONS.md` trong cùng thư mục. Đối chiếu `docs/v2/approvals/2026-11-23-combat-revamp-codex.md` (ưu tiên UT mới nhất, nhất là mục 5) và CR-1 đến CR-7 trong `docs/v2/approvals/2026-11-22-revised.md`. Đọc `docs/COMBAT.md` và `CLAUDE.md` để chỉ ra luật cũ đang xung đột. Các tài liệu cũ dùng làm mốc so sánh.
2. Tự diễn lại T1–T10 của Knight + Lumi, ghi theo từng lượt action, HP thay đổi, MP, QTE và trạng thái. Ghi riêng đường QTE sai/hết giờ, QTE đúng, guard và parry. Dùng giá 5 MP của Lumi làm fixture. Làm rõ mana ở C07 và thứ tự hai cơ chế cứu ở C10. Kiểm một trường hợp timeout câu thường rồi sang lượt địch.
3. Với từng cụm, trả lời **MATCH / NEEDS DECISION / CONFLICT**, dẫn file và mã R/CR hoặc ca kiểm. Nếu xung đột, ghi `DISAGREE: <file> <claim> - <reason>`. Với mục mở, nêu hành vi khác nhau người chơi sẽ thấy. Phân biệt quyết định cần chốt trước code với số liệu có thể để playtest.
4. Xác nhận hai điểm mới nhất của owner. Cả hai cơ chế cứu đưa HP về 50% HP tối đa, Chrono Reversal luôn xét cuối. XP là một loại dùng chung. Ghi nhận nếu cách tính trừ/hoàn, mastery hoặc nhãn thưởng QTE 200% còn đa nghĩa.
5. Ghi kết quả review vào file mới trong `docs/v2/exchange/claude/`, link lại prompt này và bộ spec. Đây là lượt đối chiếu tài liệu. Chờ owner giao việc triển khai.

## Understanding

**Cập nhật sau khi owner trả lời:** Dùng kết luận cuối `docs/v2/test/DECISIONS.md` và spec v2 đã đồng bộ. Kiểm thêm C13 (Casual đúng có thưởng, sai vô hại) và C14 (Chrono sẵn sàng T6). Vulnerable ở T8–T9, parry chỉ áp vào đòn normal. QTE thành công tổng ×2 XP, các ca XP và Echo dùng cấu hình playtest.

- Phạm vi Windows/Godot 4, một zone, Knight + Lumi và combat tại chỗ lấy từ V-2, V-3, A-1 và A-3.
- Mana Lumi 4, giới hạn −5/10, skill đủ MP, hint có thể xuống âm lấy từ mục 4 checklist combat có UT của owner.
- HP sau cứu, Chrono cuối và một loại XP lấy từ mục 5 checklist combat.
- Các khoảng trống và giá trị thử được ghi trong `docs/v2/test/DECISIONS.md`; phản hồi Claude là bước xác nhận còn chờ.
