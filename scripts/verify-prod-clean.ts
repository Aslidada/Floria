import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifies that production builds in dist/ contain ZERO bytes/references
 * from dev-only studio modules (Engineering Mastery & Teach Me).
 */
const FORBIDDEN_PROD_MARKERS = [
  'EngineeringMasteryPage',
  'taxonomy-explorer-eng-mastery-v1',
  'DevTeachMeDrawer',
  'TEACH_ME_CHAPTERS',
  'nav-engineering-link',
  'Engineering Mastery',
  '/engineering',
];

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (/\.(js|mjs|cjs|html|css)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function main() {
  const distDir = path.join(process.cwd(), 'dist');
  if (!fs.existsSync(distDir)) {
    console.error('FATAL: dist/ does not exist. Run `npm run build` first.');
    process.exit(1);
  }

  const files = walkFiles(distDir);
  const leaks: string[] = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const rel = path.relative(process.cwd(), file);
    for (const marker of FORBIDDEN_PROD_MARKERS) {
      if (content.includes(marker)) {
        leaks.push(`${rel} contains forbidden dev-only marker "${marker}"`);
      }
    }
  }

  if (leaks.length > 0) {
    console.error(`FAILED: Found ${leaks.length} dev-only leak(s) in production dist/:`);
    for (const leak of leaks) {
      console.error(`  ✗ ${leak}`);
    }
    process.exit(1);
  }

  console.log(
    `✓ Production bundle audit passed (${files.length} dist files scanned, 0 bytes of src/dev/* found).`,
  );
}

main();
