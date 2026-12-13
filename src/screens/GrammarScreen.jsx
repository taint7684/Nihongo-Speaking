import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

export default function GrammarScreen() {
  const points = [
    { id: "N5-001", title: "N1はN2です / じゃありません / ですか", lesson: 1, level: "N5" },
    { id: "N5-002", title: "これ／それ／あれ", lesson: 2, level: "N5" },
    { id: "N5-003", title: "Vます/ません/ました/ませんでした", lesson: 3, level: "N5" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Ngữ pháp nói</h2>
        <Button variant="outline" size="sm">Chia thể nhanh</Button>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="font-semibold mb-2">Bản đồ ngữ pháp — lưới điểm × bậc mastery</div>
        <div className="grid sm:grid-cols-3 gap-2">
          {points.map((p) => (
            <div key={p.id} className="rounded-lg border p-3 text-xs text-center">
              <div className="text-[10px] text-muted-foreground uppercase">{p.level}</div>
              <div className="font-semibold">{p.title}</div>
              <Badge variant="outline" className="mt-1">Dùng đúng</Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="font-semibold mb-3">Cặp dễ nhầm: は／が · に／で · を／が · へ／に</div>
        <Button variant="outline" size="sm">Luyện đối chiếu cặp dễ nhầm</Button>
      </div>
    </div>
  );
}
