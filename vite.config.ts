import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'production-privacy',
      apply: 'build',
      transformIndexHtml: html => html.replace('<head>', `<head>
    <meta name="referrer" content="no-referrer">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; form-action 'none'; connect-src 'self'; frame-src 'none'">`),
    },
    {
      name: 'revision',
      transformIndexHtml: (html) =>
        html.replace(
          'BUILD_REV',
          process.env.GITHUB_SHA?.slice(0, 7) ?? execSync('git rev-parse --short HEAD').toString().trim(),
        ),
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /node_modules\/three\/build\/three\.core\.js$/, priority: 10 },
            { name: 'three', test: /node_modules\/three\/(?!examples\/jsm\/libs\/fflate)/ },
          ],
        },
      },
    },
  },
})
