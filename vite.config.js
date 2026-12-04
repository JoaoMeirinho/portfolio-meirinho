import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import basicSsl from '@vitejs/plugin-basic-ssl';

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
