import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [react(), tailwindcss()],
	// server: {
	// 	host: '0.0.0.0',
	// 	port: 5173,
	// },
	resolve: {
		alias: {
			'@': path.resolve(__dirname, 'src'),
			'@pages': path.resolve(__dirname, 'src/pages'),
			'@styles': path.resolve(__dirname, 'src/styles'),
			'@types': path.resolve(__dirname, 'src/types'),
			'@components': path.resolve(__dirname, 'src/components'),
			'@utils': path.resolve(__dirname, 'src/utils'),
			'@apis': path.resolve(__dirname, 'src/apis'),
			'@hooks': path.resolve(__dirname, 'src/hooks'),
			'@store': path.resolve(__dirname, 'src/store'),
			'@constants': path.resolve(__dirname, 'src/constants'),
		},
	},
});
