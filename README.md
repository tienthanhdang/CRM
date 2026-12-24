# CRM khách hàng

Ứng dụng CRM một trang (`index.html`, không cần build), có thanh menu bên trái và chạy được trên gói miễn phí của Cloudflare.

## Các mục

- **Home, Reports**: việc hôm nay, phễu bán hàng, email đã gửi, khách theo trạng thái, hoạt động gần đây.
- **Leads, Contacts, Accounts**: khách tiềm năng, toàn bộ khách hàng (tìm kiếm, nhãn, nhập/chép CSV), và công ty gom từ danh bạ.
- **Deals**: bảng Kanban kéo thả theo giai đoạn.
- **Tasks, Meetings, Calls, Feeds**: việc cần làm, cuộc gặp, cuộc gọi, dòng hoạt động chung.
- **Campaigns, Emails**: mẫu thư, chiến dịch nhiều bước, lịch gửi. App chỉ nhắc và soạn sẵn thư, không tự gửi.
- **MCP, Documents, Visits**: chưa làm.

## Lưu dữ liệu

- Trên Cloudflare: dữ liệu nằm trong D1, mọi thiết bị đăng nhập đều thấy. API ở `src/worker.js`.
- Chạy nơi khác: dữ liệu lưu trong `localStorage`, mỗi trình duyệt một bản riêng.

Lần đăng nhập đầu tiên, nếu D1 còn trống, app tự chuyển dữ liệu đang có trong trình duyệt lên.

## Deploy lên Cloudflare Workers (miễn phí)

1. **Workers & Pages** → **Create application** → nối GitHub, chọn repo này, nhánh `main`.
2. Build command để trống, deploy command `npx wrangler deploy`. Database D1 được tạo tự động theo `wrangler.jsonc`.
3. Mở trang web và tạo mật khẩu ngay: người đầu tiên mở app là người đặt mật khẩu.

Mỗi lần push lên `main` sẽ tự deploy lại.

Quên mật khẩu: vào D1 database của app, chạy `UPDATE auth SET hash = NULL`, rồi mở app để tạo mật khẩu mới. Dữ liệu khách hàng vẫn giữ nguyên.

## Chạy thử trên máy

```
npx wrangler dev
```
