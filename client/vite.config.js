import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')

  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Keep the MUI/Emotion runtime in its own long-lived vendor chunk.
            if (id.includes('node_modules/@mui') || id.includes('node_modules/@emotion')) {
              return 'mui'
            }
          },
        },
      },
    },
    server: {
      proxy: {
        '/api': {
          // Inside Docker the API lives on the `server` service, not localhost.
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
