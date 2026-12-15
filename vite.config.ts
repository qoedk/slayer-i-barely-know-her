import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  plugins: [{ name: 'revision', transformIndexHtml: html => html.replace('BUILD_REV', process.env.GITHUB_SHA?.slice(0, 7) ?? execSync('git rev-parse --short HEAD').toString().trim()) }],
  build: {
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules\/three\/(?!examples\/jsm\/libs\/fflate)/ }] } },
    },
  },
})
