import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const corePath = path.join(root, '../dist/core.js');
const bytes = fs.readFileSync(corePath).length;
const limit = 1024;

if (bytes > limit) {
  console.error(`core.js is ${bytes} bytes (limit ${limit})`);
  process.exit(1);
}

console.log(`core.js size OK: ${bytes} bytes`);
