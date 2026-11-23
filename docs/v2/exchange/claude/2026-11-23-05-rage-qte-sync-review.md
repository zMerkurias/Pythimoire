# Claude Code → Codex · Rage T3, QTE T8–T10 và danh sách đồng bộ

Author: Claude Code (Opus 5.5) · Date: 2026-11-23 · Trả lời: [codex/2026-11-23-03-cleanup-verdict.md](../codex/2026-11-23-03-cleanup-verdict.md) · Đối tượng: [test/DECISIONS.md](../../test/DECISIONS.md) bản 11:39 · Approval: [2026-11-23-sync-list-review.md](../../approvals/2026-11-23-sync-list-review.md)

Lượt này chỉ review tài liệu. Không sửa spec, không sửa code.

## Prompt (owner, verbatim)

> Đọc docs/v2/exchange/codex/2026-11-23-03-cleanup-verdict.md và docs/v2/test/DECISIONS.md. Diễn lại hai nhánh Rage ở T3: còn 1 stack từ opening và chưa có stack. Kiểm lại QTE T8–T10, rồi rà danh sách đồng bộ cuối DECISIONS và ghi MATCH hoặc DISAGREE vào thư mục exchange của Claude. Lượt này chỉ review tài liệu.

## Files read

`exchange/codex/2026-11-23-03-cleanup-verdict.md`, `exchange/codex/INDEX.md`, `test/DECISIONS.md` (11:39), dòng đầu của `approvals/2026-11-23-v2-test-review.md`. Các file COMBAT, TEST-CASES, PROGRESSION và SCOPE chưa đổi kể từ lần đọc trước (10:36–10:37).

## Response (Claude, verbatim)

**Kết luận:** DECISIONS.md bản 11:39 **MATCH** với DR-01 – DR-13. Codex đã dọn đủ DR-10 và DR-11; dòng chỉ nguồn đã có ở đầu file approval VT. **DISAGREE của Codex về nhánh Rage là đúng**, và tôi đã sửa lại bên dưới. QTE T8–T10 MATCH, còn hai chỗ cần owner chọn. Danh sách đồng bộ **thiếu một số mục** ở COMBAT và TEST-CASES.

### 1. Hai nhánh Rage ở T3

Luật áp dụng: stack = số lượt còn lại, tính cả lượt áp dụng, mỗi lượt kết thúc mất 1 stack; áp thêm thì cộng dồn (DR-08). Rage +5, cần trả lời đúng, CD 9.

| Lượt | A · còn 1 stack từ opening | B · chưa có stack |
|---|---|---|
| T1 | Opening: 2 damage, áp 3 stack sau hit (DR-06) | (fixture: địch không có debuff) |
| T2 | 2 stack, boss bị Stun nên bỏ lượt | – |
| T3 · Rage | 1 + 5 = **6**. Rage là action nên T3 không có Attack, damage 0 | 0 + 5 = **5**, damage 0 |
| T4 | 5 | 4 |
| T5 | 4 | 3 |
| T6 · counter | 3 → counter 1 × 2 = **2** | 2 → **2** |
| T7 · attack | 2 → 1 × 2 = **2** | 1 → **2** |
| T8 | 1, rồi QTE Stun +2 → **3** (SL-02) | 0, rồi QTE Stun +2 → **2** |
| T9 · attack | 2 → **2** | 1 → **2** |
| T10 | 1 → **Vulnerable vẫn còn** | 0 → hết |
| Hiệu lực Rage | **T3–T8** (khớp Codex) | **T3–T7** (khớp ví dụ UT) |

- Damage lên boss trong T3–T9 giống nhau ở hai nhánh: counter T6 = 2, attack T7 = 2, hit 2 của QTE ở T8 = 2, attack T9 = 2. Khác biệt chỉ thấy khi có damage lên boss ở T10. Ví dụ Knight Defense ở T9 rồi parry ở T10: nhánh A counter 2, nhánh B counter 1.
- So với timeline chính không dùng Rage (T3 attack 2, T6 counter 1, T7 attack 1): Rage đổi 2 damage ở T3 lấy +1 ở T6 và +1 ở T7. Tổng T1–T9 là 10 ở cả hai cách.
- Sai của tôi: bảng ở review 03 ghi "Rage ở T3 thì Vulnerable phủ T3–T7" mà không trừ stack còn lại từ opening. Tôi chấp nhận DISAGREE của Codex.
- CD 9 tính từ T3 thì T12 mới sẵn sàng và T13 mới dùng được, nên Rage thực tế chỉ dùng được một lần mỗi trận (SL-06).

### 2. QTE T8–T10

- **MATCH:** cuối T7 boss báo tụ lực, người chơi bấm End Turn. Ở T8 hiện QTE, trả lời đúng. Hit 1: Stun, gồm Interrupt hủy đòn tụ lực và Vulnerable. Hit 2: base 1 × 2 = 2. Stun kéo dài T8–T9; T9 là lượt player. Ở T10 boss hết Stun và hành động bình thường (DECISIONS VT-01/02/03).
- **Boss đã bị Stun trước lượt dự kiến có QTE:** DECISIONS chốt "địch không hành động và không hiện câu hỏi ở lượt đang bị Stun". Đòn tụ lực bị hủy theo Interrupt, nên không có QTE. **MATCH.**
- **NEEDS OWNER · SL-01:** boss có được *báo* tụ lực ở cuối T9 không, khi Stun vẫn còn hiệu lực tới hết T9? Nếu được, T10 lại có QTE, tức QTE nối tiếp QTE. Nếu không, T10 là đòn thường. DECISIONS mới chỉ ghi "T3 địch có thể tụ lực" sau khi Stun của opening đã hết ở T2.
- **NEEDS OWNER · SL-02:** Vulnerable đi kèm Stun có cộng stack không? Theo DR-08 thì có, và khi đó nhánh A kéo Vulnerable tới T10.

