/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        y2k: {
          pink: '#FF69B4',
          hotpink: '#FF1493',
          purple: '#9B59B6',
          blue: '#00BFFF',
          cyan: '#00FFFF',
          lime: '#32CD32',
          yellow: '#FFD700',
          orange: '#FF6347',
          silver: '#C0C0C0',
          dark: '#1a1a2e',
          darker: '#0f0f1a',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive'],
        retro: ['"VT323"', 'monospace'],
        bubble: ['"Pacifico"', 'cursive'],
        comic: ['"Comic Neue"', 'cursive'],
        marker: ['"Permanent Marker"', 'cursive'],
        flower: ['"Indie Flower"', 'cursive'],
        elegant: ['"Sacramento"', 'cursive'],
        silk: ['"Silkscreen"', 'cursive'],
        lobster: ['"Lobster"', 'cursive'],
        bungee: ['"Bungee Shade"', 'cursive'],
      },
      animation: {
        'sparkle': 'sparkle 1.5s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        sparkle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px #FF69B4, 0 0 10px #FF69B4' },
          '100%': { boxShadow: '0 0 20px #FF69B4, 0 0 40px #9B59B6' },
        },
      },
    },
  },
  plugins: [],
};
