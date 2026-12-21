/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        luxora: {
          black: '#060608',
          ink: '#0b0b0f',
          panel: '#121116',
          raised: '#1a181e',
          border: '#2a2730',
          gold: '#d4af37',
          goldLight: '#f6e4a6',
          goldBright: '#f2cf6b',
          goldDark: '#9c7a22',
          champagne: '#e8d5a3',
          cream: '#f7f1e4',
          ivory: '#f3ecdd',
          parchment: '#e9dfcb',
          muted: '#a29da8',
          dim: '#746f7a',
          wine: '#6d1b2b',
          wineDark: '#3a0f19',
          success: '#3ecf8e',
          danger: '#ef6a6a'
        }
      },
      fontFamily: {
        sans: ['Cairo', 'Segoe UI', 'Tahoma', 'sans-serif'],
        display: ['Playfair Display', 'Cairo', 'Georgia', 'serif']
      },
      boxShadow: {
        card: '0 24px 60px -36px rgba(34, 23, 6, 0.35)',
        cardHover: '0 32px 70px -32px rgba(34, 23, 6, 0.5)',
        gold: '0 14px 40px -14px rgba(212, 175, 55, 0.5)',
        goldSoft: '0 0 0 1px rgba(212, 175, 55, 0.22), 0 24px 60px -30px rgba(212, 175, 55, 0.35)',
        modal: '0 40px 90px -24px rgba(0, 0, 0, 0.85)'
      },
      backgroundImage: {
        'gold-sheen': 'linear-gradient(120deg, #f7e6ad 0%, #dcb84d 38%, #a47f28 78%, #c9a23d 100%)',
        'gold-text': 'linear-gradient(110deg, #fbf0c6 0%, #e3c05a 40%, #b58d2b 82%)',
        'wine-radial': 'radial-gradient(circle at 25% 20%, rgba(109, 27, 43, 0.55), transparent 55%)'
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        marqueeRtl: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(50%)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' }
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-18px) rotate(1deg)' }
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '100%': { transform: 'translateX(240%) skewX(-18deg)' }
        },
        spinSlow: {
          to: { transform: 'rotate(360deg)' }
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' }
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        pop: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '70%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        },
        drawerIn: {
          from: { opacity: '0', transform: 'translateY(14px) scale(0.985)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' }
        },
        overlayIn: {
          from: { opacity: '0' },
          to: { opacity: '1' }
        },
        checkRing: {
          '0%': { transform: 'scale(0.4)', opacity: '0' },
          '60%': { transform: 'scale(1.12)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        }
      },
      animation: {
        marquee: 'marquee 34s linear infinite',
        marqueeRtl: 'marqueeRtl 34s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        shimmer: 'shimmer 2.8s ease-in-out infinite',
        'spin-slow': 'spinSlow 22s linear infinite',
        glow: 'glowPulse 5s ease-in-out infinite',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        pop: 'pop 0.32s ease-out both',
        'drawer-in': 'drawerIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) both',
        'overlay-in': 'overlayIn 0.2s ease-out both',
        'check-ring': 'checkRing 0.5s cubic-bezier(0.16, 1, 0.3, 1) both'
      }
    }
  },
  plugins: []
}
