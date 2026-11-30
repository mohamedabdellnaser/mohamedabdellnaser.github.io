/* Assembles the web assets for the Android app: the same app as the website, with fonts bundled for offline use */
import fs from 'fs';
import path from 'path';
const root = path.resolve(import.meta.dirname, '..'), out = path.resolve(import.meta.dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out + '/fonts', { recursive: true });
for (const d of ['css', 'js', 'data']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
fs.copyFileSync(path.join(root, 'icon.svg'), path.join(out, 'icon.svg'));
const FONTS = { 'ibm-plex-sans-arabic': [400, 500, 600, 700], 'reem-kufi': [500, 700], amiri: [400, 700], 'amiri-quran': [400], 'aref-ruqaa': [700] };
let css = '';
for (const [fam, weights] of Object.entries(FONTS)) for (const w of weights) for (const sub of ['arabic', 'latin']) {
  const dir = path.join(import.meta.dirname, 'node_modules/@fontsource', fam);
  const file = `${fam}-${sub}-${w}-normal.woff2`;
  if (!fs.existsSync(path.join(dir, 'files', file))) continue;
  fs.copyFileSync(path.join(dir, 'files', file), path.join(out, 'fonts', file));
  const src = fs.readFileSync(path.join(dir, `${sub}-${w}.css`), 'utf8');
  const fam2 = /font-family:\s*([^;]+);/.exec(src)[1], range = /unicode-range:\s*([^;]+);/.exec(src);
  css += `@font-face{font-family:${fam2};font-style:normal;font-display:swap;font-weight:${w};src:url(../fonts/${file}) format('woff2');${range ? 'unicode-range:' + range[1] + ';' : ''}}\n`;
}
fs.writeFileSync(out + '/css/fonts.css', css);
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<link rel="preconnect"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="css/fonts.css">')
  .replace(/<link rel="manifest"[^>]*>\n/, '');
if (html.includes('fonts.googleapis')) throw new Error('font link not replaced');
fs.writeFileSync(out + '/index.html', html);
console.log('www ready', css.split('\n').length - 1, 'font faces');
