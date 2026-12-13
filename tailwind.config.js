/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Nền kem ấm (warm cream)
        cream: { 50: "#fbfaf7", 100: "#f5f3ec", 200: "#eadfd0" },
        // Primary xanh ngọc (jade)
        jade: { 400: "#4ade80", 500: "#22c55e", 600: "#16a34a", 700: "#15803d" },
        // Điểm nhấn vàng ấm (warm amber)
        amber: { 400: "#fbbf24", 500: "#f59e0b", 600: "#d97706" },
        // Sakura chỉ trang trí
        sakura: { 100: "#fce7f3", 200: "#fbcfe8" },
        // Xám trung tính
        stone: { 50: "#fafaf9", 100: "#f5f5f4", 200: "#e7e5e4", 500: "#a8a29e", 600: "#78716c", 900: "#292524" },
        // Vàng nền lỗi (không đỏ)
        warn: { 100: "#fef3c7", 500: "#d97706" },
        // Xanh nhạt bản sửa
        success: { 100: "#dcfce7", 500: "#22c55e" },
        // Màu nguy hiểm chỉ vùng xóa dữ liệu
        danger: { 100: "#fee2e2", 500: "#ef4444" },
        border: "rgb(var(--border))",
        input: "rgb(var(--input))",
        ring: "rgb(var(--ring))",
        background: "rgb(var(--background))",
        foreground: "rgb(var(--foreground))",
        primary: {
          DEFAULT: "rgb(var(--primary))",
          foreground: "rgb(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "rgb(var(--secondary))",
          foreground: "rgb(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "rgb(var(--destructive))",
          foreground: "rgb(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "rgb(var(--muted))",
          foreground: "rgb(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "rgb(var(--accent))",
          foreground: "rgb(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "rgb(var(--popover))",
          foreground: "rgb(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "rgb(var(--card))",
          foreground: "rgb(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        full: "9999px",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        jp: ["var(--font-jp)", "sans-serif"],
      },
      spacing: {
        18: "4.5rem",
      },
      minHeight: {
        44: "44px",
        72: "72px",
      },
      minWidth: {
        44: "44px",
        72: "72px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
}
