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
        brutal: {
          bg: "#F4F4F5",
          surface: "#FFFFFF",
          dark: "#09090B",
          border: "#09090B",
          muted: "#71717A",
          yellow: "#FFE600",
          accent: "#18181B",
        },
        risk: {
          high: "#E11D48",
          highBg: "#FFE4E6",
          med: "#D97706",
          medBg: "#FEF3C7",
          low: "#059669",
          lowBg: "#D1FAE5",
        }
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px #09090B',
        'brutal-sm': '2px 2px 0px 0px #09090B',
        'brutal-lg': '6px 6px 0px 0px #09090B',
        'brutal-yellow': '4px 4px 0px 0px #FFE600',
        'brutal-hover': '6px 6px 0px 0px #09090B',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Space Mono', 'monospace'],
        heading: ['Outfit', 'Cabinet Grotesk', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
