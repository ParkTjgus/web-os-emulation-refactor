import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // server: {
  // 	proxy: {
  // 		'/system': {
  // 			target: 'http://localhost:3000',
  // 			changeOrigin: true, //  요청 헤더 host 필드 값을 대상 서버의 호스트 이름으로  변경
  // 			secure: false, // HTTPS 사용 시 true로 설정할 수 있습니다.
  // 			// rewrite: (path) => path.replace(/^\/system/, ''), // 필요에 따라 경로를 재작성할 수 있습니다.
  // 		},
  // 	},
  // },
  server: {
    host: true,
    watch: {
      usePolling: true,
    },
    hmr: {
      clientPort: 5173,
    },
  },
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
