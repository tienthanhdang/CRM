# CRM khách hàng

Ứng dụng CRM chạy hoàn toàn trên trình duyệt (một file `index.html`, không cần build):

- **Tổng quan**: việc cần làm hôm nay, phễu bán hàng, email đã gửi 8 tuần, khách theo trạng thái, hoạt động gần đây.
- **Khách hàng**: danh bạ, tìm kiếm, lọc trạng thái, nhãn, nhập/chép CSV; hồ sơ từng khách với dòng thời gian (cuộc gọi, gặp mặt, ghi chú, việc cần làm có hạn).
- **Cơ hội**: bảng Kanban kéo thả theo giai đoạn (Mới → Đã liên hệ → Báo giá → Đàm phán → Thắng/Thua), giá trị, ngày chốt.
- **Lịch gửi email**: danh sách hoặc lịch tháng, lặp lại hằng ngày/tuần/tháng, cá nhân hoá `{ten}`, `{congty}`.
- **Mẫu & chiến dịch**: thư viện mẫu email, chiến dịch nhiều bước tự tạo lịch gửi.

## Lưu dữ liệu

Khi chạy ngoài Claude (GitHub Pages, Cloudflare Pages…), dữ liệu lưu trong `localStorage` của trình duyệt — mỗi máy/trình duyệt một bản riêng.

App không tự gửi email: đến giờ nó nhắc và soạn sẵn thư để bạn gửi bằng ứng dụng mail.

## Deploy lên Cloudflare Pages

1. Vào Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Chọn repo `tienthanhdang/CRM`, nhánh `main`.
3. Framework preset: **None**. Build command: để trống. Build output directory: `/`.
4. **Save and Deploy**. Mỗi lần push lên `main` sẽ tự deploy lại.
