import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHALDEAN_MAP = {
  a: 1, i: 1, j: 1, q: 1, y: 1,
  b: 2, k: 2, r: 2,
  c: 3, g: 3, l: 3, s: 3,
  d: 4, m: 4, t: 4,
  e: 5, h: 5, n: 5, x: 5,
  u: 6, v: 6, w: 6,
  o: 7, z: 7,
  f: 8, p: 8
};

function calcChaldean(name) {
  const clean = name.toLowerCase().replace(/[^a-z]/g, '');
  let sum = 0;
  for (const c of clean) sum += CHALDEAN_MAP[c] || 0;
  while (sum > 9) {
    sum = sum.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0);
  }
  return sum || 1;
}

// Rashi configs
const RASHIS = [
  'mesha', 'vrishabha', 'mithuna', 'karka',
  'simha', 'kanya', 'tula', 'vrishchika',
  'dhanu', 'makara', 'kumbha', 'meena'
];

console.log('Building database generators...');
