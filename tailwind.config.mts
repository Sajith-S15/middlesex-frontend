import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Design Tokens: Color Palette
      colors: {
        // Semantic colors as per UI/UX Pro Max framework
        "primary-action": "#0ea5e9", // Emerald blue (brand)
        "warning-alert": "#f59e0b", // Amber for warnings/alerts
      },
      // Design Tokens: Spacing Scale (4/8dp system)
      spacing: {
        "xs": "4px",
        "sm": "8px",
        "md": "12px",
        "lg": "16px",
        "xl": "24px",
        "2xl": "32px",
        "3xl": "48px",
      },
      // Design Tokens: Typography
      fontSize: {
        // Label (Form labels, captions)
        "label": ["14px", { lineHeight: "1.4", fontWeight: "500" }],
        // Body (Regular text)
        "body": ["16px", { lineHeight: "1.5", fontWeight: "400" }],
        // Title (Subtitles)
        "title": ["18px", { lineHeight: "1.3", fontWeight: "600" }],
        // Display (Headlines)
        "display": ["24px", { lineHeight: "1.2", fontWeight: "700" }],
        // Large display
        "display-lg": ["28px", { lineHeight: "1.2", fontWeight: "700" }],
      },
      // Design Tokens: Animation/Motion
      animation: {
        "slide-in-top": "slideInTop 0.2s ease-out",
        "fade-in": "fadeIn 0.2s ease-out",
      },
      keyframes: {
        slideInTop: {
          "0%": {
            transform: "translateY(-8px)",
            opacity: "0",
          },
          "100%": {
            transform: "translateY(0)",
            opacity: "1",
          },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      // Design Tokens: Border Radius
      borderRadius: {
        "lg": "12px",
        "xl": "16px",
      },
      // Design Tokens: Box Shadow (elevation scale)
      boxShadow: {
        "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
        "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
