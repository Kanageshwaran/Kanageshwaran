import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: "/",
  // Loopback-only demo service, used by npm run dev:lab. Never a production rewrite.
  server: process.env.VITE_PORTFOLIO_LAB === "1" ? { proxy: { "/api/portfolio-lab": { target: "http://127.0.0.1:8792", changeOrigin: true } } } : undefined,
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
})
