# Quyết định cho Pythimoire v2 test

Nguồn: [review VT](../approvals/2026-11-23-v2-test-review.md) · [approval DR](../approvals/2026-11-23-decisions-recheck.md) · [approval SL](../approvals/2026-11-23-sync-list-review.md) · [verdict Codex](../exchange/codex/2026-11-23-03-cleanup-verdict.md). Các UT gốc cuối file lưu lịch sử. Khi có khác biệt, áp dụng quyết định mới nhất đã duyệt.

## Đã chốt

- [x] **VT-01/02/03 / SL-01/03 · Stun và QTE.** Interrupt hủy đòn tụ lực. Địch đang Stun bỏ action và câu hỏi, đồng thời không báo tụ lực. QTE đúng có ít nhất hai hit: hit đầu áp Stun (gồm Interrupt và Vulnerable), hit gây sát thương theo sau dùng base ×2. Với QTE đúng T8, Stun kéo dài T8–T9 nên không báo tụ lực cuối T9. Nếu trận còn tiếp, T10 địch có lượt thường và sớm nhất có thể báo tụ lực lại cuối T11. QTE test 30 giây, Casual sai/hết giờ thì né, không mất HP/XP.
- [x] **VT-02 / DR-06/07 · Knight opening.** Phủ đầu đúng là action một hit: tính damage trước rồi áp hiệu ứng. Base 1 + bonus 1 gây 2. Stun T1–T2, Vulnerable T1–T3. T3 địch có thể tụ lực. Với action nhiều hit, hit sau hưởng debuff đã được hit trước áp.
- [x] **VT-04 / DR-05 · Damage.** Base × hệ số phòng thủ × Vulnerable (×2 nếu đích có debuff), làm tròn lên nửa tim, trừ shield rồi HP và xét cứu. Guard giảm 50%, kể cả đòn special khi QTE thất bại nếu buff còn. Parry chỉ chặn normal action, chặn 100% và counter bằng base damage của Knight, nhân Vulnerable nếu đích đang có.
- [x] **VT-05/14 / DR-03/04 · Poke và timer.** Mỗi timeout câu thường gây 0.5 HP cố định, bỏ qua guard/parry và hệ số khác. Poke trừ shield trước HP, có thể gây chết và kích hoạt cứu. Poke nằm trong lượt player, không tăng lượt hay thay action kế tiếp của địch. Timer chia đôi ngay trong câu và giữ mức mới qua lượt sau, làm tròn lên giây nguyên, sàn 10 giây.
- [x] **VT-07 / DR-08/13 / SL-02/06 · Rage và stack.** Rage cần câu đúng, không tốn tài nguyên, CD9, thêm 5 stack Vulnerable. Stack biểu thị số lượt còn lại, tính cả lượt áp dụng, giảm 1 mỗi lượt hai bên. Mọi nguồn Vulnerable đều cộng thời lượng, kể cả Stun. Hệ số vẫn ×2 và bản test không có trần stack. Stun hết hạn riêng, nên nếu QTE đúng ở T8 cộng 2 vào 1 stack còn lại từ Rage, boss vẫn Vulnerable ở T10 dù đã hết Stun. Giữ CD9 để playtest.
- [x] **VT-06 · Engine.** Module luật thuần trong Godot, RNG có seed lưu trong state, có test tự động, UI phát lại event.
- [x] **EN-01–EN-14 · Engine và luật bổ sung** ([approval EN](../approvals/2026-11-23-engine-spec.md), [ENGINE.md](ENGINE.md)).
  - **Counter Stance:** Defense đúng luôn tạo guard; parry chỉ có khi Counter Stance sẵn sàng, CD 3 (EN-04).
  - **Stun:** áp lại chỉ làm mới thời lượng, không cộng, để tránh khóa liên tục. Vulnerable vẫn cộng stack (EN-08).
  - **Làm tròn XP và tốc độ:** XP luôn làm tròn lên; thưởng tốc độ theo đường tuyến tính (EN-05/06).
  - **Echo:** mỗi lần sai tạo một lượt thưởng Echo, không phụ thuộc thứ tự ôn (EN-07).
  - **Cứu sống:** cứu xong thì hủy các hit còn lại của action đó (EN-09).
  - **Hành vi địch:** một bảng trọng số duy nhất, gồm cả đòn tụ lực (EN-10).
  - **Defense sai:** không có guard hay parry, Counter Stance không vào CD (EN-11).
  - **Opening sai:** mất action T1, không Stun (EN-13).
