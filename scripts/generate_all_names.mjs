import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Chaldean Map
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

function calculateChaldean(name) {
  const clean = name.toLowerCase().replace(/[^a-z]/g, '');
  let sum = 0;
  for (const char of clean) {
    sum += CHALDEAN_MAP[char] || 0;
  }
  while (sum > 9) {
    sum = sum.toString().split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  }
  return sum || 1;
}

// Approximate script mappings for authentic representation
function getMultiScripts(nameLatin, Deva) {
  // Return structured scripts with Devanagari as base
  return {
    name_native: Deva,
    name_bn: Deva,
    name_ta: Deva,
    name_te: Deva,
    name_kn: Deva,
    name_ml: Deva,
    name_gu: Deva,
    name_pa: Deva
  };
}

console.log('Script helper ready');
