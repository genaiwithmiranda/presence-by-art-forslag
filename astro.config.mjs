import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// På GitHub Pages ligger sajten under /<repo>/. BASE_PATH sätts bara i GitHub-bygget,
// så lokalt fungerar allt som vanligt på http://localhost:4321/.
const base = process.env.BASE_PATH || '/';

// Länkarna i komponenterna är skrivna som "/metoden" osv. Efter bygget får de rätt prefix.
function basLankar() {
  return {
    name: 'bas-lankar',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (base === '/') return;
        const b = base.replace(/\/$/, '');
        const esc = b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`((?:href|src|action)=")/(?!/|${esc.slice(1)}(?:/|"))`, 'g');
        const root = fileURLToPath(dir);
        const walk = async (d) => {
          for (const e of await readdir(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) await walk(p);
            else if (e.name.endsWith('.html')) {
              const s = await readFile(p, 'utf8');
              // Sidlänkar får ett avslutande snedstreck (/kontakt?x → /kontakt/?x), så att GitHub inte behöver omdirigera
              const ut = s.replace(re, `$1${b}/`).replace(
                new RegExp(`((?:href|action)="${esc}/[a-z0-9-]+)(?=[?#"])`, 'g'),
                '$1/'
              );
              await writeFile(p, ut);
            }
          }
        };
        await walk(root);
      },
    },
  };
}

export default defineConfig({
  site: process.env.SITE_URL,
  base,
  server: { port: 4321 },
  devToolbar: { enabled: false },
  integrations: [basLankar()],
});
