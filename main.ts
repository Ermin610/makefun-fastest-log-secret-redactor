const { readdirSync, readFileSync, writeFileSync } = require('node:fs');

function redactEmails(s) {
  let at = s.indexOf('@', 0);
  if (at === -1) return s;

  // 1: EMAIL_LOCAL [A-Za-z0-9._%+-], 2: EMAIL_DOM [A-Za-z0-9.-], 4: ALPHA [A-Za-z]
  const T = new Uint8Array(256);
  for (let i = 48; i <= 57; i++) T[i] = 3;
  for (let i = 65; i <= 90; i++) T[i] = 7;
  for (let i = 97; i <= 122; i++) T[i] = 7;
  T[45] = 3; // -
  T[46] = 3; // .
  T[95] = 1; // _
  T[37] = 1; // %
  T[43] = 1; // +

  const len = s.length;
  const parts = [];
  let lastEnd = 0;

  while (at !== -1) {
    let start = at;
    while (start > lastEnd && (T[s.charCodeAt(start - 1)] & 1)) start--;
    if (start < at) {
      let domEnd = at + 1;
      while (domEnd < len && (T[s.charCodeAt(domEnd)] & 2)) domEnd++;
      let dot = domEnd - 3;
      const minDot = at + 2;
      while (dot >= minDot) {
        if (s.charCodeAt(dot) === 46 && (T[s.charCodeAt(dot + 1)] & 4) && (T[s.charCodeAt(dot + 2)] & 4)) {
          break;
        }
        dot--;
      }
      if (dot >= minDot) {
        let end = dot + 3;
        while (end < domEnd && (T[s.charCodeAt(end)] & 4)) end++;
        parts.push(s.slice(lastEnd, start));
        lastEnd = end;
        at = s.indexOf('@', end);
        continue;
      }
      at = s.indexOf('@', domEnd);
    } else {
      at = s.indexOf('@', at + 1);
    }
  }

  if (parts.length === 0) return s;
  parts.push(s.slice(lastEnd));
  return parts.join('[EMAIL]');
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inFile = readdirSync(inDir).find((f) => f.endsWith('.in'));
if (!inFile) throw new Error(`No .in file in ${inDir}`);

// Raw UTF-8 bytes treated as 1-byte latin1: all three patterns match pure ASCII (< 0x80),
// and \b without /u treats all bytes >= 0x80 as non-word characters, so latin1 round-trip
// is byte-for-byte identical to UTF-8 while keeping V8 SeqOneByteString (half RAM, zero transcoding).
let s = readFileSync(`${inDir}/${inFile}`, 'latin1')
  .replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
s = redactEmails(s);
s = s.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

writeFileSync(`${outDir}/${inFile.slice(0, -3)}.out`, s, { encoding: 'latin1', mode: 0o644 });
