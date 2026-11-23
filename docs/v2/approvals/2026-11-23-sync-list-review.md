# Approvals — review danh sách đồng bộ DECISIONS.md (2026-11-23)

Nguồn: [DECISIONS.md](../test/DECISIONS.md) (11:39) · [verdict Codex 03](../exchange/codex/2026-11-23-03-cleanup-verdict.md) · [review Claude 05](../exchange/claude/2026-11-23-05-rage-qte-sync-review.md)

Cách dùng: tick `[x]` để duyệt Pick. Muốn khác thì sửa Pick rồi tick. Pick là đề xuất của Claude.

## Luật cần owner chọn

- [x] **SL-01 · Báo tụ lực khi đang Stun.** Stun do QTE kéo dài T8–T9. Boss có được báo tụ lực ở cuối T9 để mở QTE ở T10 không? Pick: không. Địch đang Stun không báo tụ lực; sớm nhất là cuối T11. Người chơi sẽ thấy T10 là đòn thường, không có QTE. Alt: được báo, nên QTE có thể nối tiếp QTE. Note:
- [x] **SL-02 · Vulnerable của Stun có cộng stack không.** Theo DR-08 thì có. Ở nhánh Rage còn 1 stack, Stun T8 cộng 2 stack, nên Vulnerable kéo tới T10. Một counter ở T10 sẽ thành ×2. Pick: có, mọi nguồn Vulnerable đều cộng stack. Note:

## Bổ sung danh sách "Cần đồng bộ"

- [x] **SL-03 · COMBAT.md.** Pick: thêm vào danh sách:
  - Counter = base damage. Bỏ "2× damage gốc" ở mục Sát thương.
  - Guard 50% áp cả đòn special khi QTE thất bại.
  - Poke không tính lượt và không đổi action kế tiếp của địch. Thay câu "cần playtest quan hệ…" ở mục Timer.
  - QTE đúng gồm hai hit. (UT: 2 or more)

  Note:
- [x] **SL-04 · TEST-CASES.md.** Pick: thêm vào danh sách:
  - C06: guard còn hiệu lực thì đòn special gây nửa damage.
  - C12: tách +18 thành +5 và +13.
  - Hai ca Rage T3: còn 1 stack thì Vulnerable chạy T3–T8; chưa có stack thì T3–T7.
  - Rage trả lời sai: không có hiệu ứng, vẫn vào CD 9.
  - Địch đang Stun: bỏ lượt, không có câu hỏi.
  - Stun cộng stack (SL-02).
  - Trần 80 trước lần đúng không hint.
  - Mất thưởng tốc độ sau timeout.

  Note:
- [x] **SL-05 · PROGRESSION.md.** Pick: thêm vào danh sách:
  - Pending XP bằng số XP thực sự bị trừ (DR-02).
  - +13 từ Echo được ghi cho câu gốc.

  Note:

## Để playtest

- [x] **SL-06 · CD 9 của Rage.** Dùng ở T3 thì T12 mới sẵn sàng, T13 mới dùng được, trong khi mốc trận thường là ≤ 11 lượt. Trên thực tế Rage chỉ dùng được một lần mỗi trận. Pick: giữ CD 9, theo dõi qua test mode. Note:
