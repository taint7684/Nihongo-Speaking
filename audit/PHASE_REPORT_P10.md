# P10 · Chưa đủ điều kiện mở Lô 2

Kiểm tra lại kho sau thay đổi bên ngoài. Có 50 khung và kho cũ data/sentences gồm 1.000 câu. Trong content/lessons chỉ 01–05 đáp ứng cấu trúc đang dùng. 06–49 có 44 bộ trùng cùng 20 câu về bữa trưa, mã phản xạ trễ 100 vị trí, câu hỏi và câu trả lời lệch nhau, thiếu đáp án đọc và ví dụ ngữ pháp sai mục tiêu. 50 thiếu bộ tệp. Không lấy số lượng tệp làm bằng chứng hoàn thành.

Đã giữ tệp gốc tại chỗ và lưu bản chương trình ghi đè cũ ở audit/course-data-incomplete.js.txt. Không chạy lại các trình sinh bản nháp số lượng lớn. scripts/course-data.js hiện chỉ đọc, kiểm tra và cấp học liệu cho Vite. Thẻ tự do cũ giữ dải R-0101–R-1000 theo bài và số trong bài. Nếu đã học bằng bản từng có ID trùng, cần xuất sao lưu và kiểm tra lịch sử. Chưa tự sửa sự kiện cũ.

Mã trong config/lot-1.sha256 khớp mã 100 câu nháp. Chưa có biên bản. Không thay mã hoặc suy diễn đã duyệt. [Gói duyệt Lô 1](LOT-1-REVIEW.md) có hai mã, một cho cả bộ, một cho vùng phản xạ. Bằng chứng duyệt và khóa chính thức là hai việc riêng.

1. Đưa bản sao gói duyệt cho người Nhật hoặc giáo viên, ghi mã câu và đề xuất. Chủ dự án học thử, duyệt riêng. Không ghi nhận xét vào tệp sinh tự động.
2. Chỉ khi có đủ quyết định cho đúng phiên bản mới lập config/lot-1.approval.json. Dùng sha256 của phản xạ, bundle của cả bộ, hai đối tượng teacher và owner có decision, date dạng YYYY-MM-DD và evidence chỉ nơi giữ biên bản, không ghi thông tin riêng tư. Chỉ decision approved của cả hai mới qua. Nếu cần thay nội dung đã có khóa, lưu phiên bản mới và ghi quyết định trước.
3. Chạy npm.cmd run lock-sha -- 1. Mã có sẵn chỉ được kiểm lại, không ghi đè. Khi qua mới thay bản nháp Lô 2 bằng nội dung đã soạn và kiểm từng bài. Chạy npm.cmd run review:lot -- 2, duyệt, khóa rồi dừng sau từng lô.
4. npm.cmd run coverage:course -- --details liệt kê các bài chưa đủ. npm.cmd run coverage:course -- --final phải trả mã khác 0 khi chưa đủ 50 bài và 10 lô đã xác nhận.

Kết quả hiện tại 5 bài, 100 thẻ chuẩn, 0 lô xác nhận. Cổng cuối chưa đạt. Xem [hồi quy](REVIEW-P0-P11.md).
