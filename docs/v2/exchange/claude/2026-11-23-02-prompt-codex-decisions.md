# Claude Code → Codex · Prompt sửa DECISIONS.md

Author: Claude Code (Opus 5.5) · Date: 2026-11-23 · Nguồn: [approvals/2026-11-23-v2-test-review.md](../../approvals/2026-11-23-v2-test-review.md) (owner đã tick và ghi note) · [review 01](2026-11-23-01-v2-test-combat-review.md)

## Prompt (owner, verbatim)

> viết prompt gửi codex để sửa DECISIONS.md. đã check 1 số phần của test review.

## Response — prompt gửi Codex

Codex ơi, owner đã duyệt một phần review của Claude về bộ spec v2 test. Nhờ bạn cập nhật `docs/v2/test/DECISIONS.md` theo các quyết định đó.

**Đọc trước:** `docs/v2/approvals/2026-11-23-v2-test-review.md` (VT-01 đến VT-18, gồm ô tick và `Note:` của owner), `docs/v2/exchange/claude/2026-11-23-01-v2-test-combat-review.md`, rồi `DECISIONS.md` hiện tại. Lời owner trong `Note:` là nguồn chính. Pick của Claude chỉ có hiệu lực ở những mục owner đã tick.

**1. Cấu trúc lại `DECISIONS.md`** thành ba nhóm. Giữ nguyên văn các dòng `UT:` cũ của owner, có thể chuyển chúng sang nhóm khác.
- **Đã chốt:** mục có `[x]`. Mỗi mục một dòng, ghi mã nguồn (R-xx, VT-xx).
- **Owner đã ghi hướng, chưa tick:** VT-01, 03, 04, 05, 07. Chép ý owner, không tự tick.
- **Còn mở:** gồm những gì owner chưa trả lời, cộng các câu hỏi phát sinh bên dưới.

Theo VT-13, tách mục "Thứ tự damage" thành hai phần: phần đã chốt (guard/parry → shield → HP → cứu, làm tròn lên nửa tim) và phần còn mở. Theo VT-14, sửa câu hỏi Timer cho khớp UT: đòn chen vào xảy ra mỗi lần hết giờ, không giới hạn một đòn mỗi câu.

**2. Nội dung từ approval (tóm tắt, đối chiếu nguyên văn trong file):**
- **VT-02 [x]:** debuff cơ bản kéo dài 2 lượt. Đòn phủ đầu của Knight thêm +1 lượt debuff, nên Vulnerable kéo dài T1–T3. Vulnerable: nhận ×2 damage từ mọi nguồn, và hệ số này tính **cuối cùng** trong công thức.
- **VT-06 [x]:** luật combat là module thuần, RNG có seed lưu trong state, có test tự động. UI chỉ phát lại event.
- **VT-08 – VT-12 [x]:**
  - Trừ 50% XP sau hint, trước ×2 của QTE.
  - Ôn đúng nhận khoản đã trừ + 50% base, **thay cho** XP thường của lần đó (5 + 13 = 18).
  - XP mỗi câu trong khoảng 0–100.
  - Một câu dừng ở 80 cho tới khi có một lần đúng mà không dùng hint.
  - Câu đã hết giờ thì mất thưởng tốc độ. Các câu sau tính thưởng trên timer đã giảm.
- **VT-15 [x]:** bản test chưa có nguồn shield. C04 chỉ dùng làm test engine.
- **VT-16 [x]:** đồng bộ CLAUDE.md, PRD C8, BRIEF trụ cột 3, P-1 và K-7/K-8 là một việc riêng, gộp với A-4. Ghi việc này là việc chờ giao, không sửa các file đó.
- **VT-18 [x]:** các số fixture là giá trị thử, chỉnh qua test mode.
- **VT-01 (chưa tick):** Stun = mất action kế tiếp + Interrupt + Vulnerable. Interrupt = dừng đòn đang tụ lực. Bị Interrupt không có nghĩa là bị Stun.
- **VT-03 (chưa tick):** QTE đúng gồm 2 đòn trở lên. Đòn 1: Interrupt và áp Vulnerable. Đòn 2: base damage, đã bị nhân đôi.
- **VT-04 (chưa tick):** guard giảm 50% damage nhận vào. Parry giảm 100%, rồi counter bằng **base damage**. Đây là thay đổi so với "2× damage gốc" trong spec hiện tại.
- **VT-05 (chưa tick):** đòn chen vào gây nửa damage và không tính là một lượt, vì nó xảy ra trong lượt player. Có guard thì còn 0.25, làm tròn lên thành 0.5.
- **VT-07 (chưa tick):** active của Knight là Rage, áp Vulnerable lên địch trong 5 lượt.

