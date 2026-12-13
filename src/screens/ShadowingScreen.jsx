import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function ShadowingScreen() {
  const steps = [
    { id: "watch", label: "Xem", desc: "Nghe toàn đoạn, chú ý nhịp mora" },
    { id: "sync", label: "Nhại đồng thời", desc: "Có chữ, nói theo kèm mẫu" },
    { id: "delay", label: "Nhại trễ", desc: "Ẩn chữ, nhäßige 1–2 từ" },
    { id: "retell", label: "Kể lại", desc: "Nghe cả đoạn rồi kể lại" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Nhại & kể lại (Shadowing)</h2>
      <p className="text-muted-foreground">3 nấc + YouTube IFrame (dán link, không tải video/tách audio về server).</p>

      <ol className="space-y-3">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-4 p-3 rounded-lg border border-background">
            <span className="w-7 h-7 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-sm">{i + 1}</span>
            <div className="flex-1">
              <div className="font-medium">{s.label}</div>
              <div className="text-xs text-muted-foreground">{s.desc}</div>
            </div>
          </div>
        ))}
      </ol>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="mb-3">
          <label className="block text-sm font-medium mb-1">Dán liên kết YouTube</label>
          <input className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="https://youtu.be/..." />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Đặt A / B</Button>
          <Button variant="outline" size="sm">Lặp A–B</Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">Lỗi nhúng/chặn/timeout → thẻ "Dùng bài audio thay thế", không crash trang.</p>
    </div>
  );
}
