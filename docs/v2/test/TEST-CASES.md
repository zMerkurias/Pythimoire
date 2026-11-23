# Ca kiểm combat v2

Dùng các ca này để đối chiếu bằng tay và làm tiêu chí playtest. Cột kết quả nêu phần kỳ vọng cùng các giả định cần dùng riêng trong fixture.

| Ca | Đầu vào hoặc thao tác | Kết quả kỳ vọng |
|---|---|---|
| C01 · Mở đầu | Knight khởi chiến, base 1, bonus +1, trả lời đúng T1 | Một action, địch mất 2 HP, T2 bị chặn trong ví dụ mở đầu. |
| C02 · Guard | Defense T5 đúng. T6 địch đánh 1 HP | Nhận 0.5 HP với guard thường. Nếu T6 địch heal, guard hết cuối T6. |
| C03 · Parry | Knight đủ điều kiện parry, đòn địch gốc 1 | Knight nhận 0, counter 2. Chạy riêng ca guard để tránh áp counter cho mọi Defense. |
| C04 · Shield | Địch đánh 2, guard 0.5×, shield 1 | Mất 1 shield và giữ nguyên HP. |
| C05 · QTE đúng | Cuối T7 thấy tụ lực, bấm End Turn, trả lời đúng T8 | Player phản ứng và ngắt đòn T8. Vulnerable có hiệu lực T8–T9, hết trước T10. |
| C06 · QTE sai/hết giờ | Sai hoặc hết 30 giây ở T8 khi Knight sẵn parry | Địch chỉ tung đòn đặc biệt một lần và Knight không parry đòn này. |
| C07 · Mana và cứu | Trận bắt đầu 4 MP. T1 và T3 hồi 1 mỗi lượt. T4 chí mạng, Lumi tốn 5 MP. T5 hồi 1. T7 dùng hint cấp 4 | MP đi 4 → 5 → 6 → 1 → 2 → −2 → 0 cuối T7. Không dùng hint T8 thì MP giữ 0. Cuối T9 hồi 2, Lumi thức. |
| C08 · Đáy mana | Lumi ngủ ở −4 MP, xin fragment cấp 1 rồi xin thêm | Lần đầu còn −5, lần hai bị từ chối. |
| C09 · Cooldown | Kỹ năng CD5 dùng T3, T6 có stun | Sẵn sàng ở T8. Kỹ năng cần lượt player dùng được T9. Pause không đếm lượt. |
| C10 · Hai cơ chế cứu | Max HP 4, Lumi đủ MP, Chrono đủ nạp. Nhận một đòn lethal | Lumi dùng một lần, đứng dậy 2 HP, Chrono giữ lại. Đòn lethal sau đó có thể dùng Chrono để đứng dậy 2 HP. Khi hết cứu thì thua và về cathedral. |
| C11 · Timeout | Normal đang hiện câu; pause, mở hint, rồi để hết giờ hai lần | Pause/hint dừng đồng hồ câu thường. Mỗi timeout gây một đòn chen vào. Nếu còn sống, cùng câu chạy tiếp với 300 rồi 150 giây. Timer giảm có sàn 10 giây. |
| C12 · XP và Echo | Đúng với hint cấp 2, QTE đúng với hint cấp 3, sau đó thử ca sai hint cấp 3 | Lần đầu +15 nếu không có bonus, QTE +20. Fixture sai −5, ôn thành công +18 XP tổng. |
| C13 · Casual QTE | Thử cùng câu ở hai nhánh đúng và sai/hết giờ | Cả hai đều thấy câu QTE. Đúng có action phản ứng và thưởng. Sai/hết giờ thì né, HP và XP không bị phạt. |
| C14 · Chrono | Không dùng cứu sống, đi qua T1–T5 | Bắt đầu 0%, cộng 20% mỗi lượt đã kết thúc, sẵn sàng ở T6. |
