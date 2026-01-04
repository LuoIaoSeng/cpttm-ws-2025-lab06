import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                practice1: resolve(__dirname, 'practice1/index.html'),
                practice2: resolve(__dirname, 'practice2/index.html'),
            },
        },
    },
})
