// Rebuild after changing the station and facility directory in app.js.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const end = source.indexOf('const INDOOR_MODEL_DATA');
if (end < 0) throw new Error('Station directory boundary not found');
const expression = 'STATIONS.map(station => ({ id: station.id, lines: station.lines, facilities: [' +
  '...station.lines.flatMap(line => station.lineData[line].facilities.map(row => ({ id: row[0], lines: [line] }))), ' +
  '...(station.observations || []).map(row => ({ id: row.id, lines: ["现场观察/待核实"] })) ] }))';
const catalog = vm.runInNewContext(source.slice(0, end) + expression, {}, { timeout: 1000 });
fs.writeFileSync(path.join(root, 'report-catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
console.log('Report catalog updated.');
