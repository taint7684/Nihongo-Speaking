export const kanaRows = [
  { sound: "a", hiragana: ["あ", "い", "う", "え", "お"], katakana: ["ア", "イ", "ウ", "エ", "オ"], romaji: ["a", "i", "u", "e", "o"] },
  { sound: "k", hiragana: ["か", "き", "く", "け", "こ"], katakana: ["カ", "キ", "ク", "ケ", "コ"], romaji: ["ka", "ki", "ku", "ke", "ko"] },
  { sound: "s", hiragana: ["さ", "し", "す", "せ", "そ"], katakana: ["サ", "シ", "ス", "セ", "ソ"], romaji: ["sa", "shi", "su", "se", "so"] },
  { sound: "t", hiragana: ["た", "ち", "つ", "て", "と"], katakana: ["タ", "チ", "ツ", "テ", "ト"], romaji: ["ta", "chi", "tsu", "te", "to"] },
  { sound: "n", hiragana: ["な", "に", "ぬ", "ね", "の"], katakana: ["ナ", "ニ", "ヌ", "ネ", "ノ"], romaji: ["na", "ni", "nu", "ne", "no"] },
  { sound: "h", hiragana: ["は", "ひ", "ふ", "へ", "ほ"], katakana: ["ハ", "ヒ", "フ", "ヘ", "ホ"], romaji: ["ha", "hi", "fu", "he", "ho"] },
  { sound: "m", hiragana: ["ま", "み", "む", "め", "も"], katakana: ["マ", "ミ", "ム", "メ", "モ"], romaji: ["ma", "mi", "mu", "me", "mo"] },
  { sound: "y", hiragana: ["や", "", "ゆ", "", "よ"], katakana: ["ヤ", "", "ユ", "", "ヨ"], romaji: ["ya", "", "yu", "", "yo"] },
  { sound: "r", hiragana: ["ら", "り", "る", "れ", "ろ"], katakana: ["ラ", "リ", "ル", "レ", "ロ"], romaji: ["ra", "ri", "ru", "re", "ro"] },
  { sound: "w", hiragana: ["わ", "", "", "", "を"], katakana: ["ワ", "", "", "", "ヲ"], romaji: ["wa", "", "", "", "wo"] },
];

export const nasalKana = { hiragana: "ん", katakana: "ン" };

export const voicedKanaRows = [
  { sound: "g", hiragana: ["が", "ぎ", "ぐ", "げ", "ご"], katakana: ["ガ", "ギ", "グ", "ゲ", "ゴ"], romaji: ["ga", "gi", "gu", "ge", "go"] },
  { sound: "z", hiragana: ["ざ", "じ", "ず", "ぜ", "ぞ"], katakana: ["ザ", "ジ", "ズ", "ゼ", "ゾ"], romaji: ["za", "ji", "zu", "ze", "zo"] },
  { sound: "d", hiragana: ["だ", "ぢ", "づ", "で", "ど"], katakana: ["ダ", "ヂ", "ヅ", "デ", "ド"], romaji: ["da", "ji", "zu", "de", "do"] },
  { sound: "b", hiragana: ["ば", "び", "ぶ", "べ", "ぼ"], katakana: ["バ", "ビ", "ブ", "ベ", "ボ"], romaji: ["ba", "bi", "bu", "be", "bo"] },
  { sound: "p", hiragana: ["ぱ", "ぴ", "ぷ", "ぺ", "ぽ"], katakana: ["パ", "ピ", "プ", "ペ", "ポ"], romaji: ["pa", "pi", "pu", "pe", "po"] },
];

export const yoonKana = [
  ["きゃ", "きゅ", "きょ"], ["しゃ", "しゅ", "しょ"], ["ちゃ", "ちゅ", "ちょ"],
  ["にゃ", "にゅ", "にょ"], ["ひゃ", "ひゅ", "ひょ"], ["みゃ", "みゅ", "みょ"],
  ["りゃ", "りゅ", "りょ"], ["ぎゃ", "ぎゅ", "ぎょ"], ["じゃ", "じゅ", "じょ"],
  ["びゃ", "びゅ", "びょ"], ["ぴゃ", "ぴゅ", "ぴょ"],
];

export const soundLessons = [
  {
    id: "long-vowels",
    title: "Trường âm",
    summary: "Giữ nguyên độ dài của nguyên âm; kéo dài thêm một mora, không đọc lướt.",
    examples: [
      { ja: "おばあさん", kana: "おばあさん", vi: "bà", note: "あ kéo dài sau おば" },
      { ja: "おにいさん", kana: "おにいさん", vi: "anh trai", note: "い kéo dài sau に" },
      { ja: "こうこう", kana: "こうこう", vi: "trường trung học", note: "う kéo dài âm お" },
      { ja: "ケーキ", kana: "けーき", vi: "bánh ngọt", note: "ー kéo dài âm ê trong katakana" },
    ],
  },
  {
    id: "small-tsu",
    title: "Âm ngắt っ",
    summary: "Dừng một nhịp ngắn trước phụ âm đôi, không thêm một âm tiết “tsu”.",
    examples: [
      { ja: "きって", kana: "きって", vi: "tem thư", note: "ngắt nhẹ trước て" },
      { ja: "きっぷ", kana: "きっぷ", vi: "vé", note: "ngắt nhẹ trước ぷ" },
      { ja: "ちょっと", kana: "ちょっと", vi: "một chút", note: "ngắt nhẹ trước と" },
    ],
  },
  {
    id: "moraic-n",
    title: "Âm ん",
    summary: "ん chiếm một mora riêng; giữ âm mũi rõ và không nối thành nguyên âm.",
    examples: [
      { ja: "さんぽ", kana: "さんぽ", vi: "đi dạo", note: "khép môi nhẹ trước ぽ" },
      { ja: "せんせい", kana: "せんせい", vi: "giáo viên", note: "giữ ん thành một nhịp" },
      { ja: "ほん", kana: "ほん", vi: "quyển sách", note: "kết thúc bằng âm mũi" },
    ],
  },
  {
    id: "yoon",
    title: "Âm ghép",
    summary: "Ghép âm hàng i với ゃ／ゅ／ょ nhỏ thành một mora, không tách thành hai nhịp.",
    examples: [
      { ja: "しゃしん", kana: "しゃしん", vi: "ảnh", note: "しゃ là một mora" },
      { ja: "きょう", kana: "きょう", vi: "hôm nay", note: "きょ là một mora; う kéo dài âm" },
      { ja: "ちゅうい", kana: "ちゅうい", vi: "chú ý", note: "ちゅ là một mora" },
    ],
  },
];

export const pitchExamples = [
  {
    ja: "箸",
    kana: "はし",
    meaning: "đũa",
    pattern: "は＼し",
    note: "Ví dụ Tokyo: âm cao rơi sau mora đầu.",
  },
  {
    ja: "橋",
    kana: "はし",
    meaning: "cây cầu",
    pattern: "は／し",
    note: "Ví dụ Tokyo: âm đầu thấp, mora sau cao; ngữ điệu có thể khác theo vùng.",
  },
];