- [x] **VT-08/10/11/12 · Một hệ XP.** Base 25, hint giữ 80/60/40/20%, QTE đúng tổng ×2 sau hint. Sai trừ 50% XP sau hint trước thưởng QTE, trừ ngoại lệ Casual QTE. XP mỗi câu 0–100, dừng ở 80 đến lần đúng đầu tiên với hint 0. Câu đã timeout không có thưởng tốc độ, câu sau tính theo timer đã giảm.
- [x] **VT-09 / DR-01/02 / EN-15 · Ôn và pending XP.** Pending bằng số XP thật sự bị trừ. Ví dụ chỉ còn 2 XP thì khoản trừ danh nghĩa 5 tạo pending 2. Nếu XP đã bằng 0 thì không trừ thêm. Ghi câu sai vào Grimoire để ôn bất cứ lúc nào, hiển thị pending trên thanh XP. Ôn đúng câu gốc hoàn khoản đã mất nếu pending dương, hoặc áp dụng công thức XP câu đúng và bonus đủ điều kiện nếu pending bằng 0. Echo đúng thưởng 50% base ghi cho câu gốc. Fixture trừ 5 thì hai sự kiện lần lượt +5 và +13.
- [x] **VT-13/15 / R-16–18 · Shield và cứu.** C04 là test engine vì bản chơi test chưa có nguồn shield. Lumi cần 5 MP khi HP về 0. Chrono xét cuối, bắt đầu 0%, cộng 20% mỗi lượt kết thúc, sẵn sàng từ T6. Cả hai hồi về 50% HP tối đa, làm tròn lên nửa tim.
- [x] **DR-09 · Nguồn câu hỏi.** freeCodeCamp chỉ tham chiếu chủ đề và độ khó. Tự soạn câu hỏi. Nếu muốn chuyển thể nội dung, kiểm giấy phép và ghi CREDITS.md trước.
- [x] **VT-18 · Fixture.** Chỉnh HP, damage, MP, timer và XP qua test mode. Dùng 5–6 câu làm mốc thử cho trận thường, tính cả QTE, đo boss riêng.
- [x] **VT-16/17 · Tài liệu gốc và exchange.** Mỗi bên có INDEX.md. Đồng bộ CLAUDE.md, PRD C8, BRIEF, P-1, K-7/K-8 và hướng dẫn chung là việc riêng.

## Cần đồng bộ sau khi chốt

