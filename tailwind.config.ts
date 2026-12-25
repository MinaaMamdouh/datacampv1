import type { Config } from 'tailwindcss'

// TechZone brand tokens (from the TechZone brand sheet), tuned for a dark UI
// that matches the look of the existing SkillUp roadmap site:
// Midnight Blue #0D1B2A, Electric Blue #2563EB, Tech Orange #FF7A00,
// White #FFFFFF, Light Gray #E6EEF5.
const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Every colour is a CSS variable so the light theme can swap the whole
        // palette in one place. Values live in globals.css.
        night: 'rgb(var(--c-night) / <alpha-value>)',
        panel: {
          DEFAULT: 'rgb(var(--c-panel) / <alpha-value>)',
          soft: 'rgb(var(--c-panel-soft) / <alpha-value>)',
          hover: 'rgb(var(--c-panel-hover) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--c-line) / <alpha-value>)',
          soft: 'rgb(var(--c-line-soft) / <alpha-value>)',
        },
        electric: {
          DEFAULT: 'rgb(var(--c-electric) / <alpha-value>)',
          dark: 'rgb(var(--c-electric-dark) / <alpha-value>)',
          soft: 'rgb(var(--c-electric-soft) / <alpha-value>)',
        },
        ember: {
          DEFAULT: 'rgb(var(--c-ember) / <alpha-value>)',
          soft: 'rgb(var(--c-ember-soft) / <alpha-value>)',
        },
        ice: 'rgb(var(--c-ice) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          muted: 'rgb(var(--c-ink-muted) / <alpha-value>)',
          dim: 'rgb(var(--c-ink-dim) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['var(--font-cairo)', 'system-ui', 'sans-serif'],
        display: ['var(--font-plex-arabic)', 'var(--font-cairo)', 'sans-serif'],
        latin: ['var(--font-poppins)', 'var(--font-cairo)', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(255,255,255,0.03) inset, 0 18px 40px -28px rgba(0,0,0,0.9)',
        lift: '0 24px 60px -30px rgba(0,0,0,0.85)',
        glow: '0 0 0 1px rgba(59,130,246,0.35), 0 18px 50px -22px rgba(59,130,246,0.55)',
      },
      keyframes: {
        'confetti-fall': {
          '0%': { transform: 'translate3d(0,-12vh,0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translate3d(var(--drift,0), 112vh, 0) rotate(720deg)', opacity: '0.85' },
        },
        'pop-in': {
          '0%': { transform: 'scale(0.92) translateY(14px)', opacity: '0' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        rise: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'confetti-fall': 'confetti-fall 3s linear forwards',
        'pop-in': 'pop-in 0.4s cubic-bezier(0.22,1,0.36,1) both',
        rise: 'rise 0.45s ease-out both',
        float: 'float 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
