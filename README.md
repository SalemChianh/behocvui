# Bé học vui

Ứng dụng web học song ngữ Việt - Anh cho trẻ mầm non, có hình minh họa, giọng đọc, nhạc và trò chơi. Chạy ngay trên trình duyệt của điện thoại, máy tính bảng và máy tính, không cần cài đặt.

**Dùng app:** https://salemchianh.github.io/behocvui/

## Nội dung

- **6 chủ đề:** 10 màu sắc, số đếm 1 đến 10, 32 con vật, 12 loại xe, 12 thẻ công chúa, 16 loại trái cây
- **10 trò chơi:** Đua xe, Thay đồ, Nghe và chọn, Đố bé, Bé tập đếm, Tìm bóng, Bóng bay, Hình nào khác?, Thứ tự số, Lật thẻ
- Chọn đọc tiếng Việt, tiếng Anh hoặc cả hai
- Không quảng cáo, không cần tài khoản. Số sao và lựa chọn của bé chỉ lưu trong trình duyệt trên thiết bị đang dùng.

## Đưa lên GitHub Pages

1. Vào **Settings > Pages** của repository.
2. Ở **Source**, chọn **Deploy from a branch**.
3. Chọn nhánh **main**, thư mục **/ (root)**, rồi bấm **Save**.

Sau ít phút, app có tại https://salemchianh.github.io/behocvui/

## Chạy thử trên máy

Mở qua một máy chủ web nhỏ, vì trình duyệt không tải được file giọng đọc khi mở thẳng `index.html`:

```
python3 -m http.server 8000
```

Sau đó vào `http://localhost:8000`.

## Các file

| File | Nội dung |
| --- | --- |
| `index.html` | Giao diện, bài học và trò chơi |
| `data.js` | Từ, câu và câu đố |
| `art.js` | Hình minh họa SVG |
| `sound.js` | Nhạc và hiệu ứng âm thanh |
| `voices.js` | Vị trí từng câu đọc trong các file mp3 |
| `*.mp3` | Giọng đọc |

Nếu sửa chữ trong `data.js`, cần thu lại câu đọc tương ứng trong file mp3 và cập nhật `voices.js`.

## Ghi nhận

- Giọng đọc được tạo bằng máy với mô hình [Supertonic 3](https://github.com/supertone-inc/supertonic) (giấy phép mô hình: OpenRAIL-M).
- Phông chữ Baloo 2, tải từ Google Fonts.
- Ứng dụng được làm cùng Claude.
