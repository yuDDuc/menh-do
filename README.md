# Mệnh Đồ

Ứng dụng tiếng Việt cho web, Android và iOS. Phần tính toán chạy trên thiết bị. Chọn **Xem lá số mẫu** để thử mà không cần cung cấp ngày sinh.

## Chức năng

- Tử Vi Đẩu Số với bàn 12 cung tương tác, 14 chính tinh, phụ tinh, Tuần Triệt, Tứ Hóa và cách cục. Chọn từng cung để xem tam hợp, đối cung và diễn giải. Sao chép PNG đã ẩn thông tin. Tệp sao lưu hồ sơ mới dùng AES-GCM với mật khẩu riêng, vẫn đọc được JSON cũ.
- Đại hạn, tiểu hạn, sao lưu, tháng và ngày. Mệnh nạp âm, cung phi, Bát Trạch, hướng, màu sắc và vật phẩm gợi ý.
- Bát Tự, nhật chủ, tàng can, đại vận, ngũ hành, so sánh hai người, công việc và tài vận.
- Lịch âm Việt Nam, giờ hoàng đạo, bản đồ sao nhiệt đới, thần số học, gợi ý tên, 64 quẻ và Tarot 78 lá.
- Hồ sơ trên máy, đồng bộ bản sao thủ công qua ChatGPT Sites, hỏi AI theo dữ liệu đang xem. Đọc chính sách trong mục Quyền riêng tư ở chân trang.

## Chạy dự án

Dùng Node.js 24 và npm. Cài bằng `npm ci`, chạy `npm run dev` hoặc `npm run build` rồi `npm run preview`. Bản tĩnh ở dist/client hoạt động độc lập, có bộ nhớ đệm ngoại tuyến sau lần tải đầu. Đăng nhập, ghép máy, đồng bộ và MCP cần Worker chạy trên Sites. Máy chủ preview tĩnh không có các dịch vụ này.

- `npm test` kiểm thử dữ liệu lịch, lá số, chiêm tinh, các API mô phỏng và MCP.
- `node scripts/qa.mjs` sau build kiểm tra giao diện bằng Edge trên Windows hoặc Chromium của Playwright trên hệ khác. Ảnh kiểm tra nằm trong test-results.
- `npm run mobile` tạo bản web, Worker và đồng bộ Capacitor. Mở dự án bằng `npx cap open android` hoặc `npx cap open ios`. Xem [hướng dẫn phát hành](RELEASE.md).
- `node scripts/art.mjs` tạo lại biểu tượng native và màn hình khởi động từ public/mark.svg.

## Dịch vụ và quyền riêng tư

ChatGPT cá nhân dùng cách xem trước, sao chép và dán vào hội thoại. Sau khi kết nối plugin Sites, ChatGPT có thể gọi ba công cụ chỉ đọc qua POST /mcp. Dùng `lap_la_so` với tùy chọn palace để chọn cung, `tra_que` với số quẻ 1–64 và danh sách hào động, `luan_tarot` với đúng ba lá theo thứ tự và chiều đã rút. Bốn chế độ API trực tiếp cần khóa của chính người dùng và có phí theo nhà cung cấp. Khóa chỉ giữ trong bộ nhớ trong lúc mở màn hình hỏi đáp. Có thể sửa tên model nếu tài khoản không có quyền dùng model mặc định. Không đặt khóa chung vào frontend.

Nếu tự triển khai, thay host trong src/services.tsx bằng URL của bạn trước khi build mobile. Khai báo .openai/hosting.json với project_id của Site mới, r2 đặt là BUCKET và capabilities gồm mcp. Chỉ triển khai phần đồng bộ sau lớp xác thực Sites đặt và bảo vệ header oai-authenticated-user-id. Không tin header do người dùng tự nhập khi đưa Worker lên máy chủ khác. Bản sao hồ sơ là tệp JSON riêng theo người dùng. Mã ghép cấp quyền trong 10 phút. Không dùng tài khoản chung cho dữ liệu cá nhân.

## Cơ sở và giới hạn

Năm hạn và tuổi mụ đổi vào Tết theo ngày xem. Tháng nhuận dùng cùng số thứ tự tháng. Ngày sinh từ 1901, giờ UTC+7 cố định. Tọa độ dùng cho cung Mọc. Ngày 23 giờ theo quy ước của thư viện. Nhật hạn đếm thuận từ cung tháng. Bát Tự chỉ đếm tám chữ, chưa xác định dụng thần hay hỷ thần khi chưa xét mùa và cách cục. Phần tên đối chiếu nghĩa trong 30 tên mẫu. Nội dung mang tính tham khảo văn hóa, không phải dự báo đã được kiểm chứng.

