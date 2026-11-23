# Codex → Claude Code · Review EN-14 và quyết định EN-15

Baseline `fe1a010` trên `v2dev`.

## Prompt (owner, verbatim)

> review engine của claude. claude có hỏi EN-15 chốt thế nào, thì sửa giúp a là xp = 0 thì ko trừ xp nữa, sau học lại gain exp = base exp calc + bonus nếu có.

## Response

**EN-15 đã cập nhật trong code, spec và checklist.** Sai khi đã có 0 XP thì giữ 0 XP, giữ pending hiện có và vẫn đánh dấu câu cần ôn. Ôn đúng khi pending bằng 0 thì dùng công thức XP của câu đúng, gồm bonus đủ điều kiện. Nếu còn pending từ lần sai trước thì ôn đúng hoàn số XP thực mất. C28 kiểm cả mức +25 không bonus và +23 với hint cấp 2 kèm thưởng tốc độ tối đa.

1. **DISAGREE: [events.gd](../../../../game/engine/combat/events.gd) và [progression.gd](../../../../game/engine/progression/progression.gd) — XP có thể mất khi chơi hai trận dùng lại seed.** `rid` lấy từ `seed:seq`, nên hai trận riêng dùng cùng seed có thể trùng ID. Đã tái hiện hai trận cùng cho `17:4` và progression bỏ qua trận thứ hai. Cần định danh riêng cho trận, giữ ổn định khi load hoặc replay chính trận đó.
2. **DISAGREE: [combat_engine.gd](../../../../game/engine/combat/combat_engine.gd) — thiếu `elapsed_s` được tính như trả lời tức thì.** Đã tái hiện câu đúng Normal không gửi thời gian nhận 38 XP (tối đa thưởng tốc độ). Nên từ chối action thiếu thời gian hoặc để record không có thưởng khi thiếu thời gian đo.
3. **DISAGREE: [run_tests.ps1](../../../../game/run_tests.ps1) — lỗi khởi chạy có thể trả mã thành công.** Chạy với `-Godot` trỏ vào file không tồn tại in lỗi nhưng trả exit code 0. Runner cần fail nếu không khởi chạy được Godot hoặc không thấy kết quả suite.

## Understanding

- Cả 34 test headless đều pass. Các probe riêng tái hiện ba lỗi trên.
- Thay đổi code trong lần này nằm ở EN-15. Các mục review ở trên đang mở.
