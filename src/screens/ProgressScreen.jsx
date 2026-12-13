import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function ProgressScreen() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Tiến bộ</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground uppercase">Thời gian nói</div>
          <div className="text-3xl font-bold">45 phút</div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="text-xs text-muted-foreground uppercase">Lượt liên tục dài nhất</div>
          <div className="text-3xl font-bold">6 ngày</div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="font-semibold mb-3">Hồ sơ cổng (6 cổng — chỉ NGƯỜI xác nhận)</div>
        <div className="space-y-2">
          {[
            "Monologue (N5 45–60s · N4 1–2 phút)",
            "Interaction (N5 3 phút · N4 5 phút)",
            "5 tác vụ đời sống & công sở",
            "Fluency & Latency (10 phút)",
            "Intelligibility (người nghe Nhật)",
            "Cầu nối JLPT (P11)",
          ].map((g, i) => (
            <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-background">
              <span className="text-sm">{g}</span>
              <span className="text-xs bg-green-100 text-green-700 rounded px-2 py-1">Người xác nhận</span>
            </div>
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm">Xuất phiếu người nghe</Button>
    </div>
  );
}
