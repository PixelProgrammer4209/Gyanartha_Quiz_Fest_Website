/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Fixed brand palette
        carbon: "#0B0B0B",
        ivory: "#F3F0E8",
        gold: {
          DEFAULT: "#F5C400",
          deep: "#7A5C00",
          hover: "#FFD426",
        },
        violet: "#5141A8",
        sage: "#A7B88B",

        // Semantic roles (driven by CSS variables so the same components
        // work in both the light editorial theme and the dark admin theme)
        page: "rgb(var(--c-page) / <alpha-value>)",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        muted: "rgb(var(--c-muted) / <alpha-value>)",
        subtle: "rgb(var(--c-subtle) / <alpha-value>)",
        parchment: "rgb(var(--c-parchment) / <alpha-value>)",
        accent: "rgb(var(--c-accent) / <alpha-value>)",
        "accent-hover": "#FFD426",
        softwhite: "rgb(var(--c-surface) / <alpha-value>)",
        danger: "rgb(var(--c-danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: [
          '"Brawler"',
          "Georgia",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
        display: [
          '"BBH Hegarty"',
          "ui-sans-serif",
          "system-ui",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        serif: [
          '"Brawler"',
          "Georgia",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
      },
      boxShadow: {
        hard: "6px 6px 0 0 #0B0B0B",
        "hard-gold": "6px 6px 0 0 #F5C400",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.2, 0.7, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
