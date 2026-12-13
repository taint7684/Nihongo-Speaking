import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function SoundsScreen() {
  const topics = [
    { id: "mora", label: "Mora & nhịp", tip: "Mora đều nhịp, không kéo ngắn không đúng" },
    { id: "long-vowel", label: "Trường âm (ー)", tip: "おねえさん vs おばあさん" },
    { id: "sokuon", label: "Âm ngắt っ", tip: "きて vs きって" },
    { id: "nasal", label: "Moraic nasal ん", tip: "깐 phát âm cuối câu" },
    { id: "pitch", label: "Pitch accent cơ bản", tip: "平板 / 頭高 / 中高 / 尾高" },
    { id: "aizuchi", label: "あいづち", tip: "はい / そうですか / なるほど" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Âm & phát âm</h2>
      <p className="text-muted-maximum">Bài 0 — nói trước, kana sau; không dạy viết tay. Tự đối chiếu 5 mục rubric (không điểm).</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topics.map((t) => (
          <div key={t.id} className="rounded-xl border bg-card p-4 shadow-sm cursor-pointer hover:bg-accent/50 transition-colors">
            <div className="font-semibold">{t.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{t.tip}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border bg-amber-50 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
          <span className="font-semibold">Cần sửa → hiển thị vàng + icon + chữ (không dựa vào màu duy nhất)</span>
        </div>
        <p className="text-sm">Lỗi phát âm hiển thị bản gốc nền vàng/gạch chân, bản sửa nền xanh nhạt, kèm icon + chữ.</p>
      </div>
    </div>
  );
}
