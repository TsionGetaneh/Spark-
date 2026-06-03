import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#FF6B9D',
                    50: '#FFF0F6',
                    100: '#FFD6E8',
                    200: '#FFADD1',
                    300: '#FF84BA',
                    400: '#FF6B9D',
                    500: '#FF4785',
                    600: '#FF1F6D',
                    700: '#E6005A',
                    800: '#B30047',
                    900: '#800033',
                },
                coral: '#FF8E53',
                purple: {
                    DEFAULT: '#7C3AED',
                    light: '#A78BFA',
                },
                dark: {
                    DEFAULT: '#0F0F1A',
                    card: '#1A1A2E',
                    elevated: '#252542',
                },
                light: {
                    DEFAULT: '#FFF5F7',
                    card: '#FFFFFF',
                },
            },
            backgroundImage: {
                'spark-gradient': 'linear-gradient(135deg, #FF6B9D 0%, #FF8E53 100%)',
                'spark-gradient-vertical': 'linear-gradient(180deg, #FF6B9D 0%, #FF8E53 100%)',
                'dark-gradient': 'linear-gradient(180deg, #0F0F1A 0%, #1A1A2E 100%)',
                'card-gradient': 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.8) 100%)',
            },
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'bounce-soft': 'bounce-soft 2s ease-in-out infinite',
                'float': 'float 6s ease-in-out infinite',
                'heartbeat': 'heartbeat 1.5s ease-in-out infinite',
            },
            keyframes: {
                'bounce-soft': {
                    '0%, 100%': { transform: 'translateY(-5%)' },
                    '50%': { transform: 'translateY(0)' },
                },
                'float': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                'heartbeat': {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.1)' },
                },
            },
            borderRadius: {
                '2xl': '1rem',
                '3xl': '1.5rem',
                '4xl': '2rem',
            },
            boxShadow: {
                'spark': '0 4px 30px rgba(255, 107, 157, 0.3)',
                'spark-lg': '0 8px 50px rgba(255, 107, 157, 0.4)',
                'card': '0 4px 20px rgba(0, 0, 0, 0.3)',
            },
        },
    },
    plugins: [],
}

export default config
