import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Tailwind CSS v4: Vite 플러그인으로 등록 (별도 설정 파일 없음)
  plugins: [react(), tailwindcss()],
})