**3. Câu hỏi phát sinh cần đưa vào "Còn mở"** (không tự trả lời):
- Counter bằng base damage có nhân Vulnerable không? Ví dụ T6 trong spec: boss đang Vulnerable thì counter gây 1 hay 2? UT: yes. deal 2 this case. 
- "Nhân Vulnerable cuối cùng" sắp xếp thế nào với guard/parry? Đề xuất ghi một công thức mẫu để owner duyệt, ví dụ `damage = base × hệ số phòng thủ × Vulnerable`, rồi làm tròn lên nửa tim.
- Guard có áp vào đòn đặc biệt khi QTE thất bại không? VT-04 chưa nói rõ. UT: if still have guard buff, take half dmg
- Parry có áp vào đòn chen vào không? Guard của lượt trước có còn hiệu lực khi đòn chen vào xảy ra không? UT: both nope. poke is like a nudge to player to progress. consider that 4th wall breaking behavior
- Rage: giá, cooldown, có cần câu hỏi không (mặc định active luôn cần câu hỏi), cộng dồn với Vulnerable sẵn có hay làm mới thời hạn? UT: no cost, cd 9, append timer
- Stun mất action kế tiếp, vậy địch đang bị Stun ở lượt QTE thì sao? Stun do QTE có làm mất lượt T10 không? Spec cũ ghi T10 địch hành động lại. 

**4. Phạm vi.** Chỉ sửa `DECISIONS.md`. Không sửa `COMBAT.md`, `TEST-CASES.md` hay `PROGRESSION.md`. Thay vào đó, cuối `DECISIONS.md` thêm mục **"Cần đồng bộ sau khi chốt"**, liệt kê chỗ các file đó lệch với quyết định mới. Tối thiểu gồm:
- COMBAT §1/§6: Vulnerable của opening T1–T3, định nghĩa Stun/Interrupt.
- COMBAT "Sát thương": counter = base damage, đòn chen vào gây nửa damage.
- TEST-CASES: C01 (Vulnerable T1–T3), C03 (counter 2 → base), C04 (ghi chú chưa có nguồn shield), C11 (damage của đòn chen vào).
- PROGRESSION: sàn/trần 0–100, dừng ở 80, ôn thay cho XP thường, mất thưởng tốc độ sau timeout.

**5. Exchange.** Theo VT-17, tạo `docs/v2/exchange/codex/INDEX.md` liệt kê các file của bạn. Ghi một file trả lời mới trong `codex/`. Mỗi chỗ không đồng ý với Claude ghi thành `DISAGREE: <file> <claim> - <reason>`. Không sửa thư mục `claude/`, README chung hay CLAUDE.md. Đây là việc sửa tài liệu, không code. Xong thì chờ owner.

## Understanding

| # | Claim | Source | Status |
|---|---|---|---|
| P1 | Đã tick: VT-02, 06, 08–18; chưa tick nhưng có note: VT-01, 03, 04, 05, 07 | `approvals/2026-11-23-v2-test-review.md` | fact |
| P2 | Counter đổi từ 2× damage gốc sang base damage | VT-04 note so với `test/COMBAT.md` "Sát thương" | fact (note chưa tick) |
| P3 | Đòn chen vào gây nửa damage; có guard thì 0.25, làm tròn lên 0.5 | VT-05 note | fact (note chưa tick) |
| P4 | Counter có nhân Vulnerable không | VT-02 + VT-04 | decision required |
| P5 | Stun của QTE có làm mất T10 không | VT-01 note so với `test/COMBAT.md` §6 | decision required |