Mã nguồn Mệnh Đồ theo [MIT](LICENSE). Thư viện [Nhật Nguyệt](https://github.com/Nhat-Nguyet/nhatnguyet-lunar-ziwei-bazi-numerology) 0.4.0 và [Astronomy Engine](https://github.com/cosinekitty/astronomy) dùng MIT. Dữ liệu tham chiếu và phân đoạn cổ văn © [Nhật Nguyệt](https://nhatnguyet.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), được chọn và trình bày lại. Không nhập các bộ readings hoặc knowledge giới hạn phi thương mại. Lora và Be Vietnam Pro theo OFL. Giữ notices.txt sinh khi build cùng bản phân phối. Tranh nền tạo cho Mệnh Đồ bằng OpenAI.

Bảng màu gốc dùng xanh vực sâu #050F24, xanh đại dương #103A68, lam tinh vân #58C9E9, vàng trăng #F3D596 và trắng sương #EEF5FF.

## Luận Kinh Dịch trên web

`src/zhouyi.json` lưu 64 lời quẻ và 384 lời hào, theo thứ tự từ hào dưới cùng lên. Nguyên văn Chu Dịch thuộc phạm vi công cộng. Phân đoạn từ [Nhật Nguyệt](https://nhatnguyet.org) theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mệnh Đồ trích phần chữ Hán, thêm diễn giải tiếng Việt và câu hỏi thực hành. Đây là cách diễn giải hiện đại, không phải bản dịch sát chữ hay dự báo. Khi có nhiều hào động, đọc tất cả và đổi đúng các hào được chọn. Dụng Cửu và Dụng Lục được ghi chú riêng khi cả sáu hào của Càn hoặc Khôn đều động.

## Luận giải offline 1.4

`src/infer.ts` lọc nguồn, hệ và trạng thái xác minh, duyệt ngược từ đích khi có, rồi suy diễn theo các tiền đề đủ dữ kiện. Các điều kiện loại trừ và ngoại lệ chỉ dùng dữ kiện đầu vào. Chỉ đặt một kết luận vào bộ nhớ khi không có xung đột trong các quy tắc đang thỏa. Không dùng điểm tốt xấu. Mỗi lần sửa kho cần chạy npm test và build lại.

- `src/tuvi.json` và `src/other.json` chứa điều kiện, kết quả và mẫu câu. `src/interpret.ts` tạo dữ kiện, đồ thị cung và sử dụng findPatterns của Nhật Nguyệt. “Xác minh” chỉ nói về đối chiếu phép tính hoặc văn bản, không phải xác thực khoa học. Các liên hệ chủ đề là câu hỏi chiêm nghiệm do Mệnh Đồ biên soạn.
- `src/waite.json` là từ khóa tiếng Việt rút gọn dựa trên A. E. Waite, [The Pictorial Key to the Tarot](https://theemeraldtablet.com/books/waite-pictorial-key-tarot-1910/) (1910), III.2, III.3, III.4 và III.5. Tệp `src/tarot.json` tách câu hỏi chiêm nghiệm khỏi nghĩa bài. Ghi chú bổ sung III.4 về Bảy Cốc ngược đi cùng Ba Cốc xuôi được ghi rõ khi xuất hiện. Không kèm tranh. Thứ tự lặp theo hạng từ Át tới Vua, lần lượt hai xuôi, ba xuôi, hai ngược, ba ngược. Ô trống nghĩa là không dùng. Nghĩa ngược Hai Cốc và các ghi chú theo chủ đề lấy riêng từ mục III.4. Không gán nguyên tố ngoài nguồn và không suy diễn tổ hợp từ từ khóa trùng nhau. Trải ba vị trí do ứng dụng định nghĩa. Câu hỏi chỉ nhận diện một số chủ đề và khoảng thời gian đơn giản, có thể chọn lại.
- Các mục khác chủ yếu đối chiếu dữ liệu đã tính. Chưa bao phủ mọi dị bản, phá cách, chủ đề hoặc quy tắc tương tác. Những gợi ý cũ ngoài khối luận là nội dung tham khảo riêng.
- Ảnh chia sẻ loại bỏ trường nhận dạng trước khi vẽ. Vị trí sao và cung vẫn có thể cho phép suy luận ngược. Không đăng công khai nếu cần bảo mật tuyệt đối. Tệp xuất hồ sơ MD1 dùng PBKDF2 SHA-256 và AES-GCM. Lưu và đồng bộ là hai chức năng riêng, không phải bản chia sẻ đã lược dữ liệu.
