// Daily-use build: points at the deployed server and lands in ../release (load that folder in Chrome).
// `npm run build` stays on localhost for development. Override with GUTTER_API_URL=... npm run release.
import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const env = { ...process.env, GUTTER_API_URL: process.env.GUTTER_API_URL || 'https://gutter-api.amanahmad.xyz' };
const run = (cmd) => execSync(cmd, { cwd: here('..'), env, stdio: 'inherit' });

rmSync(here('../dist'), { recursive: true, force: true });
run('npx vite build');
run('node scripts/build.mjs');
rmSync(here('../../release'), { recursive: true, force: true });
cpSync(here('../dist'), here('../../release'), { recursive: true });
console.log(`release/ built for ${env.GUTTER_API_URL}`);
