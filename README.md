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

- Có D1 và mật khẩu: dữ liệu nằm trong D1, mọi thiết bị đăng nhập đều thấy. API ở `functions/api/[[path]].js`.
- Thiếu một trong hai: dữ liệu lưu trong `localStorage`, mỗi trình duyệt một bản riêng.

Lần đăng nhập đầu tiên, nếu D1 còn trống, app tự chuyển dữ liệu đang có trong trình duyệt lên.

## Deploy lên Cloudflare Pages

1. **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, chọn repo này, nhánh `main`. Framework preset **None**, build command để trống, output directory `/`.
2. Tạo một D1 database, ví dụ `crm`.
3. Trong project: **Settings** → **Bindings** → **Add** → **D1 database**, tên biến `DB`.
4. **Settings** → **Variables and Secrets** → thêm secret `APP_PASSWORD`. Hãy đặt mật khẩu dài, từ 16 ký tự. Đổi mật khẩu sẽ đăng xuất mọi thiết bị.
5. Deploy lại để cấu hình có hiệu lực.

## Chạy thử trên máy

```
echo "APP_PASSWORD=thu-nghiem" > .dev.vars
npx wrangler pages dev . --d1 DB
```
