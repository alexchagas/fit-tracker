module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#10b981",
        accent: "#2563eb",
        ink: "#0f172a",
        surface: "#ffffff",
        muted: "#94a3b8",
        canvas: "#f8fafc",
        slateBase: "#1e293b"
      },
      fontFamily: {
        display: ["Outfit", "Inter", "ui-sans-serif", "system-ui"],
        body: ["Inter", "ui-sans-serif", "system-ui"]
      },
      borderRadius: {
        xl: "16px",
        "2xl": "20px",
        "3xl": "28px"
      },
      boxShadow: {
        card: "0 18px 40px rgba(15, 23, 42, 0.06)"
      }
    }
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/typography")]
};
