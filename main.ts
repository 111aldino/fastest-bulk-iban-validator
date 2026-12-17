import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

// Byte classification table:
//   -3 = LF (end of line), -2 = space (skipped), -1 = anything else (bad),
//   0..9 = digit value, 10..35 = letter value (both cases).
const T = new Int8Array(256).fill(-1);
for (let d = 0; d < 10; d++) T[48 + d] = d;
for (let c = 0; c < 26; c++) {
  T[65 + c] = 10 + c;
  T[97 + c] = 10 + c;
}
T[32] = -2;
T[10] = -3;

// Mod-97 transition table: M[rem * 36 + v] is the remainder after appending
// a character of value v (digit: rem*10+v, letter: rem*100+v). One small
// table lookup replaces a multiply-and-modulo per character.
const M = new Uint8Array(97 * 36);
for (let r = 0; r < 97; r++)
  for (let v = 0; v < 36; v++)
    M[r * 36 + v] = v < 10 ? (r * 10 + v) % 97 : (r * 100 + v) % 97;

const names = readdirSync("/input");
let name = names[0];
for (let k = 0; k < names.length; k++) {
  if (names[k].endsWith(".in")) { name = names[k]; break; }
}
const buf = readFileSync("/input/" + name);
const len = buf.length;

// Output is at most 11 bytes per line; start with len bytes and grow if
// many very short lines make the output larger than the input.
let out = Buffer.allocUnsafe(len + 16);
let o = 0;
let i = 0;

while (i < len) {
  let n = 0;      // cleaned length so far
  let bad = 0;    // pattern violation seen
  let c0 = 0;     // first country letter (ASCII) or 0
  let c1 = 0;     // second country letter (ASCII) or 0
  let fv = 0;     // expanded numeric value of the first 4 chars
  let rem = 0;    // mod-97 of chars from position 4 onward

  while (i < len) {
    const v = T[buf[i++]];
    if (v >= 0) {
      if (n >= 4) {
        // Once the pattern is broken or the length cap is passed, the
        // checksum no longer matters, so stop updating it.
        if (!bad && n < 34) rem = M[rem * 36 + v];
      } else if (n === 0) {
        if (v >= 10) c0 = v + 55; else bad = 1;
        fv = v;
      } else if (n === 1) {
        if (v >= 10) c1 = v + 55; else bad = 1;
        fv = fv * 100 + v;
      } else {
        if (v >= 10) bad = 1;
        fv = fv * 10 + v;
      }
      n++;
    } else if (v === -2) {
      // space: skip
    } else if (v === -3) {
      break;
    } else {
      bad = 1;
      n++;
    }
  }

  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2 + 16);
    out.copy(bigger, 0, 0, o);
    out = bigger;
  }

  // The first 4 chars expand to 6 decimal digits, and 10^6 mod 97 = 27,
  // so the rotated checksum is (rem * 27 + fv) mod 97.
  const valid =
    !bad && n >= 15 && n <= 34 && (rem * 27 + fv) % 97 === 1;

  if (c0 !== 0 && c1 !== 0) {
    out[o++] = c0;
    out[o++] = c1;
  } else {
    out[o++] = 88; // X
    out[o++] = 88; // X
  }
  out[o++] = 32; // space
  if (valid) {
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  } else {
    out[o++] = 73; // I
    out[o++] = 78; // N
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  }
  out[o++] = 10; // LF
}

const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
try {
  writeFileSync("/output/" + outName, out.subarray(0, o));
} catch {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + outName, out.subarray(0, o));
}
