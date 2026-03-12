/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/webview/index.html",
    "./src/webview/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'spin-slow': 'spin 8s linear infinite',
      },
    },
  },
  plugins: [],
}
