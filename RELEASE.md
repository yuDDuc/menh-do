# Chuẩn bị phát hành

Tên hiển thị **Mệnh Đồ**. Định danh đề xuất com.yudduc.menhdo cho cả hai nền tảng. Kiểm tra quyền đăng ký định danh trước lần phát hành đầu. Khi đổi định danh, cập nhật Capacitor, Android namespace, package Java, resources và Xcode cùng lúc.

## Android

Cài JDK 21 và SDK Android 36. Sau npm ci, npm test và npm run mobile, vào android và chạy gradlew.bat assembleDebug bundleRelease trên Windows hoặc bash gradlew assembleDebug bundleRelease trên macOS và Linux. APK debug để kiểm tra. AAB release chưa ký nằm trong app/build/outputs/bundle/release. Dùng Android Studio Generate Signed Bundle với upload key của chủ ứng dụng. Giữ khóa ngoài repo, tăng versionCode cho từng lần tải lên Play Console, chạy thử nội bộ trước phát hành.

## iOS

Trên macOS với Xcode hỗ trợ Capacitor 8, mở ios/App/App.xcodeproj sau khi đồng bộ. Kiểm tra Swift Package Manager, Team, Bundle Identifier, Signing & Capabilities, PrivacyInfo.xcprivacy và số build. Thử quyền chia sẻ trên thiết bị thật. Chọn đích iOS Device, Product → Archive → Validate → Distribute App để đẩy lên TestFlight. Bản simulator và build CODE_SIGNING_ALLOWED=NO không cài lên iPhone thật.

## Nội dung cửa hàng

**Tên** Mệnh Đồ

**Mô tả ngắn** Lập lá số Tử Vi, tra lịch Việt và khám phá bản đồ sao ngày sinh.

**Mô tả** Chọn ngày âm hoặc dương, giờ và nơi sinh để tra 12 cung, tứ trụ, vận hạn và hướng nhà. Lưu hồ sơ gia đình trên thiết bị, đối chiếu hai lá số, xem lịch hoặc xuất ảnh. Dùng mục Hỏi AI để tự chọn dịch vụ. Chức năng API yêu cầu tài khoản riêng và có thể phát sinh phí. Nội dung truyền thống dành cho mục đích văn hóa và tự suy ngẫm.

## Trước khi gửi duyệt

- Xác minh URL chính sách riêng tư công khai, thông tin nhà phát hành, email hỗ trợ, quyền đối với logo và tên. Cập nhật biểu mẫu App Privacy và Data safety dựa trên các luồng họ tên, ngày giờ sinh, địa điểm, mã tài khoản, nội dung hỏi đáp và tệp đám mây tùy chọn.
- Thử bản không đăng nhập, chế độ máy bay, ngày nhuận, xoay màn hình, sao chép PNG đã ẩn thông tin, ghép thiết bị, thu hồi dữ liệu, API lỗi và trả lời thật. Kiểm tra khả năng đăng nhập từ mạng ngoài, giới hạn truy cập Site và chính sách từng cửa hàng đối với API do người dùng cung cấp.
- Chụp ảnh cửa hàng từ bản đã ký trên thiết bị đích, sử dụng hồ sơ mẫu. Chỉ gửi sau khi đã kiểm tra quyền truy cập dịch vụ, giá, độ tuổi và thông tin pháp nhân.
- GitHub Actions mobile.yml chạy kiểm thử, build APK, AAB chưa ký, ứng dụng giả lập iOS và biên dịch device chưa ký. Quy trình không chứa khóa và không tự gửi lên cửa hàng.
