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
        navy: {
          50: "#eef3f9",
          100: "#d5e0f0",
          600: "#1b4378",
          800: "#0F294A",
          900: "#091b33",
        },
        gold: {
          400: "#d9b55b",
          500: "#C8A042",
          600: "#a8822e",
        },
      },
    },
  },
  plugins: [],
};
export default config;
