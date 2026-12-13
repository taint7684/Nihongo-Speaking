import * as React from "react";
import { cn } from "@/lib/utils.js";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

export default function TodayScreen() {
  const steps = [
    { id: "shadowing", label: "Shadowing 3 nấc", hint: "2 phút" },
    { id: "reflex", label: "Phản xạ đến hạn", hint: "4 câu" },
    { id: "grammar", label: "Bước tiếp theo của bài hiện tại", hint: "Ngữ pháp" },
    { id: "conversation", label: "Cầu nối ôn", hint: "Hội thoại ngắn" },
    { id: "speaking", label: "Nói tự do / Tả tranh", hint: "1 lượt" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Hôm nay</h2>
          <p className="text-muted-foreground">Một nút bắt đầu → hàng đợi có thứ tự, luôn tiếp tục đúng chỗ dở.</p>
        </div>
        <Button variant="outline" size="sm">Tùy chỉnh buổi học</Button>
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Chuẩn 30′</h3>
          <Badge variant="default">Output ≥ 60%</Badge>
        </div>
        <ol className="space-y-3">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center gap-4 p-3 rounded-lg border border-background hover:bg-accent/50 transition-colors cursor-pointer">
              <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                {i + 1}
              </span>
              <div className="flex-1">
                <div className="font-medium">{step.label}</div>
                <div className="text-xs text-muted-foreground">{step.hint}</div>
              </div>
              <Button variant="ghost" size="sm" className="h-8 px-2">Vào</Button>
            </div>
          ))}
        </ol>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <CardDemo title="Tiến độ hôm nay" value="12 / 50 bài" subtitle="Đã hoàn thành bài 1–12" />
        <CardDemo title="Lịch ôn đến hạn" value="8 câu" subtitle="Phản xạ đến hạn" />
      </div>

      <p className="text-xs text-muted-foreground">Không nợ bài, không phạt bỏ ngày. "Ngày nhẹ" 5 phút vẫn giữ chuỗi.</p>
    </div>
  );
}

function CardDemo({ title, value, subtitle }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="text-xs text-muted-foreground uppercase tracking-wider">{title}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
      <div className="text-sm text-muted-foreground">{subtitle}</div>
    </div>
  );
}
