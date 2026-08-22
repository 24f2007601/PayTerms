/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        razor: {
          dark: "#0B132B",
          navy: "#0C2340",
          card: "#121E36",
          border: "#1E2E4E",
          blue: "#3395FF",
          accent: "#0070F3",
          hover: "#1D4ED8",
        },
        risk: {
          high: "#F43F5E",
          highBg: "rgba(244, 63, 94, 0.12)",
          med: "#F59E0B",
          medBg: "rgba(245, 158, 11, 0.12)",
          low: "#10B981",
          lowBg: "rgba(16, 185, 129, 0.12)",
        }
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        display: ['var(--font-outfit)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
