const urls = [
  { locale: 'Gujarati (gu)', id: 'ka005', url: 'https://naamakaran.com/gu/name/ka005' },
  { locale: 'Bengali (bn)', id: 'ma004', url: 'https://naamakaran.com/bn/name/ma004' },
  { locale: 'Marathi (mr)', id: 'dh001', url: 'https://naamakaran.com/mr/name/dh001' },
  { locale: 'Hindi (hi)', id: 'me012', url: 'https://naamakaran.com/hi/name/me012' },
  { locale: 'Punjabi (pa)', id: 'vs002', url: 'https://naamakaran.com/pa/name/vs002' },
  { locale: 'Malayalam (ml)', id: 'ku005', url: 'https://naamakaran.com/ml/name/ku005' },
  { locale: 'Telugu (te)', id: 'ka005', url: 'https://naamakaran.com/te/name/ka005' },
  { locale: 'Kannada (kn)', id: 'ka005', url: 'https://naamakaran.com/kn/name/ka005' },
  { locale: 'Blog (en)', id: 'regional-naming', url: 'https://naamakaran.com/en/blog/south-indian-naming-traditions' },
  { locale: 'Blog (en)', id: 'unisex-sanskrit', url: 'https://naamakaran.com/en/blog/unisex-sanskrit-names' }
];

async function spotCheck() {
  console.log('=== GSC TOP-IMPRESSION URL SPOT-CHECK ===\n');
  for (const item of urls) {
    const res = await fetch(item.url);
    const html = await res.text();
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] || 'N/A';
    const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
    const desc = descMatch ? descMatch[1] : 'N/A';
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => {
      try { return JSON.parse(m[1])['@type']; } catch(e) { return 'Invalid'; }
    });

    console.log(`[${item.locale}] ${item.url}`);
    console.log(`  HTTP Status: ${res.status}`);
    console.log(`  Title Tag  : ${title}`);
    console.log(`  Meta Desc  : ${desc.slice(0, 110)}...`);
    console.log(`  JSON-LD    : ${schemas.join(', ')}`);
    console.log('');
  }
}

spotCheck();
