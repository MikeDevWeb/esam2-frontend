import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      // @coreui/chartjs no declara "exports"; en Node/Vitest se resolvería a su build CJS,
      // que no permite importaciones nominadas desde @coreui/angular-chartjs.
      '@coreui/chartjs': fileURLToPath(
        new URL('./node_modules/@coreui/chartjs/dist/js/coreui-chartjs.esm.js', import.meta.url)
      )
    }
  },
  ssr: {
    noExternal: ['@coreui/chartjs', '@coreui/angular-chartjs']
  },
  test: {
    setupFiles: ['./src/test-setup.ts'],
    server: {
      deps: {
        inline: [/@coreui\/chartjs/, /@coreui\/angular-chartjs/]
      }
    }
  }
});
