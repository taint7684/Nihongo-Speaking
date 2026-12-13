import React, { Component } from "react";

export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="page-shell" style={{ padding: "40px 20px", textAlign: "center" }}>
          <header className="topbar" style={{ borderBottom: "none", minHeight: "auto" }}>
            <a className="brand" href="/">
              <span className="brand-mark" aria-hidden="true">日</span>
              <span>Nihongo Speaking</span>
            </a>
          </header>
          <main className="test-panel" style={{ maxWidth: "520px" }}>
            <div className="prompt-card" style={{ background: "#fff5f5", borderColor: "#fccccc" }}>
              <p className="prompt-label" style={{ color: "#943d32" }}>Đã xảy ra lỗi</p>
              <p style={{ fontFamily: "inherit", fontSize: "18px", color: "#943d32" }}>
                {this.state.error?.message || "Lỗi không xác định"}
              </p>
            </div>
            <div className="controls" style={{ flexDirection: "column", gap: "12px" }}>
              <button className="primary-button" onClick={() => window.location.reload()} type="button">
                Tải lại trang
              </button>
              <button className="secondary-button" onClick={() => window.location.href = "/"} type="button">
                Về trang chủ
              </button>
            </div>
            <p className="encouragement">Đừng lo, tiến độ của bạn được lưu cục bộ và sẽ không mất.</p>
          </main>
        </div>
      );
    }

    return this.props.children;
  }
}

export function GlobalErrorFallback() {
  return (
    <div className="page-shell" style={{ padding: "40px 20px", textAlign: "center" }}>
      <header className="topbar" style={{ borderBottom: "none", minHeight: "auto" }}>
        <a className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">日</span>
          <span>Nihongo Speaking</span>
        </a>
      </header>
      <main className="test-panel" style={{ maxWidth: "520px" }}>
        <div className="prompt-card" style={{ background: "#fff5f5", borderColor: "#fccccc" }}>
          <p className="prompt-label" style={{ color: "#943d32" }}>Lỗi nghiêm trọng</p>
          <p style={{ fontFamily: "inherit", fontSize: "18px", color: "#943d32" }}>
            Ứng dụng gặp sự cố không mong muốn. Dữ liệu học tập của bạn an toàn trong trình duyệt.
          </p>
        </div>
        <div className="controls" style={{ flexDirection: "column", gap: "12px" }}>
          <button className="primary-button" onClick={() => window.location.reload()} type="button">
            Thử lại
          </button>
          <button className="secondary-button" onClick={() => window.location.href = "/"} type="button">
            Về trang chủ
          </button>
        </div>
      </main>
    </div>
  );
}