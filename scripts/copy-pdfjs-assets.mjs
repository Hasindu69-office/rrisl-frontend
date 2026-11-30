import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'node_modules', '@wapplersystems', 'pdflip', 'dist');
const destinationDir = join(root, 'public', 'pdflip');

if (!existsSync(sourceDir)) {
  console.error(`pdflip dist not found at ${sourceDir}`);
  process.exit(1);
}

rmSync(destinationDir, { recursive: true, force: true });
mkdirSync(destinationDir, { recursive: true });

cpSync(join(sourceDir, 'pdflip.global.js'), join(destinationDir, 'pdflip.global.js'));
cpSync(join(sourceDir, 'pdflip.css'), join(destinationDir, 'pdflip.css'));
cpSync(join(sourceDir, 'pdfjs'), join(destinationDir, 'pdfjs'), { recursive: true });

console.log('Copied pdflip assets -> public/pdflip/');
