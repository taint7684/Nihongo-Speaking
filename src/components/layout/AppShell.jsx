import * as React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils.js";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

const screens = [
  { id: "today", label: "Hôm nay", icon: "home" },
  { id: "reflex", label: "Phản xạ", icon: "spark" },
  { id: "speaking", label: "Tự nói", icon: "mic" },
  { id: "shadowing", label: "Nhại & kể lại", icon: "play" },
  { id: "conversation", label: "Hội thoại", icon: "chat" },
  { id: "reading", label: "Đọc", icon: "book-open" },
  { id: "grammar", label: "Ngữ pháp", icon: "code-2" },
  { id: "vocab", label: "Từ vựng", icon: "list" },
  { id: "lessons", label: "Bài học 50", icon: "graduation-cap" },
  { id: "progress", label: "Tiến bộ", icon: "bar-chart-3" },
];

const navGroups = {
  today: { group: "Hôm nay" },
  reflex: { group: "LUYỆN NÓI" },
  speaking: { group: "LUYỆN NÓI" },
  shadowing: { group: "LUYỆN NÓI" },
  conversation: { group: "LUYỆN NÓI" },
  reading: { group: "NỀN TẢNG" },
  grammar: { group: "NỀN TẢNG" },
  vocab: { group: "NỀN TẢNG" },
  lessons: { group: "NỀN TẢNG" },
  progress: { group: "CỦA TÔI" },
};

function Icon({ name }) {
  const paths = {
    home: <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-6h6v6" />,
    spark: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />,
    mic: <path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" />,
    play: <path d="m9 6 10 6-10 6z" />,
    chat: <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z" />,
    "book-open": <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />,
    code2: <path d="M18 18a6 6 0 0 1-6-6m0 0a6 6 0 0 1-6-6m6 6a6 6 0 0 1 6 6m6-6a6 6 0 0 1 6 6" />,
    list: <path d="M8 3h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />,
    "graduation-cap": <path d="M19 21V1a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v20m-3 0h-6M4 17V1a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16m-6 0h6" />,
    settings: <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />,
    "bar-chart-3": <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

export default function AppShell({ children, activeScreen = "today", onNavigate }) {
  const [dark, setDark] = useState(localStorage.getItem("nihongo-theme") === "dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" && window.innerWidth < 1024);

  React.useEffect(() => {
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    localStorage.setItem("nihongo-theme", dark ? "dark" : "light");
  }, [dark]);

  React.useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 1024);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {!isMobile && (
        <aside className="hidden lg:flex flex-col w-[232px] border-r border-background shrink-0">
          <div className="flex items-center gap-2 px-4 py-4">
            <span className="text-xl font-bold" aria-hidden="true">日</span>
            <span className="font-semibold tracking-tight">Nihongo<br /><span className="text-sm font-medium text-muted-foreground">Speaking</span></span>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-2">
            {Array.from(new Set(Object.values(navGroups).map(item => item.group))).map((group) => {
              const groupScreens = screens.filter((s) => navGroups[s.id].group === group);
              return (
                <div key={group} className="mb-3">
                  <p className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{group}</p>
                  <nav className="space-y-0.5">
                    {groupScreens.map((s) => {
                      const active = activeScreen === s.id;
                      return (
                        <button
                          key={s.id}
                          onClick={() => onNavigate?.(s.id)}
                          className={cn(
                            "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm transition-colors",
                            active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                          )}
                        >
                          <Icon name={s.icon} className="w-4 h-4 shrink-0" />
                          {s.label}
                          {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </nav>
                </div>
              );
            })}
          </div>
          <div className="border-t border-background pt-3 pb-4 px-3 space-y-1">
            <button className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent">
              <Icon name="book-open" className="w-4 h-4" /> Hướng dẫn
            </button>
            <button className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent">
              <Icon name="settings" className="w-4 h-4" /> Cài đặt
            </button>
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b border-background bg-background/80 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => (isMobile ? setMobileMenuOpen(true) : null)}
              className="lg:hidden p-2 rounded-md text-muted-foreground hover:bg-accent"
              aria-label="Mở menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
            <span className="font-semibold hidden sm:inline">Nihongo Speaking</span>
            <a href="/mic-test" className="inline-flex min-h-[44px] items-center font-semibold text-primary">Thử micro</a>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs">Bài hiện tại: 12 · N5</span>
            <button
              onClick={() => setDark((d) => !d)}
              className="p-2 rounded-md text-muted-foreground hover:bg-accent"
              aria-label="Chuyển giao diện sáng/tối"
            >
              {dark ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">NS</div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>

      {isMobile && mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
      )}
      {isMobile && (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-background bg-background/90 backdrop-blur-md">
          <div className="flex justify-around items-center py-2">
            {["today", "reflex", "lessons", "progress"].map((id) => {
              const s = screens.find((x) => x.id === id);
              const active = activeScreen === id;
              return (
                <button
                  key={id}
                  onClick={() => { setMobileMenuOpen(false); onNavigate?.(id); }}
                  className={cn("flex flex-col items-center gap-1 px-2 py-1.5 text-xs transition-colors", active ? "text-primary" : "text-muted-foreground")}
                >
                  <Icon name={s.icon} className={cn("w-5 h-5", active ? "text-primary" : "text-muted-foreground")} />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
