import fs from 'fs';
import path from 'path';

const locales = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu'];
const localesDir = path.resolve('src/tools/combine-parents-names/locales');

console.log('--- Testing Multilingual Dictionaries ---');
for (const loc of locales) {
  const filePath = path.join(localesDir, `${loc}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing dictionary file for locale: ${loc}`);
  }
  const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  console.log(`✓ ${loc.toUpperCase()}: Title = "${content.title}", Total Keys = ${Object.keys(content).length}`);
}

console.log('\nAll 7 localized dictionaries verified successfully!');
