async function runTests() {
  console.log('=== RUNNING PRODUCTION LIVE VERIFICATION ===\n');

  // Test 1: Legacy .html redirect
  const r1 = await fetch('https://naamakaran.com/blog-regional-naming-conventions.html', { redirect: 'manual' });
  console.log('1. Legacy .html URL (/blog-regional-naming-conventions.html):');
  console.log('   Status:', r1.status, '(Expected: 301)');
  console.log('   Location header:', r1.headers.get('location'), '(Expected: /en/blog/south-indian-naming-traditions)\n');

  // Test 2: Destination blog article
  const r2 = await fetch('https://naamakaran.com/en/blog/south-indian-naming-traditions');
  const html2 = await r2.text();
  const title2 = html2.match(/<title>(.*?)<\/title>/)?.[1];
  console.log('2. Target Blog Article (/en/blog/south-indian-naming-traditions):');
  console.log('   Status:', r2.status, '(Expected: 200)');
  console.log('   Title:', title2);
  console.log('   Contains full article text:', html2.includes('South Indian Naming Traditions'));
  console.log('   Has FAQPage Schema:', html2.includes('"@type":"FAQPage"') || html2.includes('FAQPage'));
  console.log('   HTML size:', html2.length, 'bytes\n');

  // Test 3: Legacy generic blog html redirect
  const r3 = await fetch('https://naamakaran.com/blog-naming-trends-2026.html', { redirect: 'manual' });
  console.log('3. Another legacy .html URL (/blog-naming-trends-2026.html):');
  console.log('   Status:', r3.status, '(Expected: 301)');
  console.log('   Location:', r3.headers.get('location'), '\n');

  // Test 4: Name detail page schema check
  const r4 = await fetch('https://naamakaran.com/en/name/ka005');
  const html4 = await r4.text();
  const schemas4 = [...html4.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const schemaTypes4 = schemas4.map(m => {
    try { return JSON.parse(m[1])['@type']; } catch(e) { return 'Invalid'; }
  });
  console.log('4. Name Detail Page (/en/name/ka005):');
  console.log('   Status:', r4.status);
  console.log('   Title:', html4.match(/<title>(.*?)<\/title>/)?.[1]);
  console.log('   JSON-LD Schemas:', schemaTypes4.join(', '));
  console.log('   HTML size:', html4.length, 'bytes\n');

  // Test 5: Hindi Name page schema check
  const r5 = await fetch('https://naamakaran.com/hi/name/ka005');
  const html5 = await r5.text();
  const schemas5 = [...html5.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const schemaTypes5 = schemas5.map(m => {
    try { return JSON.parse(m[1])['@type']; } catch(e) { return 'Invalid'; }
  });
  console.log('5. Hindi Name Detail Page (/hi/name/ka005):');
  console.log('   Status:', r5.status);
  console.log('   Title:', html5.match(/<title>(.*?)<\/title>/)?.[1]);
  console.log('   JSON-LD Schemas:', schemaTypes5.join(', '));
  console.log('   HTML size:', html5.length, 'bytes\n');

  // Test 6: High-CTR Unisex blog post schema check
  const r6 = await fetch('https://naamakaran.com/en/blog/unisex-sanskrit-names');
  const html6 = await r6.text();
  const schemas6 = [...html6.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const schemaTypes6 = schemas6.map(m => {
    try { return JSON.parse(m[1])['@type']; } catch(e) { return 'Invalid'; }
  });
  console.log('6. Blog Post (/en/blog/unisex-sanskrit-names):');
  console.log('   Status:', r6.status);
  console.log('   Title:', html6.match(/<title>(.*?)<\/title>/)?.[1]);
  console.log('   JSON-LD Schemas:', schemaTypes6.join(', '));
  console.log('   HTML size:', html6.length, 'bytes\n');

  console.log('=== ALL TESTS COMPLETED ===');
}

runTests();
