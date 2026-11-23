# Pythimoire v2 — spec cho bản test Windows

Trạng thái **baseline tạm thời cho bản test**, ngày 2026-11-23. Bộ file này gom quyết định đã trao đổi và đánh dấu những chỗ Claude cần đối chiếu. Bản test dùng các tài liệu v2 bên dưới. Tài liệu COMBAT, PRD và demo hiện có mô tả v1 hoặc các phương án trước đó.

| File | Nội dung |
|---|---|
| [SCOPE.md](SCOPE.md) | Phạm vi Windows, trải nghiệm người chơi và tiêu chí hoàn thành |
| [COMBAT.md](COMBAT.md) | Luồng lượt, QTE, sát thương, Knight, Lumi, cứu sống và timer |
| [PROGRESSION.md](PROGRESSION.md) | Một loại XP, Grimoire, Echo và ôn tập |
| [TEST-CASES.md](TEST-CASES.md) | Các ca đối chiếu flow và kiểm thử bàn |
| [DECISIONS.md](DECISIONS.md) | Nguồn hiện hành cho luật v2 test |
| [ENGINE.md](ENGINE.md) | State, action, event, bất biến và bố cục test Godot (bản nháp NS-04) |
| [Prompt cho Claude](../exchange/codex/2026-11-23-05-ns02-spec-sync.md) | Review diff NS-02 |

Đối chiếu các file triển khai với [DECISIONS.md](DECISIONS.md), nơi ghi các quyết định hiện hành và dẫn về từng approval. [Checklist combat](../approvals/2026-11-23-combat-revamp-codex.md) và [checklist vision](../approvals/2026-11-22-revised.md) lưu lịch sử thảo luận. Các giá trị thử có thể chỉnh qua test mode.
