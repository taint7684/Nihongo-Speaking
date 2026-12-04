export const speakingAssessments = [
  {
    level: "N5",
    lesson: 25,
    reflexSeconds: 4,
    monologueSeconds: [45, 60],
    dialogueSeconds: [120, 180],
    reflex: [
      { ja: "週末は何をしますか。", kana: "しゅうまつはなにをしますか。" },
      { ja: "雨が降ったら、どこへ行きますか。", kana: "あめがふったら、どこへいきますか。" },
      { ja: "だれと昼ごはんを食べますか。", kana: "だれとひるごはんをたべますか。" },
      { ja: "この町で何がいちばん好きですか。", kana: "このまちでなにがいちばんすきですか。" },
      { ja: "駅へ行くとき、どの道を通りますか。", kana: "えきへいくとき、どのみちをとおりますか。" },
    ],
    monologue: "Kể kế hoạch cuối tuần. Nói bạn đi đâu, đi với ai, làm gì và kế hoạch thay đổi ra sao nếu trời mưa.",
    dialogue: {
      situation: "Hẹn một người bạn đi chơi. Tự đáp lời hoặc nhờ bạn luyện đọc các lượt của người đối diện.",
      turns: [
        { ja: "日曜日、一緒に出かけませんか。", kana: "にちようび、いっしょにでかけませんか。" },
        { ja: "いいですね。何時に、どこで会いますか。", kana: "いいですね。なんじに、どこであいますか。" },
        { ja: "雨が降ったら、どうしますか。", kana: "あめがふったら、どうしますか。" },
        { ja: "じゃあ、午後二時に駅の北口で会いましょう。", kana: "じゃあ、ごごにじにえきのきたぐちであいましょう。" },
      ],
      goal: "Chốt giờ và địa điểm. Trong ít nhất một lượt, xin người đối diện nhắc lại hoặc nói chậm rồi đáp lời.",
    },
    checklist: [
      "Tôi trình bày được kế hoạch và phương án khi trời mưa.",
      "Tôi chốt được giờ và địa điểm hẹn.",
      "Tôi đã xin nhắc lại hoặc xin nói chậm trong hội thoại.",
    ],
  },
  {
    level: "N4",
    lesson: 50,
    reflexSeconds: 3,
    monologueSeconds: [60, 120],
    dialogueSeconds: [300, 300],
    reflex: [
      { ja: "資料はもう届いていますか。", kana: "しりょうはもうとどいていますか。" },
      { ja: "道が分からない場合は、どうしますか。", kana: "みちがわからないばあいは、どうしますか。" },
      { ja: "会議の時間を変えていただけませんか。", kana: "かいぎのじかんをかえていただけませんか。" },
      { ja: "お客様はもういらっしゃいましたか。", kana: "おきゃくさまはもういらっしゃいましたか。" },
      { ja: "会議が終わったら、何をしますか。", kana: "かいぎがおわったら、なにをしますか。" },
    ],
    monologue: "Kể một lần bạn phải đổi kế hoạch khi gặp sự cố. Nêu lý do, cách xử lý, kết quả và điều sẽ chuẩn bị trước lần sau.",
    dialogue: {
      situation: "Bạn đón khách tới họp. Phòng họp ban đầu đang được dùng. Tự đáp lời hoặc nhờ bạn luyện đóng vai khách.",
      turns: [
        { ja: "予約した森ですが、会議室はどちらですか。", kana: "よやくしたもりですが、かいぎしつはどちらですか。" },
        { ja: "その部屋は使えないんですか。どうすればいいですか。", kana: "そのへやはつかえないんですか。どうすればいいですか。" },
        { ja: "人数が一人増えましたが、大丈夫でしょうか。", kana: "にんずうがひとりふえましたが、だいじょうぶでしょうか。" },
        { ja: "別の部屋なら、何時から使えますか。", kana: "べつのへやなら、なんじからつかえますか。" },
        { ja: "では、その部屋でお願いします。資料はどこに置けばいいですか。", kana: "では、そのへやでおねがいします。しりょうはどこにおけばいいですか。" },
      ],
      goal: "Giải thích sự cố, đề xuất phòng khác và chốt lại thời gian. Dùng một aizuchi, xác nhận lại một chi tiết và nói vòng để diễn đạt một từ bạn quên.",
    },
    checklist: [
      "Tôi kể được sự cố, cách xử lý và bước chuẩn bị cho lần sau.",
      "Tôi giải thích được thay đổi và xác nhận phương án với khách.",
      "Tôi có dùng aizuchi, xác nhận lại và diễn đạt bằng cách nói vòng.",
    ],
  },
];

export function canStartAssessment(assessment, lessonStates) {
  const milestone = lessonStates.find(({ lesson }) => lesson === assessment.lesson);
  return milestone?.status === "passed" || milestone?.status === "mastered";
}
