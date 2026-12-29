// Usage (needs: npm i three gsap esbuild @fontsource/amiri): node build.mjs <node_modules dir>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const modules = resolve(process.argv[2] ?? 'node_modules');
const require = createRequire(modules + '/x.js');
const here = import.meta.dirname;
const js = require('esbuild').buildSync({
  entryPoints: [here + '/scene.js'], bundle: true, minify: true, format: 'iife', write: false,
  nodePaths: [modules], legalComments: 'inline',
}).outputFiles[0].text;
const fonts = ['arabic', 'latin'].flatMap(sub => [400, 700].map(weight => {
  const data = readFileSync(`${modules}/@fontsource/amiri/files/amiri-${sub}-${weight}-normal.woff2`).toString('base64');
  const range = sub === 'arabic' ? 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF' : 'U+0000-00FF,U+2000-206F,U+2190-21FF';
  return `@font-face{font-family:Amiri;font-weight:${weight};unicode-range:${range};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
})).join('\n');
const html = readFileSync(here + '/page.html', 'utf8')
  .replace('/*FONTS*/', () => fonts)
  .replace('/*APP*/', () => js.replaceAll('</script', '<\\/script'));
writeFileSync(here + '/../envelope.html', html);
