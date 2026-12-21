import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import process from 'node:process'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const plugins = [react()]
  if (command === 'build') {
    const value = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL?.trim()
    let url
    try {
      url = new URL(value)
    } catch {
      throw new Error('Set VITE_API_URL to the API origin before building.')
    }
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
        || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('VITE_API_URL must be an HTTPS origin or an HTTP localhost origin.')
    }
    if (process.env.VERCEL && local) {
      throw new Error('Vercel requires a public HTTPS VITE_API_URL.')
    }
    plugins.push({
      name: 'api-origin-policy',
      transformIndexHtml() {
        return [{ tag: 'meta', injectTo: 'head-prepend', attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: "connect-src 'self' " + url.origin + " https://challenges.cloudflare.com",
        } }]
      },
    })
  }
  return { plugins }
})
