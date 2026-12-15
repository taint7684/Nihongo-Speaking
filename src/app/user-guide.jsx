import { useState } from "react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { legacyStudy } from "../lib/features";

const topics = [
  ["today","Hôm nay","Chọn thời lượng và hoàn thành một buổi học",[
    "Bấm Bài hiện tại ở phía trên để chọn bài. Mới bắt đầu thì thử Âm & phát âm trước, sau đó chọn Bài 01.",
    "Chọn Ngày nhẹ 5 phút, Nhanh 10 phút, Chuẩn 30 phút, Sâu 60 phút hoặc Tự do. Dùng mũi tên trên danh sách để ưu tiên phần bạn muốn tập.",
    "Bấm Bắt đầu luyện nói. Tập ngay trong từng hoạt động rồi bấm Xong hoạt động để chuyển tiếp. Muốn tập riêng, chọn chức năng ở menu.",
    "Với buổi 30 phút, thử dành 5 phút nghe và nhại, 5 phút đáp nhanh, 10 phút hội thoại và nhập vai, 5 phút luyện kỹ năng, 5 phút tự nói. Cố gắng dành tổng cộng 18 phút để cất tiếng."
  ]],
  ["lessons","Lộ trình 50 bài","Chọn bài và biết khi nào nên học tiếp",[
    "Chọn chặng và mở bài theo tình huống bạn muốn nói được. Đọc mục tiêu trước khi nghe mẫu.",
    "Đi lần lượt qua các bước của bài. Nghe một lượt, thay một cụm bằng thông tin thật, đáp lại rồi thử nhập vai. Dùng Bước tiếp để chuyển bước.",
    "Chỉ tự xác nhận khi đã thực hành. Hôm sau thử lại không nhìn mẫu. Nếu vẫn cần đọc toàn câu, quay lại bước thay cụm.",
    "Bài 1–25 và 26–50 lần lượt mang nhãn N5 và N4 để định hướng. Học liệu đang chờ duyệt bản xứ."
  ]],
  ["sounds","Âm & phát âm","Tập nhịp trước khi nói cả câu",[
    "Mở Bài 0, chọn nhóm âm và nghe từng mẫu. Gõ một nhịp tay cho mỗi đơn vị âm.",
    "Thử きて (đến đây) và きって (tem). Từ thứ hai có thêm một nhịp ngắt ở っ. Sau đó thử おばさん và おばあさん để nghe nguyên âm dài.",
    "Thu giọng, nghe lại rồi so từng cặp. Mỗi lượt chỉ sửa một điểm như độ dài âm hoặc vị trí ngắt. Nói lại trong một câu ngắn."
  ]],
  ["dialogue","Hội thoại bài học","Nghe theo vai và tự thay lời thoại",[
    "Chọn D1 để nghe mẫu. Lần đầu nghe xem ai đang nói với ai. Lần sau dừng trước lời đáp và tự nói phần của bạn.",
    "Mở D2 để tập biến thể, D3 để tập cách nói thân mật khi bài có mục này, D4 để ứng phó khi tình huống thay đổi.",
    "Trong Thẻ mẫu câu, lấy một ví dụ và thay một cụm. Từ リンです。 hãy đổi sang tên của bạn. Dùng cùng mẫu khi chuyển sang nhập vai."
  ]],
  ["stage","Sân khấu nhập vai","Tập trả lời khi không còn kịch bản",[
    "Chọn Tầng 1 để nói theo kịch bản. Đổi sang Tầng 2 khi bạn chỉ cần từ khóa. Ở Tầng 3, nghe và tự đáp không gợi ý.",
    "Nói trước rồi kiểm tra ô Lời đáp. Sửa bản chép nếu cần và bấm Đối chiếu. Khi bí ở tầng có hỗ trợ, mở Gợi ý thêm từng lần.",
    "Nếu máy nghe sai nhưng bạn đã nói đúng ý, dùng Tự xác nhận đã nói. Nếu chưa nói được, nghe lại rồi thử thêm một lượt.",
    "Khi đối tác nghe nhầm tên, thử いいえ、リンです。 Hãy đổi sang tên thật của bạn ở lượt sau."
  ]],
  ["reflex","Câu phản xạ","Luyện trả lời nhanh và ôn những câu còn chậm",[
    "Ở Cách học, chọn Theo bài để học cùng bài hiện tại. Theo phần hoặc Theo nhóm giúp thu hẹp phạm vi. Ngẫu nhiên dùng để tự kiểm, Đến hạn để ôn, Rảnh tay để nghe và đáp khi không tiện chạm.",
    "Với mỗi câu, nghe lời dẫn → nhại mẫu → đáp nhanh → thay một cụm → nói về mình → tự đánh giá. Thử trả lời trước khi xem nghĩa.",
    "Chọn Chưa nhớ nếu còn cần mẫu, Còn chậm nếu biết nhưng phải nghĩ, Bật ra nếu đáp ngay. Mở Đã bật ra để ôn lại.",
    "Khi đủ 10 câu, làm bài kiểm hoặc chọn Để sau. Đúng ít nhất 8/10 để chuyển sang Đã kiểm. Bài kiểm 50 câu chia 5 vòng, có thể nghỉ giữa các vòng.",
    "Ở Phản xạ chớp, bấm khi bắt đầu đáp rồi nói thành tiếng. Tập một lượt 60 giây và quay lại câu khiến bạn ngập ngừng."
  ]],
  ["speaking","Nói theo chủ đề","Trả lời 5 câu bằng thông tin của bạn",[
    "Chọn Luyện thường và bấm Nghe câu hỏi. Với おなまえは？ hãy thử đáp リンです。 rồi thay リン bằng tên của bạn.",
    "Bấm mic, cho phép ghi âm, nói xong bấm lần nữa để dừng. Nghe bản ghi. Chọn Chép bằng Whisper trên máy hoặc nhập và chỉnh câu trong ô Bạn đã nói.",
    "Bấm Nhận góp ý để đối chiếu. Nếu chưa biết bắt đầu thế nào, dùng Gợi ý hoặc Xem mẫu trước. Nghe bản Vừa sức trước, rồi nghe bản Tự nhiên nhất để học cách mở rộng.",
    "Bấm Lưu cụm để đưa câu vào Sổ tay. Ẩn mẫu, nói lại mà không đọc rồi bấm Câu tiếp. Dùng So giọng để nghe mẫu và bản thu nối tiếp.",
    "Luyện với AI dành cho tài khoản chủ dự án đã cấu hình. Chép qua Groq gửi bản ghi để nhận văn bản. Kiểm tra bản chép trước khi gửi Nhận góp ý. Phản hồi dựa trên chữ, không chấm phát âm."
  ]],
  ["pictures","Tả tranh","Từ gọi tên đồ vật đến tự kể chuyện",[
    "Chọn tranh, phóng to để quan sát và đóng ảnh để quay lại. Bắt đầu bằng người, vật và vị trí, chẳng hạn つくえの上に本があります。",
    "Tập bốn mức theo thứ tự. Tả điều nhìn thấy, nêu ý kiến kèm lý do, kể một chuyện có trước và sau, rồi dạy lại cho người khác.",
    "Ghi một lượt ngắn, nghe lại và thêm một chi tiết. Thử nối hai ý bằng それから rồi nói lại không nhìn gợi ý."
  ]],
  ["free-talk","Free Talk","Duy trì cuộc trò chuyện",[
    "Chọn Trò chuyện để đáp qua lại, Huấn luyện để tập sửa câu hoặc Nhiệm vụ để nói theo mục tiêu. Bắt đầu với tình huống quen thuộc.",
    "Mỗi lượt hãy trả lời rồi hỏi lại một câu. Ví dụ コーヒーが好きです。あなたは？ Nếu nghe chưa rõ, thử もう一度お願いします。",
    "Thu và kiểm tra bản chép trước khi chuyển lượt. Khi AI tắt hoặc lỗi, tiếp tục luyện thường và tự đối chiếu. Cuối buổi kể lại ba ý vừa nói."
  ]],
  ["shadowing","Nhại & kể lại","Bắt nhịp, nhại trễ và kể lại bằng lời riêng",[
    "Ở Xem, chọn một câu rồi bấm Phát. Nghe ở tốc độ 0,75 nếu cần. Đặt A ở đầu đoạn và B ở cuối, sau đó bật Lặp A–B.",
    "Ở Nhại đồng thời, nói theo gần như cùng lúc với mẫu. Sang Nhại trễ, để giọng mẫu đi trước một nhịp rồi bám theo. Tăng dần về tốc độ 1.",
    "Tắt lặp, chuyển sang Kể lại. Không nhìn chữ, nói lại hai ý chính và nghe bản thu. Nếu dùng video YouTube mà video bị chặn, chọn Dùng bài audio thay thế."
  ]],
  ...(!legacyStudy ? [["skills","Phòng kỹ năng","Tập riêng một điểm vướng trong hội thoại",[
    "Nghe và chêm dùng để tập phản hồi ngắn như そうですか。 Số chớp dùng để đọc tiền, giờ, ngày tháng và số điện thoại.",
    "Đổi mức lịch sự để tập chuyển cách nói theo người nghe. Nói vòng để diễn đạt khi quên từ. Thay thế mẫu để đổi một phần câu mà giữ cấu trúc.",
    "Nói trước, bấm Đối chiếu mẫu rồi thử lần nữa. Bấm Đã nói · Tiếp sau khi đã cất tiếng. Dùng ngay một câu vừa tập trong Free Talk."
  ]]] : []),
  ["notebook","Sổ tay","Biến câu đã lưu thành câu của mình",[
    "Ở Nói theo chủ đề, mở Câu trả lời mẫu và bấm Lưu cụm bên cạnh câu muốn nhớ.",
    "Mở Sổ tay trong cùng hồ sơ. Đọc câu một lần, nhìn ra chỗ khác và nói lại. Thay tên, thời gian hoặc địa điểm rồi dùng trong một đoạn hội thoại.",
    "Nếu sổ trống, kiểm tra bạn đang học với hồ sơ khách hay tài khoản Google đã dùng để lưu câu."
  ]],
  ["progress","Tiến bộ","Xem bằng chứng và thử sức nói",[
    "Xem bài hiện tại và các bước đã luyện. Chọn một việc còn khó để luyện lại thay vì chỉ đếm số bài đã mở.",
    "Chọn bài kiểm tra nói N5 hoặc N4 khi muốn thử nhiều tình huống liên tiếp. Thu từng lượt rồi lưu tự đánh giá. Đây là hoạt động luyện tập, không cấp chứng chỉ.",
    "Trong hồ sơ cổng, lưu ngày và bằng chứng thực tế. Ở mốc bài 25 hoặc 50, chọn bản ghi để gửi kèm phiếu cho người nghe. Chỉ nhập đánh giá nghe hiểu và tự nhiên khi có phản hồi thật."
  ]],
  ["settings","Cài đặt","Thử loa, micro, đồng bộ và sao lưu",[
    "Trong Giọng đọc tiếng Nhật, chọn Tự động để ưu tiên MP3. Mở Thử loa bằng MP3 tiếng Nhật và bấm phát. Nếu thời gian chạy nhưng im tiếng, kiểm tra tab bị tắt tiếng, loa và âm lượng trình duyệt.",
    "Nếu nghe được MP3 nhưng câu mới của AI không phát, chọn giọng Nhật nếu máy có. Vào Thử micro, cho phép mic của trang, thu một câu rồi nghe lại. Whisper có thể cần thời gian tải mô hình lần đầu.",
    "Hồ sơ khách lưu trên trình duyệt. Trước khi đổi máy, xuất sao lưu JSON. Đăng nhập cùng tài khoản Google trên cả hai máy, chờ đồng bộ và so mã State Hash.",
    "JSON không chứa âm thanh. Xuất ZIP âm ghi riêng và giữ tệp ở nơi riêng tư. Khi khôi phục, chọn đúng hồ sơ, nhập JSON để xem trước rồi nhập ZIP nếu cần bản thu."
  ]]
];

