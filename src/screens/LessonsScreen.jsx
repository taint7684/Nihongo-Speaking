import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Button } from "@/components/ui/button.jsx";

const lessons = Array.from({ length: 50 }, (_, i) => {
  const n = i + 1;
  const status = n <= 5 ? "Đang học" : n <= 12 ? "Đã qua" : "Chưa";
  return { n, title: `Bài ${n}`, level: n <= 25 ? "N5" : "N4", status };
});

export default function LessonsScreen() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Lộ trình 50 bài</h2>
      <p className="text-muted-foreground">5 chặng × 10 bài. Mở bài → Lesson Player (5 bước). Chỉ gợi ý, không khóa cứng.</p>

      <div className="grid sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {lessons.map((l) => (
          <div
            key={l.n}
            className={cn(
              "aspect-[1.15] rounded-xl border flex flex-col items-center justify-center p-2 text-xs transition-colors cursor-pointer",
              l.status === "Đang học"
                ? "bg-primary text-primary-foreground border-primary"
                : l.status === "Đã qua"
                  ? "bg-green-50 text-green-900 border-green-200"
                  : "bg-background text-muted-foreground border-background",
            )}
          >
            <div className="font-bold">{l.n}</div>
            <div className="text-[10px]">{l.level}</div>
            <div className="text-[9px] mt-0.5">{l.status === "Đã qua" ? "✓" : ""}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="font-semibold mb-2">Bài 1 — Lời chào đầu tiên</div>
        <p className="text-sm">Chào, giới thiệu tên-nước-nghề-tuổi, hỏi lại "〜さんは？"</p>
        <div className="flex gap-2 mt-3">
          <Button variant="outline" size="sm">5 bước</Button>
          <Button variant="outline" size="sm">Reference</Button>
        </div>
      </div>
    </div>
  );
}
