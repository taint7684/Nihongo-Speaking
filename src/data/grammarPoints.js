export const grammarPoints = [
  {
    id: "N5-001",
    lesson: 1,
    level: "N5",
    title: "N1はN2です / じゃありません / ですか",
    formula: "N1 は N2 です\nN1 は N2 じゃありません\nN1 は N2 ですか",
    explanation: "`は` chỉ chủ đề câu. `です` là động từ liên kết lịch sự (polite). Phủ định dùng `じゃありません` (hoặc `ではありません`正式 hơn). Câu hỏi thêm `か` ở cuối.",
    usage: {
      when: ["Giới thiệu tên, nghề nghiệp, quốc tịch, danh tính", "Xác nhận hoặc phủ định thông tin về danh tính/thuộc tính", "Hỏi thông tin cơ bản về người/vật"],
      whenNot: ["Diễn tả hành động (dùng Vます)", "Diễn tả trạng thái tính từ (dùng い/な-Adjです)", "Văn phong quá thân mật (dùng 普通体: だ/じゃない/？)"]
    },
    commonErrors: [
      { wrong: "私は学生だです", correct: "私は学生です", reason: "`だ` (普通体) và `です` (丁寧語) không dùng cùng lúc" },
      { wrong: "田中さんは先生じゃありませんか", correct: "田中さんは先生じゃありません / 先生ですか", reason: "Phủ định `じゃありません` và hỏi `ですか` không gộp được" },
      { wrong: "これは本ではありません", correct: "これは本じゃありません / ではありません", reason: "`ではありません` mới là dạng đầy đủ, `じゃありません` là dạng nói chuyện" }
    ],
    examples: [
      { ja: "私はリンです。", kana: "わたしはリンです。", vi: "Tôi là Linh.", context: "Tự giới thiệu tên" },
      { ja: "ベトナム人です。", kana: "べとなむじんです。", vi: "Tôi là người Việt Nam.", context: "Giới thiệu quốc tịch" },
      { ja: "田中さんは医者じゃありません。", kana: "たなかさんはいしゃじゃありません。", vi: "Anh Tanaka không phải là bác sĩ.", context: "Phủ định nghề nghiệp" },
      { ja: "これは私の傘ですか。", kana: "これはわたしのかさですか。", vi: "Cái ô này là của tôi à?", context: "Hỏi xác nhận sở hữu" },
      { ja: "山田さんは課長です。", kana: "やまださんはかちょうです。", vi: "Anh Yamada là trưởng phòng.", context: "Công việc: giới thiệu cấp trên" }
    ],
    dialogue: [
      { speaker: "A", ja: "佐藤さんはエンジニアですか。", kana: "さとうさんはエンジニアですか。", vi: "Anh Sato là kỹ sư à?" },
      { speaker: "B", ja: "いいえ、デザイナーです。", kana: "いいえ、デザイナーです。", vi: "Không, là nhà thiết kế." }
    ],
    speakingTask: "Hãy nói 1-2 câu giới thiệu nghề nghiệp hoặc vai trò của bạn trong công việc/đoàn thể, dùng đúng mẫu NはNです。"
  },
  {
    id: "N5-002",
    lesson: 1,
    level: "N5",
    title: "Nも",
    formula: "N も です / じゃありません / ですか",
    explanation: "`も` thay thế `は` khi muốn nói 'cũng', 'cả'. Dùng khi chủ ngữ giống hệt chủ ngữ trước về thuộc tính/nghề nghiệp/quốc tịch.",
    usage: {
      when: ["Nói thêm người/vật cũng có thuộc tính giống nhau", "Trả lời khẳng định điểm chung", "Hỏi xem có điểm chung không"],
      whenNot: ["Chủ ngữ khác hoàn toàn (dùng は)", "So sánh đối lập (dùng は...が)"]
    },
    commonErrors: [
      { wrong: "私も学生です。私も会社員です。", correct: "私も学生ですが、会社員でもあります。", reason: "Một người không thể cùng lúc là sinh viên và nhân viên (trừ làm thêm), cần `が`/`でも`" },
      { wrong: "田中さんも学生じゃありません。", correct: "田中さんも学生じゃありません。", reason: "Đúng ngữ pháp nhưng ngữ cảnh kỳ lạ - thường dùng `も` cho khẳng định" }
    ],
    examples: [
      { ja: "リンさんも学生です。", kana: "リンさんもがくせいです。", vi: "Linh cũng là sinh viên.", context: "Điểm chung nghề nghiệp" },
      { ja: "私もベトナム人です。", kana: "わたしもベトナムじんです。", vi: "Tôi cũng là người Việt Nam.", context: "Điểm chung quốc tịch" },
      { ja: "ケンさんも先生ですか。", kana: "ケンさんもせんせいですか。", vi: "Ken cũng là giáo viên à?", context: "Hỏi điểm chung" },
      { ja: "これは私の傘です。それも私のです。", kana: "これはわたしのかさです。それもわたしのです。", vi: "Cái này là ô của tôi. Cái kia cũng của tôi.", context: "Sở hữu nhiều vật" },
      { ja: "山田さんも課長です。", kana: "やまださんもかちょうです。", vi: "Anh Yamada cũng là trưởng phòng.", context: "Công việc: cùng chức danh" }
    ],
    dialogue: [
      { speaker: "A", ja: "マイさんは学生ですか。", kana: "マイさんはがくせいですか。", vi: "Mai là sinh viên à?" },
      { speaker: "B", ja: "はい、学生です。リンさんも学生ですか。", kana: "はい、がくせいです。リンさんもがくせいですか。", vi: "Vâng. Linh cũng là sinh viên à?" }
    ],
    speakingTask: "Hãy nói 1 câu về điểm chung với người bạn/đồng nghiệp (quốc tịch, nghề, sở thích) dùng Nも。"
  },
  {
    id: "N5-003",
    lesson: 2,
    level: "N5",
    title: "これ／それ／あれ／どれ、この／その／あの＋N、ここ／そこ／あそこ／どこ",
    formula: "これ／それ／あれ／どれ (đại từ chỉ vật)\nこのN／そのN／あのN／どのN (tính từ chỉ định)\nここ／そこ／あそこ／どこ (đại từ chỉ nơi)",
    explanation: "Hệ thống `こ・そ・あ・ど`: `こ-` gần người nói, `そ-` gần người nghe, `あ-` xa cả hai, `ど-` hỏi. `これ/それ/あれ/どれ` đứng độc lập. `この/その/あの/どの` luôn đi kèm danh từ.",
    usage: {
      when: ["Chỉ đồ vật/vị trí trong không gian hội thoại", "Hỏi tên đồ vật/địa điểm", "Xác nhận đồ vật của ai"],
      whenNot: ["Chỉ người (dùng この人/その人/あの人/どなた)", "Chỉ hướng di chuyển (d用 こちら/そちら/あちら/どちら)"]
    },
    commonErrors: [
      { wrong: "これは本ですか。あれはペンです。", correct: "これは本ですか。それはペンです。", reason: "`あれ` chỉ vật xa cả hai, mà người nghe cầm bút → dùng `それ`" },
      { wrong: "この人は誰ですか。", correct: "この人は誰ですか。 / あの人は誰ですか。", reason: "Đúng ngữ pháp nhưng nếu người đó xa → nên dùng `あの人`" }
    ],
    examples: [
      { ja: "これは何ですか。", kana: "これはなんですか。", vi: "Đây là cái gì?", context: "Cầm vật gần tay hỏi" },
      { ja: "それは私の本です。", kana: "それはわたしのほんです。", vi: "Đó là sách của tôi.", context: "Vật gần người nghe" },
      { ja: "あそこは図書館ですか。", kana: "あそこはとしょかんですか。", vi: "Đằng kia là thư viện à?", context: "Chỉ nơi xa" },
      { ja: "どのボールペンですか。", kana: "どのボールペンですか。", vi: "Cái bút bi nào?", context: "Hỏi chọn trong nhiều cái" },
      { ja: "受付はこちらです。", kana: "うけつけはこちらです。", vi: "Quầy tiếp tân ở đây.", context: "Công việc: chỉ đường lịch sự" }
    ],
    dialogue: [
      { speaker: "A", ja: "すみません、これは何の本ですか。", kana: "すみません、これはなんのほんですか。", vi: "Xin lỗi, đây là sách gì?" },
      { speaker: "B", ja: "あれは辞書です。", kana: "あれはじしょです。", vi: "Đó kia là từ điển." }
    ],
    speakingTask: "Hãy chỉ 3 vật quanh bạn và nói: 'Đây là...', 'Đó là...', 'Kia là...' đầy đủ 3 cấp độ khoảng cách."
  },
  {
    id: "N5-004",
    lesson: 2,
    level: "N5",
    title: "N1のN2 (sở hữu / thuộc về / quan hệ)",
    formula: "N1 の N2",
    explanation: "`の` nối 2 danh từ: N1 là chủ sở hữu / nơi thuộc / quan hệ, N2 là vật/người được sở hữu. Thứ tự: [Chủ sở hữu] の [Vật/Sở hữu].",
    usage: {
      when: ["Nói đồ của ai: 私の本, 田中さんの傘", "Nói thuộc về tổ chức: 会社の車, 大学の先生", "Nói quan hệ: 父の友達, 日本の文化"],
      whenNot: ["Chủ ngữ câu (dùng は/が)", "Vị trí địa điểm (dùng に/で)"]
    },
    commonErrors: [
      { wrong: "本の私です。", correct: "私の本です。", reason: "Thứ tự ngược: chủ sở hữu (私) phải đứng trước `の`" },
      { wrong: "日本語の学生です。", correct: "日本語の学生です。", reason: "Đúng ngữ pháp nhưng nghĩa là 'sinh viên học tiếng Nhật' không phải 'sinh viên người Nhật'" }
    ],
    examples: [
      { ja: "これは私の傘です。", kana: "これはわたしのかさです。", vi: "Đây là ô của tôi.", context: "Sở hữu cá nhân" },
      { ja: "田中さんの車です。", kana: "たなかさんのくるまです。", vi: "Đó là xe của anh Tanaka.", context: "Sở hữu người khác" },
      { ja: "日本の会社です。", kana: "にほんのかいしゃです。", vi: "Là công ty Nhật Bản.", context: "Thuộc về quốc gia" },
      { ja: "友達の写真です。", kana: "ともだちのしゃしんです。", vi: "Đây là ảnh bạn tôi.", context: "Quan hệ bạn bè" },
      { ja: "部長の指示です。", kana: "ぶちょうのしじです。", vi: "Đây là chỉ đạo của trưởng phòng.", context: "Công việc: mệnh lệnh cấp trên" }
    ],
    dialogue: [
      { speaker: "A", ja: "このかばんはだれのですか。", kana: "このかばんはだれのですか。", vi: "Chiếc cặp này là của ai?" },
      { speaker: "B", ja: "リンさんのです。", kana: "リンさんのです。", vi: "Của Linh." }
    ],
    speakingTask: "Hãy nói 2 câu: (1) đồ vật của bạn, (2) đồ vật của đồng nghiệp/người quen, dùng N1のN2."
  },
  {
    id: "N5-005",
    lesson: 3,
    level: "N5",
    title: "Vます / ません / ました / ませんでした",
    formula: "Động từ thể 基本形 → ます形\nVます (hiện tại/tương lai)\nVません (phủ định)\nVました (quá khứ)\nVませんでした (quá khứ phủ định)",
    explanation: "Thể `ます` là dạng lịch sự của động từ. Không chia theo chủ ngữ. Thêm `ん` cho phủ định, `た` cho quá khứ. `ませんでした` = `ません` + `でした`.",
    usage: {
      when: ["Nói về thói quen, lịch trình, kế hoạch (hiện tại/tương lai)", "Kể lại hành động đã xong (quá khứ)", "Từ chối lịch sự"],
      whenNot: ["Thân mật (dùng 普通体: 辞書形/た形/ない形)", "Hành động đang diễn ra ngay (dùng ています)", "Yêu cầu (d용 てください)"]
    },
    commonErrors: [
      { wrong: "行きませんでしたか。", correct: "行きませんでした。 / 行きましたか。", reason: "Không kết hợp phủ định quá khứ với `か` để hỏi (khi ý là xác nhận). Dùng `行きましたか`" },
      { wrong: "食べますた。", correct: "食べました。", reason: "`ました` đã bao gồm quá khứ, không thêm `た`" },
      { wrong: "勉強しません。", correct: "勉強しません。", reason: "Đúng nhưng nếu là 'không có thói quen học' thì tự nhiên hơn '勉強しない'" }
    ],
    examples: [
      { ja: "朝ごはんを食べます。", kana: "あさごはんをたべます。", vi: "Tôi ăn sáng.", context: "Thói quen hàng ngày" },
      { ja: "コーヒーを飲みません。", kana: "コーヒーをのみません。", vi: "Tôi không uống cà phê.", context: "Sở thích (phủ định)" },
      { ja: "昨日、映画を見ました。", kana: "きのう、えいがをみました。", vi: "Hôm qua tôi xem phim.", context: "Quá khứ cụ thể" },
      { ja: "会議に出ませんでした。", kana: "かいぎにでませんでした。", vi: "Tôi không tham gia họp.", context: "Quá khứ phủ định" },
      { ja: "明日は休みます。", kana: "あしたはやすみます。", vi: "Ngày mai tôi nghỉ.", context: "Kế hoạch tương lai" }
    ],
    dialogue: [
      { speaker: "A", ja: "毎朝、何を食べますか。", kana: "まいあさ、なにをたべますか。", vi: "Mỗi sáng bạn ăn gì?" },
      { speaker: "B", ja: "パンを食べます。コーヒーも飲みます。", kana: "パンをたべます。コーヒーものみます。", vi: "Ăn bánh mì. Cũng uống cà phê." }
    ],
    speakingTask: "Hãy kể 3 việc bạn làm mỗi sáng và 1 việc bạn KHÔNG làm, dùng ます/ません."
  },
  {
    id: "N5-006",
    lesson: 3,
    level: "N5",
    title: "NをVます / NにVます / NでVます / NへVます",
    formula: "N を Vます (trục tiếp thể)\nN に Vます (thời điểm / đích đến / sự tồn tại)\nN で Vます (nơi diễn ra hành động)\nN へ Vます (hướng di chuyển)",
    explanation: "Trợ từ chỉ vai trò của danh từ trong câu. `を` cho đối tượng. `に` đa nghĩa: thời điểm (3時に), đích đến (東京に), tồn tại (部屋に). `で` cho nơi làm việc/hành động (図書館で勉強します). `へ` chỉ hướng (大阪へ).",
    usage: {
      when: ["`を`: tận ngữ của động từ tự (たべます, みます, かいます)", "`に`: giờ (7時に), nơi đến (学校に), nơi có (部屋にあります)", "`で`: nơi làm (会社で), công cụ (バスで), ngôn ngữ (日本語で)", "`へ`: hướng đi (家へ, 駅へ) - có thể thay bằng に"],
      whenNot: ["Tự động từ không có tận ngữ (いきます, きます, かえります) → không dùng を", "Nơi tồn tại người/vật (います/あります) → dùng に, không dùng で"]
    },
    commonErrors: [
      { wrong: "図書館に勉強します。", correct: "図書館で勉強します。", reason: "Nơi làm việc/hành động dùng `で`, không phải `に`" },
      { wrong: "バスに行きます。", correct: "バスで行きます。", reason: "Phương tiện di chuyển dùng `で` (công cụ), `に` chỉ đích đến" },
      { wrong: "7時に会議があります。", correct: "7時に会議があります。", reason: "Đúng - `に` chỉ thời điểm sự kiện" }
    ],
    examples: [
      { ja: "バスで会社へ行きます。", kana: "バスでかいしゃへいきます。", vi: "Đi xe buýt đến công ty.", context: "Phương tiện + hướng đi" },
      { ja: "図書館で日本語を勉強します。", kana: "としょかんでにほんごをべんきょうします。", vi: "Học tiếng Nhật ở thư viện.", context: "Nơi làm + tận ngữ" },
      { ja: "8時に家を出ます。", kana: "はちじにいえをでます。", vi: "Rời nhà lúc 8 giờ.", context: "Thời điểm + nơi xuất phát" },
      { ja: "デパートで服を買います。", kana: "デパートでふくをかいます。", vi: "Mua áo ở trung tâm thương mại.", context: "Nơi mua + vật mua" },
      { ja: "会議室で会議があります。", kana: "かいぎしつでかいぎがあります。", vi: "Có họp ở phòng họp.", context: "Công việc: nơi tổ chức sự kiện" }
    ],
    dialogue: [
      { speaker: "A", ja: "どこで昼ごはんを食べますか。", kana: "どこでひるごはんをたべますか。", vi: "Bạn ăn trưa ở đâu?" },
      { speaker: "B", ja: "社食で食べます。", kana: "しゃしょくでたべます。", vi: "Ăn ở cà-tin công ty." }
    ],
    speakingTask: "Hãy nói 3 câu: (1) nơi bạn làm việc/học, (2) phương tiện đi làm, (3) giờ bạn bắt đầu làm, dùng đúng trợ từ."
  },
  {
    id: "N5-007",
    lesson: 4,
    level: "N5",
    title: "います (người/động vật) / あります (đồ vật/thực vật)",
    formula: "場所 に 人/動物 が います\n場所 に 物/植物 が あります",
    explanation: "`います` cho sinh vật (người, động vật). `あります` cho vô tri (đồ vật, cây cối, sự kiện). Cả hai đều dùng `に` cho nơi tồn tại, `が` cho chủ thể tồn tại. Không dùng `は` cho chủ thể mới xuất hiện.",
    usage: {
      when: ["Có người/động vật ở đâu: 公園に犬がいます", "Có đồ vật/cây ở đâu: 部屋に机があります", "Sự kiện: 明日、パーティーがあります"],
      whenNot: ["Sở hữu (dùng の), vị trí xác định (dùng は...です: 机はここにあります)"]
    },
    commonErrors: [
      { wrong: "部屋に本があります。机の上にあります。", correct: "部屋に本があります。机の上にあります。", reason: "Đúng nhưng câu 2 thiếu chủ thể. Nên nói: 本は机の上にあります。" },
      { wrong: "田中さんがいます。", correct: "田中さんがいます。", reason: "Đúng ngữ pháp nhưng thiếu nơi. Thường: 田中さんは会議室にいます。" },
      { wrong: "木があります。", correct: "木があります。", reason: "Đúng nhưng thiếu nơi. Nên: 庭に木があります。" }
    ],
    examples: [
      { ja: "家族は四人います。", kana: "かぞくはよにんいます。", vi: "Gia đình có 4 người.", context: "Số lượng người" },
      { ja: "部屋に机があります。", kana: "へやにつくえがあります。", vi: "Trong phòng có bàn.", context: "Đồ vật trong phòng" },
      { ja: "駅に友達がいます。", kana: "えきにともだちがいます。", vi: "Ở ga có bạn tôi.", context: "Người ở nơi công cộng" },
      { ja: "公園に花があります。", kana: "こうえんにはながあります。", vi: "Công viên có hoa.", context: "Thực vật" },
      { ja: "来週、会議があります。", kana: "らいしゅう、かいぎがあります。", vi: "Tuần sau có họp.", context: "Công việc: sự kiện" }
    ],
    dialogue: [
      { speaker: "A", ja: "ご家族は何人ですか。", kana: "ごかぞくはなんにんですか。", vi: "Gia đình bạn mấy người?" },
      { speaker: "B", ja: "四人います。父と母と姉がいます。", kana: "よにんいます。ちちとははとあねがいます。", vi: "4 người. Có bố, mẹ, chị gái." }
    ],
    speakingTask: "Hãy mô tả phòng làm việc/phòng ngủ của bạn: có bao nhiêu người, đồ gì, dùng います/あります."
  },
  {
    id: "N5-008",
    lesson: 4,
    level: "N5",
    title: "Nの上／下／前／後ろ／中／外／隣／近く (vị trí)",
    formula: "N1 の 位置 に N2 が います／あります\nN1 は N2 の 位置 です",
    explanation: "Từ chỉ vị trí đứng sau `の`. Dùng `に` cho nơi tồn tại, `は` cho mô tả vị trí của chủ đề. `近く` = gần, `隣` = bên cạnh.",
    usage: {
      when: ["Mô tả vị trí vật/người: 机の上に本があります", "Hỏi vị trí: トイレはどこですか → ここです / あそこです", "Chỉ đường: 駅の前です"],
      whenNot: ["Di chuyển (dùng へ/に Vます), sở hữu (dùng の)"]
    },
    commonErrors: [
      { wrong: "本は机の上にあります。", correct: "本は机の上にあります。", reason: "Đúng - dùng `は` vì sách là chủ đề đã biết" },
      { wrong: "机の上にあります。本が。", correct: "机の上に本があります。", reason: "Thứ tự tự nhiên: Nơi + Chủ thể + います/あります" }
    ],
    examples: [
      { ja: "テーブルの上に本があります。", kana: "テーブルのうえにほんがあります。", vi: "Trên bàn có sách.", context: "Vị trí đồ vật" },
      { ja: "椅子の下に猫がいます。", kana: "イスのしたにねこがいます。", vi: "Dưới ghế có mèo.", context: "Vị trí động vật" },
      { ja: "駅の前にバス停があります。", kana: "えきのまえにバスていがあります。", vi: "Trước ga có trạm xe buýt.", context: "Công cộng: vị trí công cộng" },
      { ja: "私の部屋は二階です。", kana: "わたしのへやはにかいです。", vi: "Phòng tôi ở tầng 2.", context: "Vị trí phòng" },
      { ja: "会議室の隣に資料室があります。", kana: "かいぎしつのとなりにしりょうしつがあります。", vi: "Bên cạnh phòng họp có phòng tài liệu.", context: "Công việc: bố trí văn phòng" }
    ],
    dialogue: [
      { speaker: "A", ja: "トイレはどこですか。", kana: "トイレはどこですか。", vi: "Nhà vệ sinh ở đâu?" },
      { speaker: "B", ja: "エレベーターの隣です。", kana: "エレベーターのとなりです。", vi: "Bên cạnh thang máy." }
    ],
    speakingTask: "Hãy mô tả 5 vật trong phòng của bạn với vị trí: trên, dưới, trước, sau, bên cạnh."
  },
  {
    id: "N5-009",
    lesson: 5,
    level: "N5",
    title: "Nが好きです / きらいです / じょうずです / へたです / ほしいです",
    formula: "N が 好きです / 嫌いです / 上手です / 下手です / ほしいです",
    explanation: "Tính từ `な` biểu cảm xúc/kỹ năng dùng `が` cho đối tượng. `好き/嫌い` (thích/ghét), `上手/下手` (giỏi/dở), `ほしい` (muốn có). Phủ định: `好きじゃありません` / `好きではありません`.",
    usage: {
      when: ["Nói sở thích: 魚が好きです", "Nói khát vọng: 車がほしいです", "Đánh giá kỹ năng: 日本語が上手です"],
      whenNot: ["Muốn làm gì (dùng Vたいです), yêu cầu (d용 をください/をお願いします)"]
    },
    commonErrors: [
      { wrong: "私は寿司が好きです。", correct: "寿司が好きです。", reason: "Chủ ngữ `私` thường bỏ qua. `が` đã chỉ đối tượng cảm xúc" },
      { wrong: "本をほしいです。", correct: "本がほしいです。", reason: "`ほしい` là tính từ, dùng `が`, không phải `を`" }
    ],
    examples: [
      { ja: "魚が好きです。", kana: "さかながすきです。", vi: "Tôi thích cá.", context: "Sở thích ăn uống" },
      { ja: "カラオケが嫌いです。", kana: "カラオケがきらいです。", vi: "Tôi ghét karaoke.", context: "Sở thích giải trí" },
      { ja: "日本語が上手ですね。", kana: "にほんごがじょうずですね。", vi: "Bạn tiếng Nhật giỏi nhỉ.", context: "Khuyến khích" },
      { ja: "新しい辞書がほしいです。", kana: "あたらしいじしょがほしいです。", vi: "Tôi muốn từ điển mới.", context: "Khát vọng vật" },
      { ja: "プレゼンが苦手です。", kana: "プレゼンがにがてです。", vi: "Tôi dở thuyết trình.", context: "Công việc: kỹ năng mềm" }
    ],
    dialogue: [
      { speaker: "A", ja: "何が好きですか。", kana: "なにがすきですか。", vi: "Bạn thích món gì?" },
      { speaker: "B", ja: "ラーメンが好きです。", kana: "ラーメンがすきです。", vi: "Tôi thích ramen." }
    ],
    speakingTask: "Hãy nói 2 món ăn bạn thích, 1 món không thích, 1 kỹ năng bạn giỏi, 1 vật bạn muốn mua."
  },
  {
    id: "N5-010",
    lesson: 5,
    level: "N5",
    title: "Nをください / をお願いします / いくらですか",
    formula: "N を ください (yêu cầu vật)\nN を お願いします (yêu cầu dịch vụ/món/đặc biệt)\nN は いくらですか (hỏi giá)",
    explanation: "`ください` dùng cho vật cụ thể, mang tính trực tiếp. `お願いします` lịch sự hơn, dùng cho món ăn, dịch vụ, hoặc khi chỉ vào menu. `いくらですか` hỏi giá cả.",
    usage: {
      when: ["Mua hàng/đặt món: これをください, 水をお願いします", "Hỏi giá: これは いくらですか", "Chỉ định số lượng: これを二つください"],
      whenNot: ["Yêu cầu hành động (d用 てください), mời (d用 どうぞ)"]
    },
    commonErrors: [
      { wrong: "メニューをください。", correct: "メニューをお願いします。", reason: "Thực đơn là dịch vụ/thông tin → `お願いします` tự nhiên hơn" },
      { wrong: "いくらですか。", correct: "これは いくらですか。", reason: "Thiếu chủ đề `これは` - không rõ hỏi món gì" }
    ],
    examples: [
      { ja: "これをください。", kana: "これをください。", vi: "Cho tôi cái này.", context: "Chỉ vật mua" },
      { ja: "コーヒーを一つお願いします。", kana: "コーヒーをひとつおねがいします。", vi: "Cho tôi một cà phê.", context: "Đặt món lịch sự" },
      { ja: "このケーキはいくらですか。", kana: "このケーキはいくらですか。", vi: "Chiếc bánh này bao nhiêu?", context: "Hỏi giá" },
      { ja: "水をお願いします。", kana: "みずをおねがいします。", vi: "Cho tôi xin nước.", context: "Yêu cầu dịch vụ" },
      { ja: "領収書をください。", kana: "りょうしゅうしょをください。", vi: "Cho tôi hóa đơn.", context: "Công việc: thanh toán" }
    ],
    dialogue: [
      { speaker: "A", ja: "すみません、メニューをお願いします。", kana: "すみません、メニューをおねがいします。", vi: "Xin lỗi, cho tôi xem thực đơn." },
      { speaker: "B", ja: "はい、どうぞ。", kana: "はい、どうぞ。", vi: "Dạ, mời bạn." }
    ],
    speakingTask: "Giả lập mua hàng: hỏi giá 3 món, đặt 2 món với số lượng, xin hóa đơn."
  },
  {
    id: "N4-001",
    lesson: 6,
    level: "N4",
    title: "Vてください / Vないでください",
    formula: "Vて ください (xin hãy làm...)\nVないで ください (xin đừng làm...)",
    explanation: "Thể `て` nối với `ください` thành yêu cầu lịch sự. Phủ định dùng `ないで` (chưa làm) thay vì `て` + `ください`.",
    usage: {
      when: ["Yêu cầu hành động: 待ってください, 書いてください", "Cấm/nịnh nhẹ: 入らないでください, 遅れないでください", "Chỉ dẫn đường: 右に曲がってください"],
      whenNot: ["Mời (d用 どうぞ), yêu cầu vật (d用 をください)"]
    },
    commonErrors: [
      { wrong: "食べないでください。", correct: "食べないでください。", reason: "Đúng - 'xin đừng ăn'" },
      { wrong: "来てくださいませんか。", correct: "来てください。 / 来ていただけませんか。", reason: "`てくださいませんか` không tự nhiên. Dùng `ていただけませんか` để mời nhờ" }
    ],
    examples: [
      { ja: "ここに名前を書いてください。", kana: "ここになまえをかいてください。", vi: "Xin hãy viết tên ở đây.", context: "Yêu cầu điền biểu mẫu" },
      { ja: "タバコを吸わないでください。", kana: "タバコをすわないでください。", vi: "Xin đừng hút thuốc.", context: "Cấm nhẹ" },
      { ja: "ゆっくり話してください。", kana: "ゆっくりはなしてください。", vi: "Xin hãy nói chậm lại.", context: "Yêu cầu giao tiếp" },
      { ja: "資料をコピーしてください。", kana: "しりょうをコピーしてください。", vi: "Xin hãy copy tài liệu.", context: "Công việc: nhờ việc" },
      { ja: "心配しないでください。", kana: "しんぱいしないでください。", vi: "Đừng lo lắng.", context: "An ủi" }
    ],
    dialogue: [
      { speaker: "A", ja: "すみません、もう一度言ってください。", kana: "すみません、もういちどいってください。", vi: "Xin lỗi, hãy nói lại lần nữa." },
      { speaker: "B", ja: "はい、ゆっくり言います。", kana: "はい、ゆっくりいいます。", vi: "Vâng, tôi sẽ nói chậm." }
    ],
    speakingTask: "Hãy nói 3 câu yêu cầu lịch sự (xin hãy...) và 2 câu nhắc nhở (xin đừng...)."
  },
  {
    id: "N4-002",
    lesson: 7,
    level: "N4",
    title: "Vなければなりません / Vなくてはなりません (bắt buộc)",
    formula: "Vない形 → なければなりません\nVない形 → なくてはなりません (ngắn gọn: なくちゃ / なきゃ)",
    explanation: "Diễn tả 'phải làm', 'bắt buộc'. `なければなりません` trang trọng, `なくてはなりません` nói chuyện. Miễn trừ nghĩa: `なくてもいいです` (không cần làm).",
    usage: {
      when: ["Quy tắc, nội quy: ここで靴を脱がなければなりません", "Nghĩa vụ công việc: 報告しなければなりません", "Thói quen bắt buộc: 薬を飲まなければなりません"],
      whenNot: ["Khuyên nên (d用 ほうがいいです), ý định (つもりです)"]
    },
    commonErrors: [
      { wrong: "行かなければなりません。", correct: "行かなければなりません。", reason: "Đúng - 'phải đi'" },
      { wrong: "食べなくてはなりません。", correct: "食べなくてはなりません。", reason: "Đúng nhưng 'phải ăn' hơi lạ trừ khi bác sĩ bắt. Thường: 食べなければなりません" }
    ],
    examples: [
      { ja: "明日までにレポートを出さなければなりません。", kana: "あしたまでにレポートをださなければなりません。", vi: "Phải nộp báo cáo trước ngày mai.", context: "Deadline công việc" },
      { ja: "会議には時間通りに行かなければなりません。", kana: "かいぎにはじかんどおりにいかなければなりません。", vi: "Phải đi họp đúng giờ.", context: "Quy định công ty" },
      { ja: "薬を飲まなくてはなりません。", kana: "くすりをのまなくてはなりません。", vi: "Phải uống thuốc.", context: "Sức khỏe" },
      { ja: "ここでは写真を撮ってはなりません。", kana: "ここではしゃしんをとってはなりません。", vi: "Ở đây cấm chụp ảnh.", context: "Cấm đoán (てはなりません)" },
      { ja: "パスポートを見せなければなりません。", kana: "パスポートをみせなければなりません。", vi: "Phải xuất trình hộ chiếu.", context: "Thủ tục hành chính" }
    ],
    dialogue: [
      { speaker: "A", ja: "明日、早く来なければなりませんか。", kana: "あした、はやくこなければなりませんか。", vi: "Ngày mai phải đến sớm à?" },
      { speaker: "B", ja: "はい、9時までに来てください。", kana: "はい、くじまでにきてください。", vi: "Vâng, hãy đến trước 9 giờ." }
    ],
    speakingTask: "Hãy nói 3 việc bạn BẮT BUỘC làm hằng tuần (việc nhà, việc công ty, sức khỏe)."
  },
  {
    id: "N4-003",
    lesson: 8,
    level: "N4",
    title: "Vたり～たりします (liệt kê hành động đại diện)",
    formula: "Vた形 り、Vた形 り します\nVた形 り、Vた形 り しました (quá khứ)",
    explanation: "Liệt kê một vài hành động trong nhiều hành động. Thường dùng cho sở thích, cách tiêu khiển thời gian. Phải có ít nhất 2 `たり`. Cuối câu dùng `します/しました`.",
    usage: {
      when: ["Nói sở thích: 音楽を聴いたり、本を読んだりします", "Nói hoạt động cuối tuần: 買い物をしたり、映画を見たりしました", "Mô tả thói quen: 散歩をしたり、コーヒーを飲んだりします"],
      whenNot: ["Liệt kê đầy đủ tất cả (dùng て形 nối), chỉ 1 hành động (dùng ます)"]
    },
    commonErrors: [
      { wrong: "本を読んだりします。", correct: "本を読んだり、音楽を聴いたりします。", reason: "Cần ít nhất 2 `たり`" },
      { wrong: "食べたり、飲みたり、します。", correct: "食べたり、飲んだりします。", reason: "Động từ 2 phải chia `た`形: 飲む → 飲んだり" }
    ],
    examples: [
      { ja: "休日は散歩をしたり、カフェで過ごしたりします。", kana: "きゅうじつはさんぽをしたり、カフェですごしたりします。", vi: "Ngày nghỉ đi dạo hoặc ở quán cà phê.", context: "Thời gian rảnh" },
      { ja: "日本語の勉強をしたり、アニメを見たりします。", kana: "にほんごのべんきょうをしたり、アニメをみたりします。", vi: "Học tiếng Nhật hoặc xem anime.", context: "Sở thích học tập" },
      { ja: "昨日は買い物をしたり、友達と会ったりしました。", kana: "きのうはかいものをしたり、ともだちとあったりしました。", vi: "Hôm qua đi chợ và gặp bạn.", context: "Kể lại cuối tuần" },
      { ja: "会議で資料を読んだり、メモを取ったりします。", kana: "かいぎでしりょうをよんだり、メモをとったりします。", vi: "Trong họp đọc tài liệu, ghi chép.", context: "Công việc: đa nhiệm" },
      { ja: "旅行では写真を撮ったり、名物を食べたりします。", kana: "りょこうではしゃしんをとったり、めいぶつをたべたりします。", vi: "Du lịch chụp ảnh, ăn đặc sản.", context: "Hoạt động du lịch" }
    ],
    dialogue: [
      { speaker: "A", ja: "週末は何をしていますか。", kana: "しゅうまつはなにをしていますか。", vi: "Cuối tuần bạn làm gì?" },
      { speaker: "B", ja: "掃除をしたり、料理をしたりします。", kana: "そうじをしたり、りょうりをしたりします。", vi: "Dọn dẹp, nấu ăn." }
    ],
    speakingTask: "Hãy kể 4 hoạt động bạn thường làm vào cuối tuần, dùng たり～たりします."
  },
  {
    id: "N4-004",
    lesson: 9,
    level: "N4",
    title: "Vたことがあります (kinh nghiệm)",
    formula: "Vた形 こと が あります\nVた形 こと が ありません (chưa từng)",
    explanation: "Diễn tả 'đã từng làm gì đó' trong quá khứ. `こと` danh từ hóa động từ. Hỏi: `Vたことがありますか`. Trả lời: `あります/ありません`.",
    usage: {
      when: ["Hỏi/đáp kinh nghiệm: 富士山に登ったことがありますか", "Kể kinh nghiệm: 日本に来たことがあります", "Chưa từng: 生の魚を食べたことがありません"],
      whenNot: ["Thói quen (d用 ます), hành động cụ thể lần gần nhất (d用 ました)"]
    },
    commonErrors: [
      { wrong: "行ったことがありますか。はい、行きました。", correct: "行ったことがありますか。はい、あります。", reason: "Trả lời kinh nghiệm dùng `あります`, không dùng `行きました`" },
      { wrong: "食べたことがありません。美味しかったです。", correct: "食べたことがありません。", reason: "Chưa từng ăn thì không thể nói 'ngon' → mâu thuẫn" }
    ],
    examples: [
      { ja: "京都に行ったことがあります。", kana: "きょうとにいったことがあります。", vi: "Tôi đã từng đến Kyoto.", context: "Kinh nghiệm du lịch" },
      { ja: "納豆を食べたことがありますか。", kana: "なっとうをたべたことがありますか。", vi: "Bạn đã từng ăn nattō chưa?", context: "Kinh nghiệm ẩm thực" },
      { ja: "日本で働いたことがありません。", kana: "にほんではたらいたことがありません。", vi: "Tôi chưa từng làm việc ở Nhật.", context: "Kinh nghiệm làm việc" },
      { ja: "この薬を飲んだことがあります。", kana: "このくすりをのんだことがあります。", vi: "Tôi đã từng uống thuốc này.", context: "Kinh nghiệm y tế" },
      { ja: "プレゼンをしたことがあります。", kana: "プレゼンをしたことがあります。", vi: "Tôi đã từng thuyết trình.", context: "Công việc: kỹ năng" }
    ],
    dialogue: [
      { speaker: "A", ja: "富士山に登ったことがありますか。", kana: "ふじさんにのぼったことがありますか。", vi: "Bạn đã leo Phú Sĩ chưa?" },
      { speaker: "B", ja: "いいえ、登ったことがありません。", kana: "いいえ、のぼったことがありません。", vi: "Không, chưa từng leo." }
    ],
    speakingTask: "Hãy nói 3 việc bạn đã từng làm và 2 việc bạn chưa từng làm (du lịch, ẩm thực, việc làm)."
  },
  {
    id: "N4-005",
    lesson: 10,
    level: "N4",
    title: "Vそうです (trạng thái/nghe nói) vs Vようです (sự suy đoán)",
    formula: "Vます形 そう (sắp sửa / trông có vẻ)\n動詞辞書形 / い形 / な形 ようだ (suy đoán)",
    explanation: "`そうです` (trạng thái): dựa trên quan sát trực tiếp 'trông như sắp...'. `そうです` (nghe nói): sau động từ thường 'nghe nói là...'. `ようです`: suy đoán dựa trên bằng chứng 'có vẻ như...'.",
    usage: {
      when: ["`そう` trạng thái: 雨が降りそうだ (trời sắp mưa), おいしそう (ngon vậy)", "`そう` nghe nói: 彼は来るそうだ (nghe nói anh ấy sẽ đến)", "`ようだ`: 疲れているようだ (có vẻ mệt), 雨のようだ (trông như mưa)"],
      whenNot: ["Chắc chắn (d用 にちがいない), chủ quan (d用 と思う)"]
    },
    commonErrors: [
      { wrong: "雨が降るそうです。", correct: "雨が降りそうです。 / 雨が降るようです。", reason: "`降るそう` = nghe nói sẽ mưa. `降りそう` = trời trông sắp mưa. `降るようだ` = suy đoán sẽ mưa" },
      { wrong: "このケーキはおいしいようです。", correct: "このケーキはおいしそうです。 / おいしいようです。", reason: "Cả 2 đều đúng nhưng `おいしそう` = nhìn thấy ngon, `おいしいようだ` = ăn thử/nghe nói ngon" }
    ],
    examples: [
      { ja: "すぐ雨が降りそうです。", kana: "すぐあめがふりそうです。", vi: "Trời sắp mưa rồi.", context: "Quan sát trời" },
      { ja: "田中さんは明日来るそうです。", kana: "たなかさんはあしたくるそうです。", vi: "Nghe nói Tanaka ngày mai sẽ đến.", context: "Tin tức thứ 2" },
      { ja: "彼は疲れているようです。", kana: "かれはつかれているようです。", vi: "Anh ấy có vẻ mệt.", context: "Suy đoán trạng thái" },
      { ja: "この料理は辛そうです。", kana: "このりょうりはからそうです。", vi: "Món này trông cay.", context: "Đồ ăn trông cay" },
      { ja: "会議は延期のようです。", kana: "かいぎはえんきのようです。", vi: "Họp có vẻ bị hoãn.", context: "Công việc: tin tức nội bộ" }
    ],
    dialogue: [
      { speaker: "A", ja: "山田さん、元気がなさそうです。", kana: "やまださん、げんきがなさそうです。", vi: "Anh Yamada trông không khỏe." },
      { speaker: "B", ja: "風邪を引いたようです。", kana: "かぜをひいたようです。", vi: "Có vẻ bị cảm." }
    ],
    speakingTask: "Nhìn ra cửa sổ/quanh bạn, nói 2 câu 'trông sắp...' (そう) và 2 câu 'có vẻ...' (ようだ)."
  }
];

export function getGrammarPointsByLesson(lesson) {
  return grammarPoints.filter((gp) => gp.lesson === lesson);
}

export function getGrammarPointById(id) {
  return grammarPoints.find((gp) => gp.id === id);
}

export function getGrammarPointsByLevel(level) {
  return grammarPoints.filter((gp) => gp.level === level);
}