function fold(text) {
  return text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replaceAll("đ","d");
}

export function UserGuide({go}) {
  const [query,setQuery]=useState("");
  const search=fold(query.trim());
  const matches=topics.filter(topic=>fold(topic.join(" ")).includes(search));
  return <div className="user-guide">
    <section className="box guide-start">
      <h2>Buổi đầu tiên · 10 phút</h2>
      <p>Nghe và nhại 2 phút, đáp 3 câu trong 5 phút, rồi dùng 3 phút cuối để nghe lại và nói không nhìn mẫu.</p>
      <div className="row">
        <button className="action" onClick={()=>go("sounds")}>Tập âm trước <ArrowRight/></button>
        <button onClick={()=>go("speaking")}>Thử nói theo chủ đề</button>
      </div>
    </section>
    <label className="guide-search"><Search/><input type="search" aria-label="Tìm trong hướng dẫn" placeholder="Tìm chức năng, mic, sao lưu…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {matches.map(([id,title,summary,steps])=><details key={id} className="box guide-topic">
      <summary><span><strong>{title}</strong><small>{summary}</small></span><ChevronDown/></summary>
      <ol>{steps.map(step=><li key={step}>{step}</li>)}</ol>
      <button onClick={()=>go(id)}>Mở {title} <ArrowRight/></button>
    </details>)}
    {!matches.length && <div className="box" role="status">Không tìm thấy mục phù hợp. <button onClick={()=>setQuery("")}>Xem tất cả</button></div>}
  </div>;
}
