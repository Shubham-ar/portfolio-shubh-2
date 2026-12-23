/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#f6f7f5",
        ink: "#13201f",
        accent: "#2c6975",
        bios: {
          blue: "#0000a8",
          gray: "#c0c0c0",
          white: "#ffffff",
          yellow: "#ffff55",
          cyan: "#55ffff",
        },
      },
    },
  },
  plugins: [],
};
