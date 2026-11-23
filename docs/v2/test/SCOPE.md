# Phạm vi và tiêu chí bản test v2

- **Nền tảng.** Godot 4, Windows trước. Android là hướng tiếp theo.
- **Bản đồ.** Một khu vực nhỏ, nhiều quái nhìn thấy được và một boss. Knight đi lại và vào combat ngay tại vị trí gặp địch. Camera có thể đổi góc để đọc được trận đấu.
- **Đồ họa.** Pixel art có chiều sâu, ánh sáng và bóng. Camera kiểu isometric, nghiêng khoảng 30–35° và xoay khoảng 45°. Knight có sprite tám hướng. Cách dựng cảnh 2D/3D và thông số asset cần chốt riêng. Bản test có animation, hiệu ứng, SFX và nhạc ở mức đủ đọc được hành động.
- **Nhân vật và câu hỏi.** Knight đi cùng Lumi. Dùng một cụm Python cơ bản có bài học, câu hỏi gốc và Echo. freeCodeCamp Python chỉ dùng để tham chiếu danh sách chủ đề và độ khó. Tự soạn câu hỏi và giải thích. Nếu đề xuất chuyển thể nội dung, kiểm giấy phép và ghi CREDITS.md trước. MCQ là định dạng kiểm flow đầu tiên, có thể tăng từ 4 lên 6 đáp án. Câu gõ có timer riêng nếu đưa vào test.
- **Luồng chơi.** Học một nội dung → khám phá → gặp quái → chọn hành động và trả lời → nhận kết quả chiến đấu và XP → xem tiến độ hoặc ôn ở Grimoire sau trận. Boss cho thấy đòn tụ lực và QTE. Nếu thua, người chơi tỉnh lại ở cathedral và có đường trở lại nội dung cần ôn.
- **Tiêu chí hoàn thành.** Người thử đi được từ điểm bắt đầu tới boss. Trong combat, UI đọc được lượt, action, cảnh báo, HP, shield, MP và trạng thái Lumi. Có thể tái hiện một trận thắng, một trận có cứu sống và một trận thua kèm ôn lại. Dùng [các ca kiểm](TEST-CASES.md) làm bằng chứng.
- **Test mode.** Cho phép chỉnh giá trị ngay trong game để so sánh các cấu hình khi playtest, gồm XP và timer.

Phạm vi test ưu tiên Knight, Lumi và một cụm kiến thức. Nội dung class/fairy khác, các vùng mới và bản Android thuộc các mốc sau. Việc đưa workshop/lab vào bản test còn mở.
