# Ca kiểm combat v2

Dùng các ca này để đối chiếu bằng tay và làm tiêu chí playtest. Cột kết quả nêu phần kỳ vọng cùng các giả định cần dùng riêng trong fixture.

| Ca | Đầu vào hoặc thao tác | Kết quả kỳ vọng |
|---|---|---|
| C01 · Mở đầu | Knight base 1, bonus +1, đúng T1 rồi Attack đúng T3 | T1 gây 2 trước debuff. T2 bỏ action. T3 Attack gây 2 nhờ Vulnerable và địch có thể báo tụ lực cuối T3. |
| C02 · Guard | Defense T5 đúng. T6 địch đánh 1 HP | Nhận 0.5 HP với guard thường. Nếu T6 địch heal, guard hết cuối T6. |
| C03 · Parry | Knight base 1, đòn normal của địch base 2, parry đủ điều kiện. Chạy với địch có và không có Vulnerable | Knight nhận 0. Counter 1 khi địch không có Vulnerable, 2 khi có. |
| C04 · Shield | Ca engine, địch đánh 2, guard 0.5×, shield 1 | Mất 1 shield và giữ nguyên HP. Bản chơi test chưa có nguồn shield. |
| C05 · QTE đúng | Cuối T7 báo tụ lực, bấm End Turn, đúng T8. Knight base 1, boss chưa có debuff | Phản ứng ít nhất hai hit. Hit đầu Stun T8–T9, hit gây damage kế tiếp gây 2. Cuối T9 không báo tụ lực. T10 hành động thường nếu boss còn sống. |
| C06 · QTE sai/hết giờ | Special base 2, sai hoặc hết 30 giây ở T8. Knight đủ điều kiện parry, thử có và không có guard | Special xảy ra một lần, parry không kích hoạt. Mất 1 HP nếu guard còn hiệu lực, mất 2 nếu không có guard/shield hay hệ số khác. |
| C07 · Mana và cứu | Trận bắt đầu 4 MP. T1 và T3 hồi 1 mỗi lượt. T4 chí mạng, Lumi tốn 5 MP. T5 hồi 1. T7 dùng hint cấp 4 | MP đi 4 → 5 → 6 → 1 → 2 → −2 → 0 cuối T7. Không dùng hint T8 thì MP giữ 0. Cuối T9 hồi 2, Lumi thức. |
| C08 · Đáy mana | Lumi ngủ ở −4 MP, xin fragment cấp 1 rồi xin thêm | Lần đầu còn −5, lần hai bị từ chối. |
| C09 · Cooldown | Kỹ năng CD5 dùng T3, T6 có stun | Sẵn sàng ở T8. Kỹ năng cần lượt player dùng được T9. Pause không đếm lượt. |
| C10 · Hai cơ chế cứu | Max HP 4, Lumi đủ MP, Chrono đủ nạp. Nhận một đòn lethal | Lumi dùng một lần, đứng dậy 2 HP, Chrono giữ lại. Đòn lethal sau đó có thể dùng Chrono để đứng dậy 2 HP. Khi hết cứu thì thua và về cathedral. |
| C11 · Timeout | Normal, HP 4, không shield. Pause, mở hint rồi để hết giờ hai lần cùng câu | Pause/hint dừng timer. Mỗi timeout gây 0.5, HP còn 3.5 rồi 3. Timer 300 rồi 150 giây và có sàn 10. Số lượt, MP, Chrono, CD và action kế của địch không đổi do poke. |
| C12 · XP và Echo | Thử đúng hint cấp 2, QTE đúng hint cấp 3 rồi sai hint cấp 3 ở câu có ít nhất 5 XP. Ôn đúng câu gốc rồi Echo | XP lần lượt +15 nếu không bonus, +20, −5. Ôn đúng hoàn +5 và giảm pending tương ứng. Đúng Echo sau đó ghi +13 cho câu gốc. |
| C13 · Casual QTE | Thử cùng câu ở hai nhánh đúng và sai/hết giờ | Cả hai đều thấy câu QTE. Đúng có action phản ứng và thưởng. Sai/hết giờ thì né, HP và XP không bị phạt. |
| C14 · Chrono | Không dùng cứu sống, đi qua T1–T5 | Bắt đầu 0%, cộng 20% mỗi lượt đã kết thúc, sẵn sàng ở T6. |
| C15 · Rage với opening và QTE | Đầu T3 còn 1 stack từ opening, Rage đúng. Sau đó đúng QTE T8 | Rage thêm 5 thành 6, nếu đứng riêng kéo tới hết T8. QTE ở T8 thêm 2 vào 1 còn lại thành 3. Đầu T10 còn 1 stack dù đã hết Stun, boss đánh thường và counter base 1 gây 2 nếu parry kích hoạt. |
| C16 · Rage không có stack | Đầu T3 địch có 0 stack, Rage đúng | Sau action có 5 stack, phủ T3–T7. Đầu T8 còn 0 nếu không áp thêm. |
| C17 · Nối stack | Địch có 3 stack, Rage đúng | Thành 8 trước khi kết thúc lượt, còn 7 sau khi kết thúc lượt. Hệ số vẫn ×2. |
| C18 · Rage sai | Dùng Rage T3 và trả lời sai, địch đang 0 stack | 0 stack sau action, vào CD9. Sẵn sàng T12, lượt player tiếp theo T13. |
| C19 · Stun trước QTE | Đến T8 boss có Stun còn hiệu lực và có đòn tụ lực đã lên lịch | 0 câu QTE, 0 action địch, 0 damage từ đòn bị hủy. Lượt vẫn kết thúc bình thường. |
| C20 · Poke chí mạng | Player max 4 HP, hiện còn 0.5 HP, shield 0, Lumi chưa dùng cứu, Chrono dưới 100%. Thử Lumi 5 MP và 4 MP | Poke gây 0.5. Với 5 MP, Lumi cứu lên 2 HP và còn 0 MP. Với 4 MP, không có cứu hợp lệ, trận kết thúc. |
| C21 · Pending chạm sàn | Câu có 2 XP, sai hint cấp 3, sau đó ôn đúng câu gốc | Khoản trừ danh nghĩa 5, XP về 0, pending 2. Ôn đúng hoàn 2 XP, pending về 0. |
| C22 · Trần 80 | Câu có 75 XP, chưa từng đúng hint 0. Đúng hint cấp 2 rồi đúng hint 0, không bonus | 75 + 15 bị giới hạn ở 80. Lần đúng hint 0 mở trần và 80 + 25 bị giới hạn ở 100. |
| C23 · Thưởng tốc độ sau timeout | Normal timeout 600 giây một lần rồi đúng không hint. Câu sau đúng không hint sau 15 giây trên timer 300 | Câu đầu +25, không thưởng tốc độ. Câu sau dùng 5% thời gian, +50% → 37.5, làm tròn lên +38 (EN-05). |
| C24 · Counter Stance CD 3 | Defense đúng T5, T7 và T9. Mỗi lượt địch kế tiếp dùng đòn normal base 2 | T6: parry, nhận 0, counter 1. T8: chỉ guard, nhận 1. T10: parry lại. Defense sai thì không guard, không parry, không vào CD. |
| C25 · Áp lại Stun | Engine-only: địch còn 1 Stun, áp Stun 2 | Stun = 2, không phải 3. Vulnerable đi kèm vẫn cộng stack. |
| C26 · Poke liên tiếp | Normal, HP 1, cùng một câu hết giờ hai lần. Chạy với Lumi 5 MP và với 0 MP, Chrono < 100% | Poke 1: còn 0.5 HP, timer 300. Poke 2: lethal. Lumi 5 MP thì cứu lên 2 HP, MP 0, timer 150. 0 MP thì thua, không có thêm event sau `combat_ended`. |
| C27 · Thứ tự ôn | Sai hint cấp 3 (mất 5), rồi chạy hai nhánh: (a) câu gốc rồi Echo, (b) Echo rồi câu gốc | Cả hai nhánh: câu gốc +5 và +13, tổng cộng tương đương. Mỗi `rid` chỉ áp một lần. |
| C28 · Ôn với pending bằng 0 (EN-15) | Sai khi câu có 0 XP và không có pending. Ôn đúng ở hai nhánh Normal: (a) không hint, không bonus; (b) hint cấp 2 và dùng 5% thời gian | Lần sai giữ 0 XP và pending 0, vẫn đánh dấu chờ ôn. Lần đúng nhận (a) +25 hoặc (b) +23 (15 × 1,5 làm tròn lên), rồi xóa trạng thái chờ ôn. |
