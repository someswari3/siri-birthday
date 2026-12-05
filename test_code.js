const fs = require('fs');
const j = fs.readFileSync('script.js', 'utf8');
let w = 0;
function t(d, s) { if (s) { w++; } else { console.log('FAIL: ' + d); } }
t('buildGarden removed', !j.includes('buildGarden'));
t('buildScene1City', j.includes('buildScene1City'));
t('buildRiversideCity', j.includes('buildRiversideCity'));
t('buildLanterns', j.includes('buildLanterns'));
t('buildBouquetPetals', j.includes('buildBouquetPetals'));
t('goToScene calls', (j.match(/goToScene\(/g)||[]).length > 0);
t('data-go=5 present', (j.match(/data-go="5"/g)||[]).length > 0);
t('scene3Timer used', j.match(/scene3Timer/g)?.length > 0 || j.includes('scene3Timer'));
t('data-next=5 present', (j.match(/data-next="5"/g)||[]).length > 0);
t('data-next=4 present', (j.match(/data-next="4"/g)||[]).length > 0);
console.log('Passed: ' + w + '/10');
if (w === 10) process.exit(0);
else process.exit(1);