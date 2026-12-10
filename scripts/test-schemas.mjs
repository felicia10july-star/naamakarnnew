import https from 'https';

async function testUrl(url) {
  console.log('\n=============================================');
  console.log('Testing URL:', url);
  console.log('=============================================');
  const res = await fetch(url);
  const html = await res.text();
  
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  console.log(`Found ${matches.length} JSON-LD blocks:`);
  
  for (let i = 0; i < matches.length; i++) {
    const raw = matches[i][1];
    try {
      const parsed = JSON.parse(raw);
      console.log(`\nBlock #${i + 1} - @type:`, parsed['@type']);
      if (parsed['@type'] === 'FAQPage') {
        console.log('  FAQ Item Count:', parsed.mainEntity?.length);
        parsed.mainEntity?.forEach((item, idx) => {
          console.log(`    ${idx + 1}. Q: "${item.name}"`);
          console.log(`       A: "${item.acceptedAnswer?.text?.slice(0, 80)}..."`);
        });
      } else if (parsed['@type'] === 'BreadcrumbList') {
        console.log('  Breadcrumb elements:', parsed.itemListElement?.map(e => `${e.position}: ${e.name} (${e.item})`).join(' > '));
      } else {
        console.log('  Summary:', JSON.stringify(parsed).slice(0, 150) + '...');
      }
    } catch (err) {
      console.error(`Block #${i + 1} JSON Parse Error:`, err.message);
    }
  }
}

async function run() {
  await testUrl('https://naamakaran.com/en/name/ka005');
  await testUrl('https://naamakaran.com/gu/name/ka005');
  await testUrl('https://naamakaran.com/en/blog/unisex-sanskrit-names');
}

run();
