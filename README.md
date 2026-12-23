# English Up — American English PWA

Ứng dụng học tiếng Anh Mỹ trình độ cơ bản (A1–A2), dùng trên iPhone và máy tính.

## Tính năng
- Trang chủ và thống kê tiến độ.
- Bài học mẫu theo chủ đề đời sống.
- Listening: phát đoạn hội thoại bằng giọng đọc trình duyệt, câu hỏi nghe hiểu.
- Speaking: Speech Recognition nếu trình duyệt hỗ trợ; có ô nhập thủ công và AI góp ý.
- Reading: đoạn đọc và câu hỏi.
- Writing: Gemini sửa bài, giải thích lỗi bằng tiếng Việt.
- Từ điển AI: nghĩa, IPA, ví dụ và cách dùng.
- Hội thoại AI theo vai (role-play).
- Sổ từ vựng, lịch sử, điểm, xuất/nhập bản sao lưu.
- PWA manifest + service worker để cài lên màn hình chính và cache giao diện.

## Yêu cầu
- Node.js 20+ (khuyến nghị 22+).
- Tài khoản Google AI Studio và Gemini API key.
- Tài khoản Vercel để deploy.
- HTTPS khi dùng micro/PWA trên thiết bị thật.

## 1. Lấy Gemini API key
1. Mở https://aistudio.google.com/app/apikey
2. Đăng nhập Google và tạo API key.
3. Không dán API key vào `app.js`, HTML hoặc bất kỳ file public nào.

Gemini API có thể tính phí hoặc áp dụng hạn mức theo tài khoản/model/khu vực. Kiểm tra hạn mức và giá hiện hành trước khi dùng thường xuyên.

## 2. Deploy bằng Vercel (khuyến nghị)
1. Giải nén project.
2. Tạo repository GitHub mới và upload toàn bộ nội dung thư mục này.
3. Đăng nhập https://vercel.com/ → Add New → Project → Import Git Repository.
4. Framework Preset: Other. Root Directory: `./`.
5. Trong Project Settings → Environment Variables, thêm:
   - `GEMINI_API_KEY` = API key vừa tạo
   - `GEMINI_MODEL` = `gemini-3.8-flash` (nếu model này không được cấp cho tài khoản, đổi sang model Flash đang hiển thị trong AI Studio)
6. Deploy. Mở URL `.vercel.app` do Vercel cấp.

Có thể thêm biến môi trường trực tiếp tại Vercel Dashboard → Settings → Environment Variables. Sau khi đổi biến, redeploy project.

## 3. Chạy thử trên máy tính
Cài Node.js, mở terminal tại thư mục project:
```bash
npm install
npx vercel login
npx vercel dev
```
Tạo file `.env.local` (không commit lên Git) với:
```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-3.8-flash
```
Mở URL local mà Vercel CLI hiển thị.

## 4. Cài lên iPhone
1. Deploy thành công và mở URL HTTPS bằng Safari.
2. Chạm nút Chia sẻ (hình vuông có mũi tên).
3. Chọn “Thêm vào Màn hình chính” (Add to Home Screen).
4. Đặt tên English Up → Add.
5. Mở app từ biểu tượng mới tạo.

Trên máy tính:
- Chrome/Edge: mở website → chọn biểu tượng Install trên thanh địa chỉ hoặc menu trình duyệt.
- Safari trên macOS Sonoma trở lên: File → Add to Dock.

## 5. Micro và giọng đọc
- Giọng đọc dùng SpeechSynthesis của hệ điều hành/trình duyệt. Danh sách giọng US English khác nhau tùy máy.
- Nhận diện giọng nói dùng Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) nếu trình duyệt hỗ trợ.
- iOS Safari có thể không cung cấp Speech Recognition đồng nhất trên mọi phiên bản/khu vực. Khi không có, dùng ô nhập câu nói thay thế. Ứng dụng không giả vờ chấm âm thanh: Gemini chỉ nhận xét văn bản nhận diện được, không thể đánh giá chính xác phát âm từ transcript.
- Cho phép quyền Microphone khi trình duyệt hỏi. Micro thường cần HTTPS hoặc localhost.

## 6. Lưu trữ và riêng tư
- Từ vựng, điểm và lịch sử lưu bằng localStorage trên trình duyệt hiện tại. Dữ liệu không tự đồng bộ giữa iPhone và máy tính.
- Dùng nút “Xuất dữ liệu” ở tab Tiến độ để sao lưu JSON, sau đó “Nhập dữ liệu” trên thiết bị còn lại.
- Nội dung gửi tới Gemini gồm nội dung bạn nhập và ngữ cảnh cần thiết để xử lý yêu cầu.
- Endpoint có giới hạn đầu vào cơ bản; trước khi mở rộng cho nhiều người dùng, nên thêm xác thực, giới hạn tần suất (rate limit), quota và chống lạm dụng.

## 7. Gỡ lỗi nhanh
- “Chưa cấu hình GEMINI_API_KEY”: kiểm tra Environment Variables trên Vercel và redeploy.
- Lỗi model: thay `GEMINI_MODEL` bằng model Flash đang được cấp trong Google AI Studio.
- Không nghe được: kiểm tra âm lượng, thiết bị đầu ra và giọng en-US đã cài trên máy.
- Không ghi âm được: cấp quyền micro, mở HTTPS, thử Safari/Chrome phiên bản mới; nếu API không hỗ trợ, nhập văn bản.
- Giao diện vẫn mở offline nhưng tính năng AI cần internet.

## Tài liệu chính thức
- Gemini API key: https://aistudio.google.com/app/apikey
- Gemini API docs: https://ai.google.dev/gemini-api/docs
- Vercel Environment Variables: https://vercel.com/docs/projects/environment-variables
- PWA installability: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_Installable
