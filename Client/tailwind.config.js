/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: token("--c-canvas"),
        surface: token("--c-surface"),
        "surface-2": token("--c-surface-2"),
        "surface-3": token("--c-surface-3"),
        border: token("--c-border"),
        "border-strong": token("--c-border-strong"),
        ink: token("--c-ink"),
        "ink-soft": token("--c-ink-soft"),
        muted: token("--c-muted"),
        subtle: token("--c-subtle"),
        primary: token("--c-primary"),
        "primary-hover": token("--c-primary-hover"),
        "primary-soft": token("--c-primary-soft"),
        accent: token("--c-accent"),
        "accent-soft": token("--c-accent-soft"),
        violet: token("--c-violet"),
        "violet-soft": token("--c-violet-soft"),
        sky: token("--c-sky"),
        "sky-soft": token("--c-sky-soft"),
        success: token("--c-success"),
        "success-soft": token("--c-success-soft"),
        warning: token("--c-warning"),
        "warning-soft": token("--c-warning-soft"),
        danger: token("--c-danger"),
        "danger-soft": token("--c-danger-soft"),
      },
      fontFamily: {
        sans: [
          '"Inter"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          '"Inter"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      letterSpacing: {
        tightest: "-0.025em",
      },
      borderRadius: {
        xl: "0.625rem",
        "2xl": "0.75rem",
        "3xl": "0.875rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,24,40,0.04)",
        lift: "0 8px 24px -14px rgba(16,24,40,0.18)",
        pop: "0 24px 60px -24px rgba(16,24,40,0.3)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.55)",
      },
      keyframes: {
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(.965)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "slide-in": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "dropdown-in": {
          "0%": { opacity: "0", transform: "translateY(-4px) scale(.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(14px) scale(.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "bar-grow": {
          "0%": { transform: "scaleY(0.02)" },
          "100%": { transform: "scaleY(1)" },
        },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        "fade-in": "fade-in .25s ease-out both",
        "fade-up": "fade-up .4s cubic-bezier(.22,.68,0,1) both",
        "scale-in": "scale-in .22s cubic-bezier(.22,.68,0,1) both",
        "slide-in": "slide-in .3s cubic-bezier(.22,.68,0,1) both",
        "slide-in-right": "slide-in-right .32s cubic-bezier(.22,.68,0,1) both",
        "dropdown-in": "dropdown-in .16s ease-out both",
        "toast-in": "toast-in .32s cubic-bezier(.22,.68,0,1) both",
        "bar-grow": "bar-grow .7s cubic-bezier(.22,.68,0,1) both",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(.22,.68,0,1)",
      },
    },
  },
  plugins: [],
};
