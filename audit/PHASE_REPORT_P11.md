# P11 · JLPT và PWA

Trong /progress chọn JLPT → N4. Có 12 câu gốc chia đều nghe TTS, từ vựng, ngữ pháp và đọc hiểu trong src/app/jlpt.jsx. Có liên kết đến đề chính thức và ghi chú kết quả tự làm. Chỉ so ngưỡng khi người học xác nhận có điểm quy đổi trên phiếu. [Hướng dẫn JLPT 2026, trang 2](https://www.jlpt.jp/reference/pdf/guide_2026.pdf#page=2) ghi N4 cần tổng 90, ngôn ngữ và đọc 38, nghe 19. Cần đồng thời đủ cả ba. N5 cần tổng 80 với hai ngưỡng thành phần tương ứng. Không đổi số câu đúng thành điểm thi và không suy ra kỹ năng nói.

Đã thêm biểu tượng 192, 512 và apple-touch-icon, chặn cache API và URL chứa code OAuth, kiểm trang Cài đặt offline sau khi tải bản build. Kiểm trên Chromium với Vite Preview. Đọc [hồi quy](REVIEW-P0-P11.md) và [hướng dẫn Vercel](../docs/VERCEL.md).

CHƯA xác nhận cài ứng dụng trên iPhone và Android thật, quyền mic trong chế độ standalone, URL thật, đồng bộ hai thiết bị và AI thật. 12 câu chỉ đủ thử luồng. Chưa đủ ngân hàng luyện đề hoàn chỉnh.
