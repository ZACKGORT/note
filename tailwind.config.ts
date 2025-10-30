import type { Config } from 'tailwindcss'
const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      bg: "var(--bg)", surface1: "var(--surface1)", surface2: "var(--surface2)",
      border: "var(--border)", fg: "var(--fg)", "fg-2": "var(--fg-2)", "fg-3": "var(--fg-3)",
      accent: "var(--accent)", success: "var(--success)", warning: "var(--warning)", danger: "var(--danger)"
    },
    borderRadius: { sm: "var(--radius-sm)", md: "var(--radius-md)", lg: "var(--radius-lg)", xl: "var(--radius-xl)" },
    boxShadow: { e0: "var(--shadow-e0)", e1: "var(--shadow-e1)", e2: "var(--shadow-e2)", e3: "var(--shadow-e3)" },
    transitionTimingFunction: { std: "var(--ease-std)", in: "var(--ease-in)", out: "var(--ease-out)" },
    transitionDuration: { tap: "var(--dur-tap)", hover: "var(--dur-hover)", modal: "var(--dur-modal)" }
  } },
  plugins: []
}
export default config
