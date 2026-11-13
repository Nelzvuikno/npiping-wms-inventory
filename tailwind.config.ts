import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--primary)",
          strong: "var(--primary-strong)",
          tint: "var(--primary-tint)",
          tint2: "var(--primary-tint-2)",
        },
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        border: "var(--border)",
        textColor: {
          DEFAULT: "var(--text)",
          muted: "var(--text-muted)",
        },
        semantic: {
          success: "var(--success)",
          successBg: "var(--success-bg)",
          warning: "var(--warning)",
          warningBg: "var(--warning-bg)",
          danger: "var(--danger)",
          dangerBg: "var(--danger-bg)",
          info: "var(--info)",
          infoBg: "var(--info-bg)",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        card: "0 1px 2px rgba(31, 26, 36, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
