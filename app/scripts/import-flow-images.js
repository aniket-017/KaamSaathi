// Copies the images Google Flow generated for KaamSaathi into the app.
// Run from the app folder:  node scripts/import-flow-images.js
const fs = require('fs');
const path = require('path');
const os = require('os');

const src = process.argv[2] || path.join(os.homedir(), 'flow-mcp-out', 'D_1_Aug_2026_KaamSaathi_flow-images');
const map = {
  'clip-01.png': 'assets/images/onboard-owner.png',
  'clip-02.png': 'assets/images/onboard-worker.png',
  'clip-03.png': 'assets/images/onboard-client.png',
  'clip-04.png': 'assets/images/empty.png',
  'clip-05.png': 'assets/proof/cutting.png',
  'clip-06.png': 'assets/proof/welding.png',
  'clip-07.png': 'assets/proof/machining.png',
  'clip-08.png': 'assets/proof/painting.png',
  'clip-09.png': 'assets/proof/qc.png',
  'clip-10.png': 'assets/proof/dispatch.png',
  'clip-11.png': 'assets/proof/material.png',
  'clip-12.png': 'assets/proof/breakdown.png',
};
let n = 0;
for (const [from, to] of Object.entries(map)) {
  const a = path.join(src, from);
  if (!fs.existsSync(a)) { console.log('missing', a); continue; }
  fs.copyFileSync(a, path.join(__dirname, '..', to));
  console.log('✓', from, '→', to);
  n++;
}
console.log(`\nCopied ${n} of 12 images. Restart "npx expo start" to see them.`);
