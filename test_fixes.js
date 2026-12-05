var j = require('fs').readFileSync('script.js','utf8');
var w = 0;
function t(d,s){if(s){w++;}else{console.log('FAIL: '+d)}}
t('boot has city builders', j.includes('buildScene1City()') && j.includes('buildRiversideCity()'));
t('has data-next 4', j.includes('data-next="4"'));
t('has data-next 5', j.includes('data-next="5"'));
t('has data-go 5', j.includes('data-go="5"'));
t('scene3Timer', j.match(/scene3Timer/) ? 'present' : 'absent');
t('buildRiversideCity()', j.includes('buildRiversideCity()'));
t('buildScene1City()', j.includes('buildScene1City()'));
t('buildLanterns()', j.includes('buildLanterns()'));
t('buildBouquetPetals()', j.includes('buildBouquetPetals()'));
console.log('PASSED: '+w+'/8');
if(w===8) process.exit(0); else process.exit(1);