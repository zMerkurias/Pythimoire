# Approvals — review bộ spec v2 test của Codex (2026-11-23)

VT-01/03/04/05/07 đã được owner chốt trong `test/DECISIONS.md`; file đó là nguồn hiện hành.

Nguồn: [review của Claude](../exchange/claude/2026-11-23-01-v2-test-combat-review.md) · [spec v2 test](../test/README.md) · [prompt của Codex](../exchange/codex/2026-11-23-01-v2-test-combat-review.md) · [checklist combat](2026-11-23-combat-revamp-codex.md) · [checklist vision](2026-11-22-revised.md)

Cách dùng: tick `[x]` để duyệt phương án Pick như đã ghi. Muốn khác thì sửa Pick rồi tick. Để `[ ]` nếu hoãn. Ghi thêm sau `Note:`. Pick là đề xuất của Claude, chưa phải luật.

## Cần chốt trước khi code combat

- [ ] **VT-01 · Định nghĩa Interrupt.** Spec dùng hai nghĩa: "hủy action đang tụ lực" (COMBAT §6) và "chặn action T2" khi boss chưa tụ lực (opening). Pick: Interrupt = địch mất action kế tiếp; nếu đang tụ lực thì đòn đó bị hủy. Note: Stun = lost next action, interrupted and vulnerable. Interrupt = stop charging action. If enemy is interrupted does not necessarily mean its stunned. 
- [x] **VT-02 · Vulnerable của đòn mở đầu.** Áp T1–T2 thì không có lượt player nào hưởng ×2, nên hiệu ứng vô dụng (ví dụ CR-3 của owner: T3 đánh 1 dmg, không ×2). Pick: kéo Vulnerable của opening tới hết T3. Alt: opening chỉ Interrupt, bỏ Vulnerable. Note: base debuff is 2 turns, so for Knight in this example, add new effect for Preemp: +1 debuff turn. Debuff clarification: Vulnerable - receive double damage from all sources, calculate last in the formula. Basically received dmg amplified. 
- [ ] **VT-03 · "Action phản ứng" khi QTE đúng.** Spec chưa ghi nó gây gì. Pick: gây base damage, có nhân Vulnerable vừa áp (1 × 2 = 2). Alt: chỉ Interrupt + Vulnerable, không damage. Note: animation wise its 2+ hit. Hit 1: interrupt, apply vulnerable, hit 2: deal base dmg (now debuffed so double). 
- [ ] **VT-04 · Guard với đòn đặc biệt khi QTE thất bại.** Spec chỉ ghi không parry. Pick: guard thường 0.5× vẫn áp, parry thì không. Alt: đòn đặc biệt xuyên cả guard. Note: clarify + update - defense/guard give player buff that reduce dmg taken by 50%. parry reduce dmg received by 100%, then counter the attacker with base dmg. 
- [ ] **VT-05 · Đòn chen vào khi hết giờ câu thường.** Pick: gây 1 base damage; không tính là một lượt (không đếm cooldown, Chrono, không hồi MP); guard/parry không áp; có thể kích hoạt cứu sống; nếu không còn cứu thì thua ngay. Note: poke is half dmg, does not count as turn (poke happen on player turn), if defense buff reduced to .25 but rounded up so still .5
- [x] **VT-06 · Tính xác định.** Hành vi địch/QTE "ngẫu nhiên theo behavior" (R-06). Pick: luật combat v2 viết thành module thuần trong Godot, RNG có seed lưu trong state, có test tự động; UI chỉ phát lại event (giữ bất biến v1). Note: yes
- [ ] **VT-07 · Active skill của Knight trong bản test.** Pick: bản test đầu chỉ có Counter Stance (passive); active để mốc sau. Alt: thiết kế một active ngay. Note: Active - Rage: apply Vulnerable to enemy for 5 turns.

## XP và mastery (chốt trước khi viết save schema)

- [x] **VT-08 · Khoản trừ khi QTE sai có hint.** Owner viết "deduct 50% of final exp"; spec tính trước ×2. Pick: 50% XP sau hint, trước ×2 (như spec; hint cấp 3 → −5). Note:
- [x] **VT-09 · XP khi ôn đúng.** Pick: "khoản đã trừ + 50% base" **thay cho** XP thường của lần đó (ví dụ 5 + 13 = 18 tổng, không cộng thêm 25). Note:
- [x] **VT-10 · Biên XP mỗi câu.** Pick: 0 đến 100; trừ không xuống dưới 0. Note:
- [x] **VT-11 · Mastery cần một lần không hint.** Hiện có thể lên 100 XP bằng 20 lần dùng hint cấp 4 (5 XP/lần). Pick: câu chỉ đạt 100 khi có ít nhất một lần đúng với hint 0; trước đó dừng ở 80. Note:
- [x] **VT-12 · Thưởng tốc độ sau hết giờ.** Pick: câu đã hết giờ ít nhất một lần thì không có thưởng tốc độ; các câu sau tính thưởng trên timer đã giảm. Note:

## Dọn tài liệu

- [x] **VT-13 · DECISIONS.md, mục "Thứ tự damage" đang tick `[x]`** nhưng phần parry/counter × Vulnerable vẫn nằm ở "Còn mở". Pick: Codex tách thành mục đã chốt (thứ tự, làm tròn lên) và mục còn mở. Note:
- [x] **VT-14 · Câu chữ cũ trong DECISIONS.md.** Mục Timer còn ghi "thử một đòn timeout mỗi câu" trái với UT (đánh mỗi lần hết giờ). Pick: Codex sửa câu hỏi cho khớp UT. Note:
- [x] **VT-15 · Shield trong bản test.** Knight và Lumi không tạo shield, nên C04 không xảy ra trong bản chơi. Pick: giữ C04 làm test engine, ghi rõ "chưa có nguồn shield trong bản test". Note:
- [x] **VT-16 · Đồng bộ tài liệu gốc.** Bộ test trái với CLAUDE.md:31 (no timers, no XP loss), CLAUDE.md:68–69 (mastered, hints never cost XP, diminishing XP), PRD C8, BRIEF trụ cột 3, P-1 và K-7/K-8. Pick: sau khi duyệt bộ test, giao một việc riêng để sửa các tài liệu này (gộp với A-4). Note:
- [x] **VT-17 · Chỉ mục exchange theo E-1.** Pick: Claude đã tạo `exchange/claude/INDEX.md`; Codex tạo `exchange/codex/INDEX.md`; README và mục "Agent exchange" trong CLAUDE.md sửa theo E-1 khi owner giao. Note:

## Có thể để playtest

- [x] **VT-18 · Các số fixture** (HP, base 1, bonus +1, 5 MP, 30 giây QTE, 25 XP, 80/60/40/20 %, các mốc timer). Pick: giữ làm giá trị thử, chỉnh qua test mode. Note:
