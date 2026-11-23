# Combat spec v2 — bản test

Module Godot xử lý luật thuần. RNG có seed lưu trong trạng thái. Cùng trạng thái và input phải cho cùng kết quả và cùng chuỗi event. UI phát lại event từ engine. Chi tiết schema và bất biến sẽ nằm trong ENGINE.md.

## Lượt và câu hỏi

1. Ở vùng đầu, Knight khởi chiến. Đòn phủ đầu tốn action T1 kể cả khi sai. Nếu đúng, fixture gây 2 damage (base 1 + bonus 1) trước khi áp Stun T1–T2 và Vulnerable T1–T3. Boss bỏ action T2 và có thể báo tụ lực cuối T3.
2. Lượt lẻ thuộc player, lượt chẵn thuộc địch. Player chọn Attack, Defense hoặc Active Skill. Attack đúng gây base damage, sai gây 0. Defense đúng tạo guard tới hết lượt địch ngay sau đó. Defense sai có thể diễn bằng animation bị vượt qua thế thủ. Active Skill luôn có câu hỏi. Sai vẫn cast, không có hiệu ứng và vẫn vào cooldown. Passive đi cùng Attack hoặc Defense. Fairy hint và skill fairy có tài nguyên riêng. **Rage** là Active Skill của Knight: đúng thì thêm 5 stack Vulnerable, không tốn tài nguyên, CD9. Dùng T3 thì sẵn sàng T12 và dùng lại được từ T13.
3. Địch chọn attack, guard, skill hoặc heal tùy loại, tình trạng và độ khó. Có thể giới hạn heal/skill theo từng loại. Câu hỏi thường xuất hiện ở lượt player. QTE là câu hỏi ngoại lệ ở lượt địch.
4. Lượt player tự kết thúc khi xong action và xử lý liên quan. Địch đang Stun không báo tụ lực. Nếu địch báo tụ lực, hiện animation sau action rồi chờ **End Turn**. MP hồi khi lượt thực sự kết thúc, tức lúc bấm nút nếu chờ. Sang lượt địch mới hiện câu QTE và bắt đầu timer. Nếu địch bị Stun ở lượt đó, địch bỏ action và không có câu QTE.
5. QTE là MCQ 30 giây theo cấu hình thử. Hint khả dụng và đồng hồ vẫn chạy khi đọc hint. Đúng kích hoạt phản ứng ít nhất hai hit: hit đầu áp Stun, gồm Interrupt hủy đòn tụ lực và Vulnerable. Hit gây damage theo sau dùng base với hệ số Vulnerable ×2 và quy trình damage bên dưới. Fixture dùng hai hit. Sai hoặc hết giờ ở chế độ thường thì địch tung đòn đặc biệt một lần. **Casual vẫn có QTE** và giữ phần thưởng khi đúng. Sai hoặc hết giờ thì né, không mất HP/XP.
6. Stun của QTE đúng ở T8 kéo dài T8–T9. Kiểm tra báo tụ lực cuối T9 khi Stun còn hiệu lực, trước khi giảm thời lượng. Nếu trận còn tiếp, T10 là lượt thường và địch có thể báo tụ lực sớm nhất cuối T11. Stun hết hạn riêng với Vulnerable. Áp Stun lên địch đang bị Stun chỉ làm mới thời lượng, không cộng dồn (EN-08). Vulnerable mặc định thêm 2 stack, tính cả lượt áp dụng, và giảm 1 mỗi lượt kết thúc ở cả hai bên. Mọi nguồn đều cộng thời lượng, chưa có trần trong bản test, hệ số damage vẫn ×2. Nếu T8 sẵn 1 stack, QTE thêm 2 thành 3, còn 1 ở đầu T10.

## Sát thương và cứu sống

- Damage mỗi hit tính từ base × hệ số phòng thủ × Vulnerable nếu đích đang có. Làm tròn lên mốc nửa tim, rồi trừ shield, HP và xét cứu. Action một hit áp debuff sau khi damage được xử lý. Với action nhiều hit, hit sau hưởng debuff hit trước đã áp.
- Guard giảm damage còn 0.5×, kể cả đòn special khi QTE thất bại nếu guard còn hiệu lực. Một đòn không guard dùng 1×. Knight parry (passive Counter Stance) chỉ có khi Defense đúng và Counter Stance sẵn sàng, CD 3. Ví dụ dùng ở T5 thì T7 Defense đúng chỉ có guard, T9 lại có parry. Parry chỉ phản ứng với normal action, chặn 100% rồi counter bằng base damage của Knight. Base 1 gây 1, hoặc 2 nếu đích còn Vulnerable. Special và poke không kích hoạt parry.
- Shield là HP tạm, hao trước HP thật. Đòn gốc 2 gặp guard còn 1, shield 1 hấp thụ hết. Bản chơi test chưa có nguồn tạo shield, nhưng engine có ca kiểm shield.
- Poke do timeout gây 0.5 HP cố định, bỏ qua guard/parry và các hệ số damage. Poke đi qua shield trước HP, có thể gây chết và kích hoạt cứu sống.
- Khi HP về 0, kiểm các cơ chế cứu hợp lệ. Với player, **Dawn’s Embrace trước, Chrono Reversal luôn cuối**, rồi mới thua. Mỗi cơ chế cứu tối đa một lần/trận. Khi một cơ chế cứu thành công, giải quyết xong lần lethal đó. Mỗi lần cứu đặt HP hiện tại thành **50% HP tối đa**, ví dụ 4 HP tối đa → 2 HP.
- 50% HP tối đa được làm tròn lên mốc nửa tim. Ví dụ tối đa 4.5 HP thì đứng dậy với 2.5 HP. Dawn’s Embrace tự kích hoạt ở 0 HP nếu Lumi đủ 5 MP. Mức hồi thêm ở lượt sau vẫn cần xác nhận.
- Chrono Reversal bắt đầu 0%, cộng 20% sau mỗi lượt kết thúc. Đủ 100% khi bước vào T6 nếu trận đi qua đủ 5 lượt. Các hiệu ứng phụ cũ còn mở.
- Nếu bên cạn HP hết cơ chế cứu hợp lệ, trận kết thúc. Khi player thua thì chuyển tới cathedral để bắt đầu luồng ôn tập.

## Mana và cooldown

Lumi bắt đầu **4 MP**, giới hạn tạm **−5 đến 10**, hồi **1 MP** ở cuối lượt player khi thức. Mỗi fairy có thể có MP khởi đầu và lượng hồi riêng. Chỉ hồi ở lượt player. Fairy ngủ ngay tại MP ≤ 0, hồi gấp đôi nếu đang ngủ lúc hồi và thức khi MP > 0. Ví dụ MP −2 hồi lên 0 thì vẫn ngủ.

Người chơi chọn trực tiếp một cấp hint, giá tương ứng 1/2/3/4 MP. Hint có thể làm MP âm trong giới hạn. Khi ngủ, fragment chỉ cho hint cấp 1, vẫn tốn 1 MP. Khi ở −5, không chi được thêm. Fairy skill có giá MP yêu cầu đủ MP. Việc mở lại hint đã mua của cùng câu đang là đề xuất miễn phí.

Cooldown bắt đầu ngay khi dùng. Tính theo cả lượt player và địch, kể cả lượt bị stun. Dùng ở T3, CD5 thì đến T8 sẵn sàng, và T9 có thể dùng nếu action cần lượt player. Pause game giữ nguyên lượt.

## Timer

| Độ khó | Câu combat thường | Câu gõ nếu có |
|---|---:|---:|
| Casual | Không giới hạn | Không giới hạn |
| Normal | 600 giây | 1.200 giây |
| Hard | 120 giây | 240 giây |
| Extreme | 60 giây | 120 giây |

Đồng hồ chạy khi câu và đáp án hiện trên màn combat chính. Pause game, kể cả khi mất focus mở menu, dừng đồng hồ. Hint/skill fairy dừng đồng hồ câu thường. Trong QTE thời gian vẫn trôi khi dùng hint. Grimoire mở ngoài combat. Mỗi lần hết giờ câu thường gây một poke. Poke nằm trong lượt player, không tăng lượt, không hồi MP hay tăng Chrono/cooldown và không đổi action kế của địch. Nếu player còn sống, câu hiện tại tiếp tục với thời lượng bằng một nửa, làm tròn lên giây nguyên, tối thiểu 10 giây. Thời lượng đã giảm tiếp tục qua các lượt cùng trận. Normal bắt đầu 600 rồi đến 300, 150, 75, 38, 19 và 10 giây.
