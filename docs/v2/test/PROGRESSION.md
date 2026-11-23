# XP, Grimoire và ôn tập — bản test v2

**Một loại XP.** XP dùng chung cho các quy tắc thưởng, phạt và phục hồi. Khi ghi một lần trả lời, lưu loại câu hỏi, dạng kiến thức, tiểu mục, kết quả, cấp hint và điều kiện thời gian để Grimoire hiển thị tiến độ. Các nhóm kiến thức là cách quy tiến độ theo nội dung của cùng hệ XP.

- **Câu → tiểu mục → mục.** XP mỗi câu nằm trong 0–100. Trước lần đúng đầu tiên với hint 0, XP dừng ở 80. Sau lần đó câu có thể đạt 100. Tiểu mục đạt mastery khi mọi câu đạt 100, và mục đạt mastery khi mọi tiểu mục hoàn thành. Lưu số lần đúng/sai.
- **Câu đúng.** Base 25 XP. Hint cấp 1/2/3/4 giữ 80%/60%/40%/20%, tức 20/15/10/5 XP trước thưởng. QTE đúng nhân tổng ×2 sau hint, ví dụ cấp 3 được 20 XP. Câu thường trả lời nhanh giữ đường thưởng tốc độ đang thử, với mốc dùng 5% thời gian được thêm 50%. Câu đã timeout không có thưởng tốc độ, câu sau tính trên timer đã giảm. Casual không thưởng tốc độ nhưng vẫn có thưởng QTE khi đúng.
- **Câu sai và pending XP.** Trừ 50% XP sau hint, trước thưởng QTE. Hint cấp 3 sai có khoản trừ danh nghĩa 5 XP. Câu chỉ còn 2 XP thì thực mất 2 và pending 2. QTE Casual sai hoặc hết giờ không trừ XP. Ghi câu sai vào Grimoire để ôn bất cứ lúc nào và hiển thị khoản pending trên thanh XP. Khi thua, về cathedral và dẫn người chơi tới các câu cần ôn.
- **Hai bước ôn.** Ôn đúng câu gốc hoàn khoản thực mất nếu còn pending. Sai khi XP đã bằng 0 thì không trừ thêm XP hay tăng pending. Khi ôn đúng với pending bằng 0, áp dụng công thức XP câu đúng cùng bonus đủ điều kiện (EN-15). Sau khi ôn đúng, xóa trạng thái chờ ôn. Echo đúng là sự kiện riêng, thưởng 50% base XP, làm tròn lên trong fixture, và ghi cho câu gốc. Ví dụ mất 5 thì đúng câu gốc hoàn +5. Đúng Echo sau đó cộng +13 cho câu gốc.
- **Echo và bài thực hành.** Echo đổi cách hỏi, giữ cùng kiến thức cần vận dụng. Workshop chia bài thành các bước ghép thành một script; lab giao trọn yêu cầu để tự viết script. Hai dạng có thể góp tiến độ. Việc đưa vào bản test, cách chấm và mức thưởng cần chốt.

Defense và QTE đều ghi lần trả lời với đúng loại câu để áp dụng các quy tắc XP và mastery của v2.
