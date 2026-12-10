// Ich stelle hier Vite für die Entwicklung und den Produktionsbuild ein.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { UserConfig } from 'vite'

// Die Pakete liegen in json/node_modules. Ich lade das React-Plug-in aus dieser Installation neben meiner Paketdatei.
const require = createRequire(new URL('./json/package.json', import.meta.url))
const { default: react } = await import(pathToFileURL(require.resolve('@vitejs/plugin-react')).href)

// Ich merke mir den Pfad zu meinem Stylesheet. Das Plug-in unten liest daraus die Lizenztexte der eingebetteten Schriften.
const stylesheet = new URL('./style.css', import.meta.url)

export default {
  // Die Seite läuft auf GitHub Pages unter ashwite.github.io/portfolio/. Vite setzt diesen Pfad vor alle Dateien im Build.
  base: '/portfolio/',
  // Ich lege auch den Vite-Zwischenspeicher in derselben Paketinstallation ab.
  cacheDir: 'json/node_modules/.vite',
  // Mein Code liegt außerhalb von json/. Ich hinterlege daher die Paketpfade für seine React-Importe.
  resolve: {
    alias: Object.fromEntries(
      ['react', 'react-dom', 'react-router-dom'].map((name) => [
        name,
        fileURLToPath(new URL(`./json/node_modules/${name}`, import.meta.url)),
      ]),
    ),
  },
  plugins: [
    // Ich aktiviere das React-Plug-in, damit Vite JSX in JavaScript umwandelt.
    react(),
    {
      name: 'keep-font-licenses',
      apply: 'build',
      generateBundle(_options, bundle) {
        // Ich lese die mit /*! OFL- markierten Schriftlizenzen aus dem Stylesheet.
        const source = readFileSync(stylesheet, 'utf8')
        const licenses = source.match(/\/\*! OFL-[\s\S]*?\*\//g) ?? []

        // Ich hänge die Lizenztexte an das komprimierte CSS an, weil die Komprimierung Kommentare entfernt.
        for (const output of Object.values(bundle)) {
          if (output.type === 'asset' && output.fileName.endsWith('.css')) {
            output.source = `${output.source}\n${licenses.join('\n')}\n`
          }
        }
      },
    },
  ],
} satisfies UserConfig
