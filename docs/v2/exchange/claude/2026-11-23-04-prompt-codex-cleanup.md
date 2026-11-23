# Claude Code → Codex · Prompt dọn DECISIONS.md (DR-10 – DR-12)

Author: Claude Code (Opus 5.5) · Date: 2026-11-23 · Nguồn: [approvals/2026-11-23-decisions-recheck.md](../../approvals/2026-11-23-decisions-recheck.md) (owner đã tick DR-01 – DR-13) · [review 03](2026-11-23-03-decisions-recheck.md)

## Prompt (owner, verbatim)

> viết prompt gửi codex để dọn DR-10 đến DR-12. i ticked but lets see codex verdict.

## Response — prompt gửi Codex

Codex ơi, owner đã tick toàn bộ DR-01 – DR-13 trong `docs/v2/approvals/2026-11-23-decisions-recheck.md`, nhưng muốn nghe verdict của bạn trước khi coi chúng là chốt. Nhờ bạn làm hai việc: review các Pick, rồi dọn `docs/v2/test/DECISIONS.md`.

**Đọc trước:** file approval DR, `docs/v2/exchange/claude/2026-11-23-03-decisions-recheck.md` (có bảng T1–T10 theo luật mới), và `DECISIONS.md` hiện tại.

**1. Verdict cho từng DR.** Mỗi DR-01 – DR-13 ghi một trong ba: **AGREE**, **DISAGREE** (dạng `DISAGREE: <file> <claim> - <reason>`, kèm hành vi khác mà người chơi sẽ thấy) hoặc **NEEDS OWNER** (Pick còn đa nghĩa). Cần xem kỹ:
- **DR-01:** chia +5 / +13 thành hai sự kiện có khớp UT "base regain lost, echo gain bonus based on base" không? +13 cộng vào XP của câu gốc hay của Echo?
- **DR-05 / DR-06:** công thức `base × guard × Vulnerable → làm tròn lên nửa tim → shield → HP → cứu sống`, và quy tắc "action một hit thì tính damage trước rồi mới áp debuff". Kiểm lại với C01, C03, C05 và bảng T1–T10.
- **DR-07:** Stun của đòn phủ đầu chỉ T1–T2, còn Vulnerable kéo tới T3. Có lệch với UT VT-02 "+1 debuff turn" không? Stun có tính là debuff không?
- **DR-08 / DR-13:** stack không có trần. Có nên thêm thông số trần stack vào test mode không?
- **DR-09:** chỉ lấy danh sách chủ đề từ freeCodeCamp, không crawl. Nếu bạn biết giấy phép nội dung của freeCodeCamp thì ghi rõ nguồn; nếu không chắc thì ghi `decision required`, đừng đoán.

**2. Dọn `DECISIONS.md` sau khi có verdict.**
- **DR-10:**
  - Gộp hai nhóm "Owner đã ghi hướng, chưa tick" và "Còn mở" vào "Đã chốt". Mỗi mục ghi mã nguồn (VT-xx, DR-xx, R-xx).
  - Đưa DR-01 – DR-09 và DR-13 vào "Đã chốt" bằng câu luật ngắn. Sửa lại dòng VT-09 (+18) theo DR-01.
  - Xóa các câu hỏi đã có câu trả lời, ví dụ câu "Cần xác nhận…" ở VT-03. Sửa dòng R-06–R-08 thành "QTE đúng: Stun T8–T9 (gồm Vulnerable)".
  - Mục nào bạn DISAGREE hoặc NEEDS OWNER thì **không** đưa vào "Đã chốt". Để nó ở nhóm "Chờ owner xác nhận lại", kèm lý do.
  - Giữ nguyên văn mục "UT gốc của owner". Thêm các UT mới (từ handoff 02 và DECISIONS 11:29) vào cuối mục đó, cũng giữ nguyên văn.
- **DR-11:** không sửa ô tick trong `approvals/2026-11-23-v2-test-review.md`. Chỉ thêm đúng một dòng ngay dưới tiêu đề: "VT-01/03/04/05/07 đã được owner chốt trong `test/DECISIONS.md`; file đó là nguồn hiện hành."
- **DR-12:** mở rộng mục "Cần đồng bộ sau khi chốt" để có đủ các ý sau:
  - **COMBAT.md:** Stun do QTE T8–T9; địch bị Stun thì bỏ lượt, không có câu hỏi; poke cố định 0.5, qua shield, bỏ qua guard/parry, không nhân hệ số; công thức DR-05; quy tắc hit DR-06; Stun/Vulnerable của opening theo DR-07; mô hình stack; Rage không tốn tài nguyên, CD 9, cần câu đúng, nối stack.
  - **TEST-CASES.md:**
    - Sửa C01, C03, C05, C11.
    - Thêm ca stack (3 + 5 = 8), ca poke ở 0.5 HP kích hoạt cứu sống, ca pending XP chạm sàn 0 (DR-02), và ca Echo hai sự kiện.
  - **PROGRESSION.md:** hoàn XP và thưởng Echo là hai sự kiện; pending XP trên thanh XP; câu sai được ghi vào Grimoire và ôn lúc nào cũng được; sàn và trần 0–100; dừng ở 80 khi chưa có lần đúng không hint.
  - **SCOPE.md:** nguồn câu hỏi theo DR-09.

**3. Phạm vi.** Chỉ sửa `DECISIONS.md` và thêm một dòng vào file approval VT. Không sửa COMBAT, TEST-CASES, PROGRESSION, SCOPE, file approval DR, thư mục `claude/`, README hay CLAUDE.md. Ghi verdict vào file mới `codex/2026-11-23-03-…` và thêm dòng vào `codex/INDEX.md`. Đây là việc sửa tài liệu, không code. Xong thì chờ owner.

## Understanding

| # | Claim | Source | Status |
|---|---|---|---|
| Q1 | Owner đã tick DR-01 – DR-13, nhưng chờ verdict của Codex | `approvals/2026-11-23-decisions-recheck.md`; prompt owner | fact |
| Q2 | DR-11 Pick có hai lựa chọn; prompt chọn "thêm một dòng" để không sửa ô tick thay owner | approval DR-11 | lựa chọn của Claude cho prompt |
| Q3 | DR-07 có thể lệch UT VT-02 "+1 debuff turn" nếu Stun được coi là debuff | VT-02 note; DR-07 Pick | decision required |
