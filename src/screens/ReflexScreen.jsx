import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";
import { MicButton } from "@/components/ui/mic-button.jsx";

export default function ReflexScreen() {
  const [recording, setRecording] = React.useState(false);
  const sentence = "お元気ですか。";
  const kana = "おげんきですか。";
  const vi = "Bạn khỏe không?";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Câu phản xạ</h2>
        <Badge variant="default">Bài 3 · 9A + 8B + 3C</Badge>
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-sm relative">
        <div className="absolute inset-0 bg-amber-50/60 rounded-2xl pointer-events-none" aria-hidden="true" />
        <p className="text-[34px] font-bold japanese-text leading-relaxed relative z-10">{sentence}</p>
        <p className="text-sm text-muted-foreground italic relative z-10 mt-1">{kana}</p>
        <p className="text-sm text-muted-foreground relative z-10 mt-2">{vi}</p>
        <div className="mt-6 flex items-center gap-2 relative z-10">
          <audio controls className="w-full" />
        </div>
      </div>

      <div className="flex justify-center items-end gap-3">
        <MicButton recording={recording} onClick={() => setRecording((r) => !r)} aria-label="Bắt đầu ghi âm phản xạ" />
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm">Chưa nhớ</Button>
        <Button variant="outline" size="sm">Còn chậm</Button>
        <Button variant="outline" size="sm">Bật ra</Button>
      </div>

      <p className="text-xs text-muted-foreground">Mặt trước = tiếng Nhật + hình + audio. Gợi ý Việt chỉ sau nút gợi ý (bài ≥ 11 phải bấm).</p>
    </div>
  );
}
