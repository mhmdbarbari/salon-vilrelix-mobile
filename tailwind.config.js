/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        espresso: "#2b1810",
        "espresso-soft": "#6b5346",
        gold: "#b68a4e",
        "gold-light": "#d9b878",
        "gold-deep": "#8a6530",
        porcelain: "#fdf9f4",
        ink: "#231f1c",
        "ink-soft": "#6b625c",
        cream: "#fdf8f2",
        sage: "#7a8f6e",
        "sage-light": "#eef2ea",
        "sage-deep": "#55684a",
        terracotta: "#b5563a",
        "terracotta-light": "#fbe9e3",
      },
    },
  },
  plugins: [],
};
