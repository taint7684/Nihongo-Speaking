import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function SpeakingScreen() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Nói theo chủ đề (AI Speaking)</h2>
      <p className="text-muted-foreground">Vòng 6 bước: Chọn nhiệm vụ → Nói + ghi → Bản chép (sửa được) → Góp ý kèm câu trả lời mẫu → Nói lại → Lưu sổ.</p>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="font-semibold">Câu 1/5 · Chủ đề: Giới thiệu bản thân</span>
          <span className="text-xs text-primary font-medium">Luyện thường</span>
        </div>
        <p className="japanese-text text-[30px] font-bold mb-4">こんにちは。わたしはリンです。</p>
        <div className="space-y-2">
          <textarea className="w-full border rounded-lg p-3 text-sm" placeholder="Bản chép (sửa được)…" rows={3} />
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Nhận góp ý</Button>
            <Button variant="outline" size="sm">Nói lại</Button>
          </div>
        </div>
        <div className="mt-4 p-3 rounded bg-amber-50 border border-amber-100">
          <div className="font-semibold text-amber-800">Câu trả lời mẫu — Vừa sức</div>
          <p className="japanese-text text-sm mt-1">こんにちは。リンです。ハノイから来ました。</p>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">AI chỉ thấy bản chép → không nhận xét phát âm/pitch accent. Góp ý tối đa 3 ý, không điểm số.</p>
    </div>
  );
}
