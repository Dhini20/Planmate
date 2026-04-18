/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",  // ✅ Important! Tells Tailwind to look inside src/
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