- **COMBAT.md:** cập nhật QTE đúng với ít nhất hai hit, Stun T8–T9, bỏ action/câu hỏi và khóa báo tụ lực khi Stun còn hiệu lực. Áp dụng DR-05–07 cho công thức, thứ tự hit và opening. Đổi counter thành base damage. Guard còn hiệu lực giảm nửa damage special khi QTE thất bại. Poke 0.5 qua shield và xét cứu, không tăng lượt hay đổi action kế tiếp của địch. Thêm luật cộng stack từ mọi nguồn, Rage CD9 và RNG có seed.
- **TEST-CASES.md:** sửa C01 (T3 chịu ×2), C03 (counter base 1 hoặc 2 khi có Vulnerable), C05 (ít nhất hai hit, Stun T8–T9, T10 thường nếu trận còn tiếp), C06 (guard giảm nửa damage special), C11 (poke 0.5, không tăng lượt hay đổi action kế), C12 (tách +5 và +13). Ghi C04 chỉ test engine. Thêm hai nhánh Rage T3–T8/T3–T7, Rage sai vẫn CD9, Stun bỏ lượt và không báo tụ lực, ca Stun cộng stack vẫn Vulnerable ở T10, poke ở 0.5 HP có xét cứu, pending chạm sàn 0, trần 80 và mất thưởng tốc độ sau timeout.
- **PROGRESSION.md:** hiển thị pending bằng số XP thực sự bị trừ. Câu sai trong Grimoire luôn có thể ôn. Hoàn XP khi đúng câu gốc và thưởng Echo là hai sự kiện. Thưởng Echo +13 ghi cho câu gốc. Thêm biên 0–100, trần 80 trước lần đúng hint 0 và luật mất thưởng tốc độ sau timeout.
- **SCOPE.md:** cập nhật nguồn câu hỏi theo DR-09.
- **Playtest:** chọn nhóm Python, số quái, HP, encounter, tần suất QTE, giới hạn heal, hồi thêm của Lumi, hiệu ứng phụ Chrono, vị trí cathedral, lưu tiến độ và workshop/lab. Theo dõi độ phủ Vulnerable trước khi cân nhắc trần stack.

## UT gốc của owner

- UT: rounded up
- UT: lost action. think of preemptive an enhanced version of normal action, so its still an action and follow action rule. Vulnerable last base 2 turns except stated differently. Active need questions, wrong answer still cast but missed/no effect, still enter cd. MP gain on end turn, if not auto then when end turn button is clicked. For this example only, Knight stunned boss with success preemp so boss is stunned (interrupted and vulnerable)
- UT: QTE 30s. casual enemy still action but player dodged. timer divide after ran out, persist thru turn. says T1 player afk for whole 600s, enemy poke u once (yes it deal dmg), then timer is 300s, ran out, another poke, then 150s, 75s, 38s, 19s, 10s. 10s is the min.
- UT: For now Chrono charge up overtime, start at 0, 20% each turn (so its available at turn 6). Lumi skill is 5mp, passive, trigger when both satisfy: enough mp AND player hp reduced to 0. if not enough MP but player died, Chrono trigger first.
- UT: base exp = 25. success QTE = 50 (2x). speed exp gain keep as that for now. hint change 1-2-3-4 = 80/60/40/20 base exp (so 20/15/10/5 exp). bonus based on exp after the deduction. says lv3 hint with qte bonus -> final = 20 exp. wrong answer deduct 50% of final exp. correct answer later recover lost exp, plus 50% base exp of that question. so still lv3 hint, wrong, lost 5 exp, later correct no hint, regain 5 and 50% of base (13). subcat mastered (count as 100xp) when each and every question within it reached 100xp. categ mastered when all subcat within it reached 100xp.
- UT: add test mode that can change value ingame.
- UT: yes. deal 2 this case.
- UT: if still have guard buff, take half dmg
- UT: both nope. poke is like a nudge to player to progress. consider that 4th wall breaking behavior
- UT: no cost, cd 9, append timer
- UT: for now, change first hit to a Stun (all effect related apply)
- UT: T8 Stun 2 turn so last T8+T9. If Stunned = no action = no question, basically skip a turn.
- UT: fixed 0.5hp. when enemy turn they act like normal behavior. poke is a damage type and considered normal attack dmg so it can dmg shield and cause death.
- UT: says rage on T3, instant debuff to enemy for T3+4+5+6+7 (5 turns). Need correct answer (for now). if debuff alr exist, append timer, says alr have 3 stacks, rage add 5 stacks for total of 8 stacks. 1 stack is lost per either turn.
- UT: base regain lost, echo gain bonus based on base. exp cannot go under 0. wrong answer is logged in grimoire and can be studied anytime player want. add a pending exp in the xp bar to track.
- UT: for question, crawl freecodecamp python certificate test as example.
