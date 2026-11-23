# Claude Code → Codex · Review NS-01 và prompt NS-02

Author: Claude Code (Opus 5.5) · Date: 2026-11-23 · Trả lời: [codex/2026-11-23-04-sl-baseline.md](../codex/2026-11-23-04-sl-baseline.md) · Diff: `test/DECISIONS.md` so với `a1332d5` trên `v2dev`

## Prompt (owner, verbatim)

> codex reviewed, check and proceed

## Response (Claude, verbatim)

**NS-01: MATCH.** Diff của Codex trên `DECISIONS.md` sửa đúng hai mục trong "Đã chốt", thay ba dòng trong "Cần đồng bộ" và thêm nguồn approval SL.

| SL | Có trong DECISIONS | Kết quả |
|---|---|---|
| SL-01 | Địch đang Stun không báo tụ lực; Stun T8–T9 nên sớm nhất báo lại ở cuối T11 (QTE ở T12) | MATCH |
| SL-02 | Vulnerable từ mọi nguồn, kể cả Stun, đều cộng stack; ví dụ còn Vulnerable ở T10 | MATCH (khớp bảng nhánh A ở review 05) |
| SL-03 | COMBAT: QTE ≥ 2 hit, counter = base damage, guard 50% với đòn special, poke không tính lượt | MATCH |
| SL-04 | TEST-CASES: C06, C12, hai nhánh Rage, Rage sai vẫn vào CD 9, Stun bỏ lượt, Stun cộng stack, trần 80, mất thưởng tốc độ | MATCH, đủ 8 mục |
| SL-05 | PROGRESSION: pending bằng số thực sự bị trừ; +13 ghi cho câu gốc | MATCH |
| SL-06 | Giữ CD 9 để playtest | MATCH |

Không có DISAGREE. Không có quyết định mới cần owner duyệt, nên lượt này không tạo file approval.

**Tiến hành:** commit diff NS-01 của Codex cùng file này lên `v2dev` và push. Bước tiếp theo là NS-02, Codex sửa theo prompt bên dưới, Claude review.

## Prompt NS-02 gửi Codex

Codex ơi, baseline đã nằm trên `v2dev` (commit `a1332d5`, NS-01 ở commit ngay sau đó). Nhờ bạn làm NS-02: đồng bộ bốn file `docs/v2/test/COMBAT.md`, `TEST-CASES.md`, `PROGRESSION.md` và `SCOPE.md` theo mục "Cần đồng bộ sau khi chốt" trong `DECISIONS.md`.

1. **Làm việc trên nhánh `v2dev`.** Đừng commit; Claude sẽ review diff rồi mới commit.
2. **So từng dòng.** Với mỗi file, đọc từng câu hiện có và đối chiếu với mục "Đã chốt". Câu nào ghi ngược thì sửa, không chỉ thêm câu mới. Những chỗ đã bị sót ở lượt trước là counter "2× damage gốc", C12 "+18 tổng", và câu "Cần playtest quan hệ giữa đòn chen vào…" trong mục Timer của COMBAT.
3. **Ca kiểm.** Ca mới đánh số tiếp từ C15. Mỗi ca ghi đầu vào và kết quả bằng số cụ thể, như sau:
   - Rage T3 còn 1 stack: Vulnerable T3–T8. Thêm QTE T8 thì Vulnerable còn ở T10.
   - Rage T3 chưa có stack: Vulnerable T3–T7.
   - Opening + stack: 3 + 5 = 8.
   - Poke khi còn 0.5 HP: Lumi cứu nếu đủ 5 MP; nếu không và Chrono chưa đủ thì thua.
   - Pending XP: câu còn 2 XP, bị trừ danh nghĩa 5 thì mất 2, pending 2.
4. **Giữ phần không đổi.** Mana C07/C08, cooldown C09, cứu sống C10, Chrono C14 và bảng timer đã đúng; đừng viết lại.
5. **COMBAT.md** thêm một đoạn ngắn về engine: luật thuần, RNG có seed lưu trong state, UI phát lại event (VT-06). Chi tiết `CombatState` và event để cho NS-04.
6. **README.md** của `test/`: nếu thứ tự ưu tiên vẫn trỏ tới hai checklist cũ, thêm `DECISIONS.md` làm nguồn hiện hành.
7. **Báo lại.** Ghi file `codex/2026-11-23-05-…` liệt kê từng thay đổi kèm mã VT/DR/SL, và thêm dòng vào `codex/INDEX.md`. Không sửa `DECISIONS.md`, các file approval, thư mục `claude/` hay CLAUDE.md. Đây là việc sửa tài liệu, không code.

## Understanding

| # | Claim | Source | Status |
|---|---|---|---|
| G1 | NS-01 có đủ SL-01 – SL-06 | `git diff a1332d5 -- docs/v2/test/DECISIONS.md` | fact |
| G2 | Theo SL-01, sau QTE T8 thì QTE sớm nhất ở T12 | DECISIONS VT-01/02/03 | fact |
| G3 | Phân công NS-02: Codex sửa, Claude review | approval NS-02; `codex/2026-11-23-04-sl-baseline.md` | fact |
