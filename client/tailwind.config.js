/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
	theme: {
		extend: {
			colors: {
				black: '#010101',
				white: '#ffffff',
				grey: '#F5F5F7',
			},
		},
	},
	plugins: [
		function ({ addBase }) {
			addBase({
				'html, body': {
					margin: 0,
					padding: 0,
					fontFamily: "'Noto Sans KR', sans-serif",
				},
				button: {
					cursor: 'pointer',
				},
			});
		},
	],
};
