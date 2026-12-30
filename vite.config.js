import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base ensures assets resolve both locally and at https://<user>.github.io/<repo>/
  base: './',
});
