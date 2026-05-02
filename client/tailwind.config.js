import containerQueries from '@tailwindcss/container-queries';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "on-primary-fixed": "#403f3f",
        "secondary-fixed": "#f2e0cb",
        "on-surface-variant": "#5c605d",
        "secondary-container": "#f2e0cb",
        "on-surface": "#2f3331",
        "on-primary": "#faf7f6",
        "on-secondary-fixed-variant": "#66594a",
        "inverse-surface": "#0d0e0e",
        "outline-variant": "#afb3b0",
        "on-tertiary-fixed-variant": "#666666",
        "primary-fixed": "#e5e2e1",
        "on-tertiary-container": "#5c5c5b",
        "secondary-dim": "#5e5142",
        "on-primary-fixed-variant": "#5c5b5b",
        "on-background": "#2f3331",
        "surface-bright": "#faf9f7",
        "on-secondary": "#fff7f3",
        "primary-container": "#e5e2e1",
        "outline": "#777c79",
        "background": "#faf9f7",
        "inverse-primary": "#ffffff",
        "tertiary-fixed": "#f5f3f3",
        "tertiary-container": "#f5f3f3",
        "surface-container-highest": "#e0e3e0",
        "error": "#9f403d",
        "on-tertiary-fixed": "#494949",
        "tertiary": "#5f5f5f",
        "secondary-fixed-dim": "#e4d2be",
        "surface-tint": "#5f5e5e",
        "surface-container-lowest": "#ffffff",
        "on-secondary-container": "#5c5040",
        "secondary": "#6a5d4d",
        "error-dim": "#4e0309",
        "surface-container-low": "#f3f4f1",
        "primary-dim": "#535252",
        "surface": "#faf9f7",
        "primary-fixed-dim": "#d6d4d3",
        "primary": "#5f5e5e",
        "on-secondary-fixed": "#493d2f",
        "on-tertiary": "#fbf8f8",
        "on-error": "#fff7f6",
        "tertiary-dim": "#535353",
        "surface-container-high": "#e6e9e6",
        "on-error-container": "#752121",
        "surface-container": "#edeeeb",
        "tertiary-fixed-dim": "#e7e5e4",
        "inverse-on-surface": "#9d9d9b",
        "error-container": "#fe8983",
        "on-primary-container": "#525151",
        "surface-variant": "#e0e3e0"
      },
      borderRadius: {
        "DEFAULT": "0px",
        "md": "0px",
        "lg": "0px",
        "xl": "0px",
        "full": "9999px"
      },
      fontFamily: {
        "headline": ["Noto Serif", "serif"],
        "body": ["Manrope", "sans-serif"],
        "label": ["Manrope", "sans-serif"]
      },
      screens: {
        'desktop': '1181px',
      }
    },
  },
  plugins: [containerQueries, forms],
}
