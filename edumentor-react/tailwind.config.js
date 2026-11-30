/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                primary: ['Outfit', 'sans-serif'],
                secondary: ['Inter', 'sans-serif'],
            },
            colors: {
                grad: {
                    primary: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                }
            }
        },
    },
    plugins: [],
}
