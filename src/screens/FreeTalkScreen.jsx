import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function FreeTalkScreen() {
  const modes = [
    { id: "chat", label: "Trò chuyện", desc: "Không chấm, không sửa giữa chừng" },
    { id: "coach", label: "Huấn luyện", desc: "3 ý góp ý sau lượt + nói lại" },
    { id: "mission", label: "Nhiệm vụ", desc: "Mục tiêu + biến cố" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Tự nói (Free Talk)</h2>
      <p className="text-muted-foreground">Người học nói ≥ 65% thời lượng. AI giữ phạm vi từ/ngữ pháp tới bài hiện tại.</p>

      <div className="grid sm:grid-cols-3 gap-3">
        {modes.map((m) => (
          <div key={m.id} className="rounded-xl border bg-card p-4 shadow-sm cursor-pointer hover:bg-accent/50 transition-colors">
            <div className="font-semibold">{m.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{m.desc}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold">Cụm giữ nhịp</span>
          <span className="text-xs text-primary font-medium">あいづち · ええと…</span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">はい</Button>
          <Button variant="outline" size="sm">そうですか</Button>
          <Button variant="outline" size="sm">なるほど</Button>
          <Button variant="outline" size="sm">ええと…</Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">AI tắt/chậm {" > "}8s/hết lượt → rơi về engine cục bộ, giữ lịch sử.</p>
    </div>
  );
}
