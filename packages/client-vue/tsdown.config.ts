import vue from 'unplugin-vue/rolldown';
import { defineConfig } from 'tsdown';

export default defineConfig({
    entry: 'src/index.ts',
    format: 'esm',
    dts: false,
    sourcemap: true,
    shims: true,
    plugins: [vue()],
});
