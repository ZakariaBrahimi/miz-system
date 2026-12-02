// Ships the generated tokens inside @miz/react so the published package is self-contained:
//   @miz/react/tokens.css, @miz/react/tailwind.css, @miz/react/tokens (JS)
import { cp, mkdir } from 'node:fs/promises';
const src = new URL('../../tokens/dist/', import.meta.url);
const out = new URL('../dist/tokens/', import.meta.url);
await mkdir(out, { recursive: true });
await cp(new URL('css/all.css', src), new URL('all.css', out));
await cp(new URL('tailwind/theme.css', src), new URL('tailwind.css', out));
await cp(new URL('js/index.js', src), new URL('index.js', out));
await cp(new URL('js/index.d.ts', src), new URL('index.d.ts', out));
console.log('copied tokens into dist/tokens');
