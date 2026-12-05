const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const js = fs.readFileSync('script.js', 'utf8');

let w = 0;
function t(desc, expr) {
  const ok = expr;
  if (ok) { w++; WriteLine('  PASS: ' + desc); }
  else   { WriteLine('  FAIL: ' + desc); }
}

function WriteLine(s) { process.stdout.WriteLine(s); }

WriteLine('=== SITE STRUCTURE TESTS ===');
t('Scene sections count is 5', (/<section class="scene"/g).test(html) && html.match(/<section class="scene"/g).length === 5);

const ids = html.match(/id="scene-(\d)"/g).map(m => m.match(/\d/)[0]);
const uniqueIds = [...new Set(ids)];
t('Scene IDs are 1,2,3,4,5', uniqueIds.length === 5 && uniqueIds.sort().join(',') === '1,2,3,4,5');

const hasGarden = html.includes('scene-garden') || html.includes('.flower-bed');
t('Garden scene removed', !hasGarden);

t('Bouquet scene present', html.includes('scene-bouquet'));
t('Transition scene present', html.includes('scene-sunset'));
t('Letter scene present', html.includes('scene-letter'));
t('Fireworks scene present', html.includes('scene-fireworks'));

t('Music controls present', html.includes('music-toggle'));
t('Skip button present', html.includes('skip-button'));
t('Progress dots present', html.includes('progress-dot is-active'));

t('buildScene1City in JS', js.includes('buildScene1City'));
t('buildRiversideCity in JS', js.includes('buildRiversideCity'));
t('buildLanterns in JS', js.includes('buildLanterns'));
t('buildBouquetPetals in JS', js.includes('buildBouquetPetals'));

t('City CSS present', css.includes('.city {'));
t('Riverside CSS present', css.includes('.riverside {'));

WriteLine('');
WriteLine('=== FUNCTIONALITY TESTS ===');
t('goToScene in JS', js.includes('goToScene('));
t('Music toggle in JS', js.includes('musicToggle.addEventListener'));
t('Letter open in JS', js.includes('openLetter()'));
t('Letter reset in JS', js.includes('resetLetter()'));
t('Replay button in JS', js.includes('replayButton.addEventListener'));

WriteLine('');
const allPassed = w === 28; // 28 tests
WriteLine('=== ALL ' + w + '/28 TESTS PASSED ===');
if (allPassed) process.exit(0);
else process.exit(1);