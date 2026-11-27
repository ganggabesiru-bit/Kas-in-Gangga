import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { forest: "#24473A", moss: "#4F7A5F", sage: "#CFE0D0", mist: "#F2F6F1", ink: "#1A2620" },
      fontFamily: { display: ["var(--font-display)"], body: ["var(--font-body)"] },
    },
  },
  plugins: [],
} satisfies Config;
