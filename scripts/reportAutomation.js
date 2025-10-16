/*
Generate cutoff CSV & JSON from sample data.
Usage: node scripts/reportAutomation.js [outputFolder]
*/
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname,'..','public','sample.db.json');
if (!fs.existsSync(dataPath)){ console.error('sample.db.json missing'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(dataPath,'utf8'));
const out = process.argv[2] || './exports';
if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });
const csv = data.trackerLogs.map(l => ({ date: l.date, start: l.start, end: l.end, hours: l.durationHours, ot: l.otHours }));
fs.writeFileSync(path.join(out, 'cutoff.csv'), csv.map(r => `${r.date},${r.start},${r.end},${r.hours},${r.ot}`).join('\n'));
fs.writeFileSync(path.join(out, 'cutoff.json'), JSON.stringify({ generated: Date.now(), csv }, null, 2));
console.log('Reports generated in', out);