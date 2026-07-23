// Build the Embeddable-UI widget and copy its dist into wpm-platform/public/embeddable-kyc.
// Runs the sibling Embeddable-UI repo's `npm run build`, then mirrors its dist/ folder
// into this app's public/embeddable-kyc/ so it's served at /embeddable-kyc/ at runtime.

import { execSync } from 'node:child_process';
import { mkdirSync, rmSync, cpSync, existsSync, renameSync, readFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..', '..'); // up to "Delio KYC Demo"
const embedRoot = resolve(repoRoot, 'Embeddable-UI');
const embedDist = resolve(embedRoot, 'dist');
const targetDir = resolve(__dirname, '..', 'public', 'embeddable-kyc');

if (!existsSync(embedRoot)) {
  console.error(`Embeddable-UI not found at ${embedRoot}`);
  process.exit(1);
}

// Guard: VITE_JOURNEY_TOKEN must be available at build time because Vite bakes
// it into the bundle via import.meta.env. If missing, the bundle ships with
// `undefined` and journey-application calls go to /journeys/undefined/applications.
function hasJourneyTokenInEnvFile() {
  const envFile = resolve(embedRoot, '.env.local');
  if (!existsSync(envFile)) return false;
  try {
    const contents = readFileSync(envFile, 'utf8');
    // Match a non-empty value on a VITE_JOURNEY_TOKEN line. Don't log the value.
    return /^\s*VITE_JOURNEY_TOKEN\s*=\s*\S+/m.test(contents);
  } catch {
    return false;
  }
}

const hasInheritedToken = !!process.env.VITE_JOURNEY_TOKEN;
const hasFileToken = hasJourneyTokenInEnvFile();
if (!hasInheritedToken && !hasFileToken) {
  console.error(
    '[build:embed] VITE_JOURNEY_TOKEN is not available.\n' +
    '  Set it in Embeddable-UI/.env.local (recommended for local builds), or\n' +
    '  export VITE_JOURNEY_TOKEN in the build environment (e.g. Vercel project env).\n' +
    '  Without it, the embedded KYC widget ships with an undefined journey token and IDV calls fail.'
  );
  process.exit(1);
}

console.log(`Building Embeddable-UI in ${embedRoot}...`);
execSync('npm install --no-audit --no-fund', { cwd: embedRoot, stdio: 'inherit' });
execSync('npm run build', { cwd: embedRoot, stdio: 'inherit' });

if (!existsSync(embedDist)) {
  console.error(`Build did not produce ${embedDist}`);
  process.exit(1);
}

console.log(`Copying ${embedDist} -> ${targetDir}`);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(embedDist, targetDir, { recursive: true });

// Rename index.html -> embed.html so Vite's dev server serves it as a static
// file instead of falling back to the wpm SPA's root index.html. The path
// /embeddable-kyc/embed.html has an explicit extension, so sirv matches it
// before the SPA fallback fires. Asset URLs inside the HTML are unaffected.
const copiedIndex = join(targetDir, 'index.html');
const copiedEmbed = join(targetDir, 'embed.html');
if (existsSync(copiedIndex)) {
  renameSync(copiedIndex, copiedEmbed);
}

console.log('Embeddable-UI dist copied to public/embeddable-kyc/ (entry: embed.html)');
