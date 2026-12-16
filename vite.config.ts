import { cloudflare } from '@cloudflare/vite-plugin'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: mode === 'test' ? [] : [react(), cloudflare()],
  define: { __BUILD__: JSON.stringify(process.env.BUILD_ID || 'local') }
}))
