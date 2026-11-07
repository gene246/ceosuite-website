import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(ROOT, 'dist-reference');
// The archive remains namespaced so staging and production never collide.
fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(ROOT, 'mirror'), path.join(output, 'mirror'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'mirror', 'index.html'), path.join(output, 'index.html'));
console.log('[build:mirror] Reference frontend exported to dist-reference/ (no backend or credentials).');
