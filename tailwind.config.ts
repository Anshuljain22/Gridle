import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/redesign/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        livery: "var(--bg)",
        ink: "var(--ink)",
        pop: "var(--pop)",
        tarmac: "#0c0c0e",
        tarmac2: "#151518",
        paper: "#efeadd",
        go: "#19e68c",
        amber: "#ffb703",
        purple: "#b266ff",
      },
      fontFamily: {
        sans: ["Archivo Var", "Archivo Variable", "Arial Narrow", "system-ui", "sans-serif"],
        mono: ["JetBrains Var", "JetBrains Mono Variable", "ui-monospace", "SFMono-Regular", "monospace"],
        serif: ["Instrument Serif", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
