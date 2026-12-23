const fs=require('node:fs'),path=require('node:path');
const names=['content','frameworks','sectors','core','model','demo','work','collection','overview','crosswalk','assurance','simulator','rehearse','registers','exchange','cases'];
exports.names=names;
exports.scripts=()=>names.map(n=>fs.readFileSync(path.resolve(__dirname,'../src',n+'.js'),'utf8')).join('\n');
