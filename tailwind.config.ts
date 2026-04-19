import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "vault-green": "#35E0B1",
        "vault-green-dark": "#20C596",
        "vault-cyan": "#76D7FF",
        "risk-red": "#FF6363",
        "risk-yellow": "#F2B84B",
        "bg-dark": "#08111A",
        "bg-card": "#0F1A2A",
        "bg-card-hover": "#142235",
        "bg-panel": "#101D2F",
        "border-subtle": "#233145",
        "line-strong": "#35506D",
      },
      fontFamily: {
        sans: [
          "Aptos",
          "Segoe UI Variable",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "Bahnschrift",
          "Aptos Display",
          "Segoe UI Variable Display",
          "Aptos",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "Cascadia Code",
          "Aptos Mono",
          "Consolas",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      boxShadow: {
        vault: "0 18px 60px rgba(0, 0, 0, 0.28)",
        glow: "0 0 0 1px rgba(53, 224, 177, 0.15), 0 20px 80px rgba(53, 224, 177, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
