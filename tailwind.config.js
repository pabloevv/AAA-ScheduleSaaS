import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        borde: "hsl(var(--borde))",
        fondo: "hsl(var(--fondo))",
        texto: "hsl(var(--texto))",
        primario: {
          DEFAULT: "hsl(var(--primario))",
          foreground: "hsl(var(--primario-foreground))",
        },
        secundario: {
          DEFAULT: "hsl(var(--secundario))",
          foreground: "hsl(var(--secundario-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui"],
        editorial: ["DM Serif Display", "Georgia", "serif"],
      },
      boxShadow: {
        suave: "0 24px 70px rgba(32, 31, 58, 0.10)",
        tarjeta: "0 12px 38px rgba(42, 40, 78, 0.065)",
        movil: "0 10px 28px rgba(42, 40, 78, 0.08)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      keyframes: {
        entrada: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulsoSuave: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".7", transform: "scale(.88)" },
        },
      },
      animation: {
        entrada: "entrada .45s ease-out both",
        "pulso-suave": "pulsoSuave 1.7s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
};
