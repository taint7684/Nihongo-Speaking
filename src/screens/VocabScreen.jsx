import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function VocabScreen() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Từ vựng</h2>
      <div className="flex gap-2 mb-4">
        <input className="flex-1 border rounded-lg px-3 py-2 text-sm" placeholder="Tìm từ…" />
        <Button variant="outline" size="sm">Lọc</Button>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-2">Từ (kanji + kana)</th>
              <th className="pb-2">Nghĩa</th>
              <th className="pb-2">Bài</th>
              <th className="pb-2">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-2 japanese-text">こんにちは<span className="text-muted-foreground"> (こんにちは)</span></td>
              <td className="py-2">Xin chào</td>
              <td className="py-2">1</td>
              <td className="py-2"><span className="text-xs bg-green-100 text-green-700 rounded px-2">Dùng được</span></td>
            </tr>
            <tr className="border-b">
              <td className="py-2 japanese-text">学生<span className="text-muted-foreground"> (がくせい)</span></td>
              <td className="py-2">Sinh viên</td>
              <td className="py-2">1</td>
              <td className="py-2"><span className="text-xs bg-blue-100 text-blue-700 rounded px-2">Hiểu</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">Mọi từ gắn với bài + nguồn + giấy phép. Thẻ cần "đã nói một câu" trước khi chấm.</p>
    </div>
  );
}
