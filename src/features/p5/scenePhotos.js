const atlases = {
  "japanese-practice": [
    [1, "Hai người cúi chào khi lần đầu gặp nhau trong sảnh."],
    [2, "Hai đồng nghiệp đang xem sổ và bút trên bàn."],
    [3, "Một khách hỏi nhân viên tại khu bán quần áo."],
    [4, "Một người đang hỏi chuyện tại quầy thư viện."],
    [5, "Một nhóm bạn trò chuyện bên cạnh tàu ở nhà ga."],
    [6, "Bạn bè cùng dùng bữa trưa tại quán."],
    [7, "Một người trao hộp quà sinh nhật cho bạn."],
    [15, "Khách cầm máy ảnh hỏi nhân viên trong phòng triển lãm."],
    null,
    [23, "Khách xem bản đồ và được chỉ đường trên phố."],
    [17, "Dược sĩ trò chuyện với một khách tại quầy thuốc."],
  ],
  everyday: [
    [8, "Hai người chọn hải sản ở một khu chợ đông khách."],
    [9, "Hai người bạn cầm vé trước nhà biểu diễn."],
    [10, "Một người tìm đồ trong túi tại văn phòng."],
    [11, "Một người đang chọn nhiều quả táo ở quầy trái cây."],
    [12, "Một người mặc áo khoác đứng dưới cây lá vàng khi trời có mây."],
    [13, "Một người đang so sánh hai đôi giày trong cửa hàng."],
    [14, "Tài xế giúp khách xếp va li vào cốp xe."],
    [16, "Một sinh viên đeo ba lô và cầm bữa sáng trước cửa nhà."],
    [18, "Một người tập đàn piano vào buổi tối."],
    [19, "Một người ngâm chân trong suối nóng nhìn ra núi."],
    [20, "Hai người bạn xem lịch khi ngồi ở quán cà phê."],
    [21, "Hai cổ động viên trò chuyện trước sân bóng chày."],
  ],
  practical: [
    [22, "Hai người xem một căn hộ có cửa sổ lớn."],
    [24, "Hai người bạn mang thùng giấy vào nhà mới."],
    [25, "Hai người trò chuyện cạnh cửa sổ lúc trời mưa."],
    [26, "Một khách điền giấy tại quầy ngân hàng."],
    [27, "Một khách kéo rèm phòng khách sạn nhìn ra biển."],
    [28, "Một người đeo tai nghe và ghi chép khi học."],
    [29, "Một người cầm chùm chìa khóa cạnh cửa sổ văn phòng."],
    [31, "Hai người xem lịch và tờ giới thiệu du lịch."],
    [32, "Một bệnh nhân đeo khẩu trang nói chuyện với bác sĩ."],
    [33, "Nhân viên bãi xe chỉ vào biển cấm đi vào."],
    [34, "Hai người chuẩn bị rau củ làm bữa tối trong bếp."],
    [35, "Một người đang chỉ đường phía ngoài nhà ga."],
  ],
  advanced: [
    [36, "Một người gọi điện bên cạnh sổ ghi chép."],
    [37, "Hai đồng nghiệp trao đổi tài liệu trước cuộc họp."],
    [38, "Hai người chọn rau củ để chuẩn bị bữa ăn."],
    [39, "Một người đứng dưới ô xem điện thoại trong mưa lớn."],
    [40, "Một hành khách kiểm tra hộ chiếu và vé bên va li."],
    [41, "Một học viên tặng hoa cho giáo viên."],
    [42, "Một người xếp sách và giấy tờ du học vào va li."],
    [43, "Một khách xem thực đơn cạnh cửa sổ có mây đen."],
    [44, "Hai người chỉnh đèn và sắp xếp ghế trong phòng."],
    [45, "Hai đồng nghiệp xem thông báo họp trên điện thoại."],
    [47, "Nhân viên nhà ga nói chuyện với khách dưới trời mưa."],
    [48, "Một quản lý hướng dẫn nhân viên mới tại máy tính."],
  ],
  workplace: [
    [46, "Các đồng nghiệp đang trao đổi trong phòng họp."],
    [49, "Hai nhân viên cúi chào khách trong sảnh công ty."],
    [50, "Nhân viên lễ tân chỉ đường tới phòng cho khách."],
    [30, "Hai người chuẩn bị tài liệu và nước cho cuộc họp."],
  ],
};

const scenesByLesson = new Map();
for (const [atlas, scenes] of Object.entries(atlases)) {
  const columns = atlas === "workplace" ? 2 : 4;
  const rows = atlas === "workplace" ? 2 : 3;
  scenes.forEach((scene, index) => {
    if (!scene) return;
    const [lesson, description] = scene;
    scenesByLesson.set(lesson, {
      description,
      style: {
        aspectRatio: atlas === "workplace" ? "2 / 1" : "1",
        backgroundImage: `url("/scenes/${atlas}.jpg")`,
        backgroundSize: `${columns * 100}% ${rows * 100}%`,
        backgroundPosition: `${(index % columns) * 100 / (columns - 1)}% ${Math.floor(index / columns) * 100 / (rows - 1)}%`,
      },
    });
  });
}

export function getScenePhoto(lesson) {
  return scenesByLesson.get(lesson);
}