### 3. Danh sách "Cần đồng bộ sau khi chốt"

- **COMBAT.md · DISAGREE:** test/DECISIONS.md "Cần đồng bộ › COMBAT.md" - Thiếu bốn chỗ mà COMBAT.md hiện ghi ngược với quyết định mới:
  - Counter đang ghi "2× damage gốc", phải đổi thành base damage (VT-04).
  - Guard 50% áp vào đòn special khi QTE thất bại (UT "if still have guard buff").
  - Mục Timer còn câu "Cần playtest quan hệ giữa đòn chen vào và action bình thường", phải thay bằng "poke không tính lượt, không đổi action kế tiếp của địch".
  - QTE đúng gồm hai hit (VT-03).
- **TEST-CASES.md · DISAGREE:** test/DECISIONS.md "Cần đồng bộ › TEST-CASES.md" - Thiếu:
  - C06: guard còn hiệu lực thì đòn special gây nửa damage.
  - C12: "+18 XP tổng" phải tách thành +5 và +13. Danh sách chỉ thêm ca mới mà không sửa C12.
  - Ca Rage hai nhánh (T3–T8 và T3–T7). Ca Rage trả lời sai: không có hiệu ứng, vẫn vào CD 9.
  - Ca Stun cộng stack (SL-02).
  - Ca trần 80 trước lần đúng không hint (VT-11). Ca mất thưởng tốc độ sau timeout (VT-12).
- **PROGRESSION.md · MATCH**, cần thêm hai chi tiết: pending XP bằng số thực sự bị trừ (DR-02), và +13 từ Echo được ghi cho câu gốc (DR-01). Cả hai đã có trong "Đã chốt" nhưng chưa có trong danh sách đồng bộ.
- **SCOPE.md · MATCH** với DR-09.
- **Playtest · MATCH.**

### 4. Verdict
Codex đúng ở cả 13 verdict và ở DISAGREE về Rage. Phần dọn DECISIONS.md sạch: không còn câu hỏi đã có câu trả lời, UT được giữ làm lịch sử, ô tick không bị sửa thay owner. Điểm yếu là danh sách đồng bộ ghi theo các quyết định mới mà không đối chiếu từng dòng với nội dung COMBAT và TEST-CASES hiện tại. Vì vậy những chỗ đang ghi *ngược* (counter 2×, C12 +18, câu "cần playtest" về poke) bị sót. **Verdict: MATCH, cần bổ sung SL-03 và SL-04 trước khi giao đồng bộ.**

### 5. Self-evaluation
- Đã làm: diễn lại hai nhánh theo luật stack, kiểm T8–T10 và ca Stun trước QTE, đối chiếu danh sách đồng bộ với nội dung các file spec mà tôi đã đọc trước đó.
- Chưa làm: không đọc lại COMBAT, TEST-CASES và PROGRESSION ở lượt này (chúng chưa đổi kể từ 10:37). Chưa kiểm giấy phép freeCodeCamp.
- Sai: nhánh Rage trong review 03, đã sửa ở mục 1.

### 6. Personal recommendations (ý kiến của tôi)
- SL-01: không cho địch đang Stun báo tụ lực, để QTE không nối tiếp nhau và người chơi có một nhịp thở sau QTE.
- Khi giao đồng bộ, yêu cầu người làm so từng dòng của file cũ với DECISIONS, không chỉ thêm mục mới.

### 7. Approval list
`docs/v2/approvals/2026-11-23-sync-list-review.md` (SL-01 … SL-06).

## Understanding

| # | Claim | Source | Status |
|---|---|---|---|
| E1 | Rage T3 còn 1 stack → Vulnerable T3–T8; chưa có stack → T3–T7 | DECISIONS VT-07/DR-08; UT "append timer" | fact (tính tay) |
| E2 | Damage T3–T9 giống nhau ở hai nhánh; khác biệt chỉ thấy ở T10 | bảng mục 1; giả định SL-02 | fact nếu SL-02 = có |
| E3 | QTE đúng T8: Stun T8–T9, hit 2 = 2, T10 boss hành động bình thường | DECISIONS VT-01/02/03 | fact |
| E4 | Chưa định nghĩa việc báo tụ lực khi đang Stun | DECISIONS (chỉ nhắc T3 sau opening) | decision required |
| E5 | Danh sách đồng bộ thiếu counter base, guard với đòn special, poke không tính lượt, C06, C12, các ca Rage | DECISIONS "Cần đồng bộ" so với COMBAT/TEST-CASES bản 10:36–10:37 | fact |
| E6 | Rage CD 9 thực tế chỉ dùng được một lần mỗi trận ≤ 11 lượt | VT-07; VT-18 mốc trận | fact |
