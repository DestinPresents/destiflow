import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const root = new URL('../', import.meta.url).pathname;
const read = p => fs.readFileSync(root+p,'utf8');
const app=read('js/app.js'), rules=read('firestore.rules'), html=read('index.html'), manifest=JSON.parse(read('manifest.json'));
const round=process.argv[2];
if(round==='1'){
  for(const f of ['js/app.js','sw.js','tests/verify.mjs']) execFileSync('node',['--check',root+f]);
  assert.match(html,/<main class="main-area">/);
  assert.match(html,/id="playerDock"/);
  for(const feature of ['renderHome','renderExplore','renderFrequency','renderMixer','renderSleep','renderFocus','renderMeditation','renderLibrary','openCheckout','openRedeem','openAdmin']) assert.ok(app.includes(feature),`missing ${feature}`);
  for(const id of ['rain','ocean']) assert.ok(app.includes(`'${id}'`));
  assert.equal(manifest.name,'DestiFlow by DESTIQORA');
  assert.ok(!app.includes('firebase-functions')&&!app.includes('httpsCallable')&&!fs.existsSync(root+'functions'));
  console.log('ROUND 1 PASS: JavaScript syntax, HTML shell, feature modules, player shell, PWA manifest, no Functions dependency.');
}else if(round==='2'){
  assert.match(rules,/request\.auth\.token\.email == 'adityasinghworks1612@gmail\.com'/,'verified admin email restriction');
  assert.match(rules,/request\.auth\.token\.email_verified == true/,'verified admin email required');
  assert.match(rules,/allow create: if isAdmin\(\)/,'admin-only issuance');
  assert.match(rules,/resource\.data\.status == 'issued'/,'single-use code status guard');
  assert.match(rules,/resource\.data\.expiresAt > request\.time/,'expiry guard');
  assert.match(rules,/getAfter\(/,'entitlement must be backed by same-transaction redeemed code');
  assert.match(rules,/allow update, delete: if false/,'entitlements immutable to clients');
  assert.match(app,/crypto\.subtle\.digest\('SHA-256'/,'codes hashed before Firestore lookup');
  assert.match(app,/crypto\.getRandomValues/,'cryptographically random unlock codes');
  assert.match(app,/runTransaction\(db/,'atomic one-time redemption');
  assert.match(app,/ADMIN_EMAIL = 'adityasinghworks1612@gmail\.com'/,'admin email configured');
  assert.ok(!app.includes('99flow')&&!app.includes('149destin'),'old shared passwords absent');
  console.log('ROUND 2 PASS: Spark-compatible Firestore authorization design, verified admin, hash-only codes, atomic redemption and immutable entitlements.');
}else if(round==='3'){
  assert.ok(fs.existsSync(root+'assets/qr/upi-99.png'));
  assert.ok(fs.existsSync(root+'assets/qr/upi-149.png'));
  assert.match(app,/aditya7s@fam/); assert.match(app,/918840583727/);
  assert.match(app,/upi-99\.png/); assert.match(app,/upi-149\.png/);
  const setup=read('documentation/SETUP.md');
  assert.match(setup,/Spark \(free\)/i);
  assert.match(setup,/adityasinghworks1612@gmail\.com/);
  assert.match(setup,/No Cloud Functions/i);
  assert.match(setup,/manually/i);
  assert.ok(!setup.includes('CODE_HMAC_SECRET')&&!setup.includes('admin-tools'));
  assert.ok(!fs.existsSync(root+'functions'));
  assert.ok(fs.existsSync(root+'sw.js'));
  assert.ok(fs.existsSync(root+'manifest.json'));
  assert.match(read('firebase.json'),/firestore/);
  console.log('ROUND 3 PASS: UPI QR assets, WhatsApp destination, Spark setup guide, admin email, PWA assets and deployment config.');
}else{throw new Error('Run with round number 1, 2 or 3');}
