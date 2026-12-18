import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "brand-navy": "#1C1917",
        "court-tint": "#FFF1EB",
        "court-tint-hover": "#FFE4D6",
        "court-border": "#FED7AA",
        "pool-tint": "#EFECE6",
        "map-park": "#E7ECE5",
        success: "#C2410C",
        warning: "#9A3412",
        "light-primary": "#C2410C",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#9A3412",
        "light-on-primary-container": "#FFFFFF",
        "light-secondary": "#57534E",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#EFECE6",
        "light-on-secondary-container": "#1C1917",
        "light-tertiary": "#78716C",
        "light-on-tertiary": "#FFFFFF",
        "light-tertiary-container": "#E5E0D8",
        "light-on-tertiary-container": "#1C1917",
        "light-error": "#BA1A1A",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FFDAD6",
        "light-on-error-container": "#93000A",
        "light-background": "#F7F5F0",
        "light-on-background": "#1C1917",
        "light-surface": "#FFFFFF",
        "light-surface-dim": "#E5E0D8",
        "light-surface-bright": "#FFFFFF",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F7F5F0",
        "light-surface-container": "#EFECE6",
        "light-surface-container-high": "#E5E0D8",
        "light-surface-container-highest": "#DDD6CC",
        "light-on-surface": "#1C1917",
        "light-surface-variant": "#EFECE6",
        "light-on-surface-variant": "#57534E",
        "light-outline": "#78716C",
        "light-outline-variant": "#E5E0D8",
        "light-inverse-surface": "#1C1917",
        "light-inverse-on-surface": "#FFFFFF",
        "light-inverse-primary": "#FDBA74",
        "light-shadow": "#1C1917",
        "light-scrim": "#1C1917",
      },
      borderRadius: {
        sm: "6px",
        btn: "10px",
        DEFAULT: "12px",
        media: "14px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "64px",
        "page-margin": "32px",
        "btn-x": "22px",
        "btn-y": "12px",
      },
      fontFamily: {
        display: ["var(--font-bricolage-grotesque)", "sans-serif"],
        headline: ["var(--font-bricolage-grotesque)", "sans-serif"],
        title: ["var(--font-dm-sans)", "sans-serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
        label: ["var(--font-dm-sans)", "sans-serif"],
        mono: ["var(--font-dm-sans)", "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "52px",
          { lineHeight: "58px", letterSpacing: "-1.56px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.96px", fontWeight: "700" },
        ],
        "display-md": [
          "42px",
          { lineHeight: "48px", letterSpacing: "-1.26px", fontWeight: "700" },
        ],
        "display-md-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.84px", fontWeight: "700" },
        ],
        "headline-lg": [
          "34px",
          { lineHeight: "40px", letterSpacing: "-1.02px", fontWeight: "600" },
        ],
        "headline-lg-mobile": [
          "24px",
          { lineHeight: "30px", letterSpacing: "-0.72px", fontWeight: "600" },
        ],
        "headline-md": [
          "26px",
          { lineHeight: "32px", letterSpacing: "-0.78px", fontWeight: "600" },
        ],
        "headline-sm": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.66px", fontWeight: "600" },
        ],
        "title-lg": [
          "20px",
          { lineHeight: "26px", letterSpacing: "-0.4px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "22px", letterSpacing: "-0.2px", fontWeight: "600" },
        ],
        "body-lg": [
          "18px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-sm": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "15px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "label-md": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0px", fontWeight: "500" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "500" },
        ],
        "mono-md": [
          "15px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" },
        ],
        "mono-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "500" },
        ],
      },
      boxShadow: {
        "elevated-card":
          "0 1px 2px rgba(28,25,23,0.04), 0 8px 24px rgba(28,25,23,0.06)",
        "hero-media":
          "0 1px 2px rgba(28,25,23,0.04), 0 20px 48px rgba(28,25,23,0.12)",
        "compact-card":
          "0 1px 2px rgba(28,25,23,0.04), 0 4px 12px rgba(28,25,23,0.04)",
        "glass-chip": "0 4px 16px rgba(28,25,23,0.12)",
        "selected-charcoal": "0 4px 14px rgba(28,25,23,0.16)",
        "btn-primary-sm":
          "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 3px rgba(28,25,23,0.14)",
        "btn-primary-cta":
          "inset 0 1px 0 rgba(255,255,255,0.22), 0 4px 12px rgba(194,65,12,0.22)",
        "btn-drawer-submit":
          "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(28,25,23,0.12)",
        "btn-utility": "0 1px 2px rgba(28,25,23,0.06)",
      },
      transitionDuration: {
        DEFAULT: "150ms",
        "state-change": "150ms",
        "surface-enter": "490ms",
        "surface-exit": "320ms",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.28, 0.11, 0.32, 1)",
        "state-change": "cubic-bezier(0.28, 0.11, 0.32, 1)",
        "surface-enter": "cubic-bezier(0.28, 0.11, 0.32, 1)",
        "surface-exit": "cubic-bezier(0.32, 0.72, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
