import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  plugins: [{
    name: 'human-motion-url',
    resolveId(id) {
      if (id === 'virtual:human-motion-url') return '\0' + id
    },
    load(id) {
      if (id !== '\0virtual:human-motion-url') return
      if (this.environment.mode === 'dev')
        return "export default new URL('/src/view/human-motion.ts', location.origin).href"
      const entry = this.emitFile({
        type: 'chunk', id: 'src/view/human-motion.ts', preserveSignature: 'strict',
      })
      return 'export default import.meta.ROLLUP_FILE_URL_' + entry
    },
  }],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.core'))
            return 'three-core'
          if (id.includes('/node_modules/three/')) return 'three-renderer'
        },
      },
    },
  },
})
