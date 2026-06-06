/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "Kantumruy Pro", "system-ui", "sans-serif"]
      },
      colors: {
        medikrom: {
          teal: "#0f766e",
          blue: "#2563eb",
          ink: "#102033",
          mist: "#f5fbfb"
        }
      },
      boxShadow: {
        soft: "0 18px 60px rgba(15, 118, 110, 0.10)"
      }
    }
  },
  plugins: []
};
