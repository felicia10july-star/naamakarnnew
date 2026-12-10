import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const localesDir = path.join(__dirname, '..', 'src', 'tools', 'birth-chart-name-letters', 'locales');
const languages = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa'];

console.log('Testing Janma Nakshatra Locales...');
for (const lang of languages) {
  const filePath = path.join(localesDir, `${lang}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(`MISSING: ${filePath}`);
    process.exit(1);
  }
  const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  console.log(`✓ ${lang}.json valid with ${Object.keys(content).length} keys`);
}

// Test city database
const cityDbPath = path.join(__dirname, '..', 'src', 'tools', 'birth-chart-name-letters', 'cityDatabase.json');
const cityDb = JSON.parse(fs.readFileSync(cityDbPath, 'utf-8'));
console.log(`✓ cityDatabase.json valid with ${cityDb.length} cities`);
console.log('ALL NAKSHATRA ASSETS PASSED TEST!');
