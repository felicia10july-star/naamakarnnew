import { blendParentNames, analyzeLetterBreakdown, calculateChaldean, formatParentName } from '../src/lib/nameBlenderEngine.ts';

console.log('Testing Name Blender Engine...\n');

const testCases = [
  { father: 'Rahul', mother: 'Priya' },
  { father: 'Virat', mother: 'Anushka' },
  { father: 'Ranbir', mother: 'Alia' },
  { father: 'Rohan', mother: 'Sneha' },
  { father: 'Aditya', mother: 'Sanjana' },
];

for (const { father, mother } of testCases) {
  console.log(`=== Blending: ${father} (Dad) + ${mother} (Mom) ===`);
  const results = blendParentNames(father, mother);
  console.log(`Total generated combinations: ${results.length}`);
  
  const top10 = results.slice(0, 8);
  top10.forEach((r, idx) => {
    const letters = r.letterBreakdown.map(l => `${l.letter}(${l.origin[0].toUpperCase()})`).join('');
    console.log(
      `  [${idx + 1}] ${r.name.padEnd(12)} | Native: ${(r.name_native || '').padEnd(10)} | Gender: ${r.gender.padEnd(6)} | Match: ${r.blendScore}% (${r.fatherPercent}% Dad / ${r.motherPercent}% Mom) | Chaldean: ${r.chaldeanDestiny} | Breakdown: ${letters} | Origin: ${r.origin}`
    );
    console.log(`      Meaning: ${r.meaning.substring(0, 90)}...`);
  });
  console.log('\n');
}

console.log('Test completed successfully!');
