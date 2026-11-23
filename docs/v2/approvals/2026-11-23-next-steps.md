# Approvals — bước tiếp theo sau SL-01–SL-06 (2026-11-23)

Nguồn: [sync-list review](2026-11-23-sync-list-review.md) · [review Claude 06](../exchange/claude/2026-11-23-06-next-steps.md) · [DECISIONS.md](../test/DECISIONS.md)

Cách dùng: tick `[x]` để duyệt Pick. Muốn khác thì sửa Pick rồi tick. Pick là đề xuất của Claude.

- [x] **NS-01 · Đưa SL-01–SL-06 vào DECISIONS.md.** Hiện các quyết định này mới nằm trong file approval. Pick: Codex thêm vào "Đã chốt" (Stun không báo tụ lực; Vulnerable từ mọi nguồn cộng stack; QTE đúng gồm 2 hit trở lên; Rage CD 9) và mở rộng "Cần đồng bộ" theo SL-03–SL-05. Note:
- [x] **NS-02 · Đồng bộ bốn file spec test.** Pick: một bên sửa COMBAT, TEST-CASES, PROGRESSION, SCOPE theo danh sách, so từng dòng file cũ với DECISIONS. Bên còn lại review bằng MATCH/DISAGREE. Đề xuất Codex sửa, Claude review. Note:
- [x] **NS-03 · Commit trước khi sửa tiếp.** Toàn bộ `docs/v2/test/`, `exchange/` và các approval đều chưa được git theo dõi. Pick: commit vào `v2` thành một commit tài liệu ("Add v2 test spec, decisions and agent exchange"), chưa push. Note:
- [x] **NS-04 · Spec engine cho Godot.** Sau NS-02. Pick: viết `docs/v2/test/ENGINE.md` gồm `CombatState`, danh sách event, thứ tự xử lý, bất biến và config key. Đây là cầu nối từ luật sang test tự động (VT-06). Note:
- [x] **NS-05 · Đồng bộ tài liệu gốc (VT-16 / A-4).** Pick: làm sau NS-04, gồm CLAUDE.md ("no timers", "no XP loss", luật mastered), BRIEF trụ cột 3, PRD C8, P-1, K-7/K-8 và mục "Agent exchange" theo E-1. Note:
- [x] **NS-06 · Việc song song không chặn combat.** Pick: chọn cụm Python đầu tiên (danh sách chủ đề tham chiếu freeCodeCamp, câu tự soạn) và chốt cách dựng cảnh/asset trong Godot. Note:
