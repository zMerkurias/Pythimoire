# Combat spec v2 — bản test

## Lượt và câu hỏi

1. Ở vùng đầu, Knight là bên khởi chiến. Đòn phủ đầu là action tăng cường và tốn action T1 kể cả khi trả lời sai. Fixture đúng gây 2 damage (base 1 + bonus 1) rồi stun boss, gồm Interrupt chặn action T2 và Vulnerable.
2. Sau đó lượt lẻ thuộc player, lượt chẵn thuộc địch. Player chọn Attack, Defense hoặc Active Skill. Attack đúng gây base damage, sai gây 0. Defense đúng tạo guard đến hết lượt địch ngay sau đó. Defense sai có thể diễn bằng animation bị vượt qua thế thủ. Active Skill luôn có câu hỏi. Sai vẫn cast, không có hiệu ứng và vẫn vào cooldown. Passive đi cùng Attack hoặc Defense. Fairy hint và skill fairy có tài nguyên riêng.
3. Địch chọn attack, guard, skill hoặc heal tùy loại, tình trạng và độ khó. Có thể giới hạn heal/skill theo từng loại. Câu hỏi thường xuất hiện ở lượt player. QTE là câu hỏi ngoại lệ ở lượt địch.
4. Lượt player tự kết thúc khi xong action và xử lý liên quan. Nếu địch tụ lực QTE, hiện animation sau action rồi chờ **End Turn**. MP hồi khi lượt thực sự kết thúc, tức lúc bấm nút nếu chờ. Sang lượt địch mới hiện câu QTE và bắt đầu timer.
5. QTE là MCQ 30 giây theo cấu hình thử. Hint khả dụng và đồng hồ vẫn chạy khi đọc hint. Đúng thì player thực hiện action phản ứng của QTE, ngắt đòn đang tụ lực, gây Vulnerable và nhận thưởng QTE theo cấu hình XP. Sai hoặc hết giờ ở chế độ thường thì địch tung đòn đặc biệt một lần. **Casual vẫn hiện câu QTE**. Đúng vẫn có action phản ứng và phần thưởng. Sai hoặc hết giờ thì player né đòn, không mất HP và không bị trừ XP. Bản test dùng 30 giây cho Casual như các chế độ khác để thử, với timeout vô hại.
6. Stun gồm Interrupt và Vulnerable. Interrupt hủy action đang tụ lực. Vulnerable mặc định 2 lượt tính cả lượt áp dụng, trừ khi skill ghi khác. QTE đúng ở T8 hủy đòn T8, Vulnerable còn ở T9 và hết trước T10. Hệ số thử ×2 trên base damage. Đòn phủ đầu Knight chặn T2 theo fixture ở trên.

## Sát thương và cứu sống

- Guard thường giảm damage nhận xuống 0.5×. Một đòn bình thường không có guard dùng 1×. Hỗ trợ nửa tim.
- Knight parry chỉ phản ứng với đòn normal, chặn toàn bộ damage và counter bằng 2× damage gốc theo fixture. Đòn đặc biệt do QTE thất bại không bị parry. Bản test coi đòn chen vào do timeout là ngoài normal action, nên không kích hoạt parry. Còn cần chốt điều kiện kích hoạt, thời hạn, cooldown và cách cộng Vulnerable vào counter.
- Shield là HP tạm, hao trước HP thật. Thứ tự là guard/parry nếu áp dụng → shield → HP → kiểm cứu. Ví dụ đòn gốc 2, guard còn 1, shield 1 hấp thụ hết.
- Khi HP về 0, kiểm các cơ chế cứu hợp lệ. Với player, **Dawn’s Embrace trước, Chrono Reversal luôn cuối**, rồi mới thua. Mỗi cơ chế cứu tối đa một lần/trận. Khi một cơ chế cứu thành công, giải quyết xong lần lethal đó. Mỗi lần cứu đặt HP hiện tại thành **50% HP tối đa**, ví dụ 4 HP tối đa → 2 HP.
- 50% HP tối đa được làm tròn lên mốc nửa tim. Ví dụ tối đa 4.5 HP thì đứng dậy với 2.5 HP. Dawn’s Embrace tự kích hoạt ở 0 HP nếu Lumi đủ 5 MP. Mức hồi thêm ở lượt sau vẫn cần xác nhận.
- Chrono Reversal bắt đầu 0%, cộng 20% sau mỗi lượt kết thúc. Đủ 100% khi bước vào T6 nếu trận đi qua đủ 5 lượt. Các hiệu ứng phụ cũ còn mở.
- Nếu bên cạn HP hết cơ chế cứu hợp lệ, trận kết thúc. Khi player thua thì chuyển tới cathedral để bắt đầu luồng ôn tập.

## Mana và cooldown

Lumi bắt đầu **4 MP**, giới hạn tạm **−5 đến 10**, hồi **1 MP** ở cuối lượt player khi thức. Mỗi fairy có thể có MP khởi đầu và lượng hồi riêng. Chỉ hồi ở lượt player. Fairy ngủ ngay tại MP ≤ 0, hồi gấp đôi nếu đang ngủ lúc hồi và thức khi MP > 0. Ví dụ MP −2 hồi lên 0 thì vẫn ngủ.

Người chơi chọn trực tiếp một cấp hint, giá tương ứng 1/2/3/4 MP. Hint có thể làm MP âm trong giới hạn. Khi ngủ, fragment chỉ cho hint cấp 1, vẫn tốn 1 MP. Khi ở −5, không chi được thêm. Active skill yêu cầu đủ MP. Việc mở lại hint đã mua của cùng câu đang là đề xuất miễn phí.

Cooldown bắt đầu ngay khi dùng. Tính theo cả lượt player và địch, kể cả lượt bị stun. Dùng ở T3, CD5 thì đến T8 sẵn sàng, và T9 có thể dùng nếu action cần lượt player. Pause game giữ nguyên lượt.

## Timer

| Độ khó | Câu combat thường | Câu gõ nếu có |
|---|---:|---:|
| Casual | Không giới hạn | Không giới hạn |
| Normal | 600 giây | 1.200 giây |
| Hard | 120 giây | 240 giây |
| Extreme | 60 giây | 120 giây |

Đồng hồ chạy khi câu và đáp án hiện trên màn combat chính. Pause game, kể cả khi mất focus mở menu, dừng đồng hồ. Hint/skill fairy dừng đồng hồ câu thường. Trong QTE thời gian vẫn trôi khi dùng hint. Grimoire mở ngoài combat. Khi hết giờ câu thường, địch đánh một đòn chen vào. Nếu player còn sống, câu hiện tại tiếp tục với thời lượng bằng một nửa, làm tròn lên giây nguyên, tối thiểu 10 giây. Mỗi lần hết giờ có thể lặp lại đòn chen vào và thời lượng đã giảm tiếp tục qua các lượt trong cùng trận. Normal bắt đầu 600 rồi đến 300, 150, 75, 38, 19 và 10 giây. Cần playtest quan hệ giữa đòn chen vào và action bình thường kế tiếp.
