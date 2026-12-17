import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = readdirSync(inDir);
const inFile = files.find((f) => f.endsWith('.in'));
if (!inFile) {
  throw new Error(`No .in file found in ${inDir}`);
}

const outFile = inFile.slice(0, -3) + '.out';
const text = readFileSync(`${inDir}/${inFile}`, 'utf8');

const redacted = text
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

writeFileSync(`${outDir}/${outFile}`, redacted, { encoding: 'utf8', mode: 0o644 });
