import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { readFileSync } from 'node:fs';

// v0.12: a tela de carregamento roda inline no HTML, antes de qualquer módulo
const inlineLoader = () => ({
  name: 'inline-loader',
  transformIndexHtml: (html) => html.replace('<!--loader-inline-->',
    `<script>${readFileSync(new URL('./src/loader-inline.js', import.meta.url), 'utf8')}</script>`),
});

// a versão vive só no package.json; vai para <meta name="version"> (não aparece na tela)
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const appVersion = () => ({
  name: 'app-version',
  transformIndexHtml: (html) => html.replace('%APP_VERSION%', version),
});

// base './' + roteamento por hash => funciona no GitHub Pages em qualquer subcaminho
// `npm run build:single` gera um único index.html (usado para a preview publicada)
//
// Servidor de desenvolvimento em HTTPS (certificado autoassinado) e aberto na rede:
// o celular só libera o giroscópio (DeviceOrientation) em conexão segura.
// Acesse https://IP-DO-PC:5173 e aceite o aviso de certificado uma vez.
// `npm run dev:http` volta para HTTP se precisar.
export default defineConfig(({ command, mode }) => ({
  base: './',
  plugins: [
    inlineLoader(),
    appVersion(),
    ...(command === 'serve' && mode !== 'http' ? [basicSsl({ name: 'portfolio-meirinho' })] : []),
    ...(mode === 'single' ? [viteSingleFile()] : []),
  ],
  server: { host: true },
  preview: { host: true },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    assetsInlineLimit: mode === 'single' ? 100000000 : 4096,
  },
}));
