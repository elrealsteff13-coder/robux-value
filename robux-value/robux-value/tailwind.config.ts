import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { grape: "#7C3AED", volt: "#2563FF", sky2: "#22C8FF", bubble: "#FF3D9A", gold: "#FFC21A", tang: "#FF7A1A", ink: "#241B4B" },
      fontFamily: { display: ["var(--font-display)", "system-ui"], body: ["var(--font-body)", "system-ui"] },
      boxShadow: { pop: "0 10px 0 -2px rgba(124,58,237,.25), 0 22px 40px -12px rgba(37,99,255,.35)" },
    },
  },
  plugins: [],
};
export default config;
