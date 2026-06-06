/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        arena: {
          bg: "#0a0a1a",
          panel: "#12122a",
          panel2: "#1a1a3a",
          cyan: "#00f0ff",
          pink: "#ff00aa",
          gold: "#ffb800",
          gray: "#2a2a4a",
          text: "#e0e0ff",
          muted: "#8888bb",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', "sans-serif"],
        mono: ['"JetBrains Mono"', '"Fira Code"', "monospace"],
      },
      boxShadow: {
        "neon-cyan":
          "0 0 20px rgba(0,240,255,0.5), 0 0 40px rgba(0,240,255,0.3)",
        "neon-pink":
          "0 0 20px rgba(255,0,170,0.5), 0 0 40px rgba(255,0,170,0.3)",
        "neon-gold":
          "0 0 20px rgba(255,184,0,0.5), 0 0 40px rgba(255,184,0,0.3)",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
        shake: "shake 0.5s ease-in-out",
        "tilt-left": "tiltLeft 0.8s ease-out forwards",
        "tilt-right": "tiltRight 0.8s ease-out forwards",
        "tilt-reset": "tiltReset 0.5s ease-out forwards",
        "scale-in": "scaleIn 0.4s ease-out",
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", filter: "brightness(1)" },
          "50%": { opacity: "0.85", filter: "brightness(1.3)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-5px)" },
          "40%, 80%": { transform: "translateX(5px)" },
        },
        tiltLeft: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(-8deg)" },
        },
        tiltRight: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(8deg)" },
        },
        tiltReset: {
          "0%": { transform: "rotate(var(--current-tilt, 0deg))" },
          "100%": { transform: "rotate(0deg)" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
