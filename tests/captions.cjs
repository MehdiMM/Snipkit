const assert = require('node:assert/strict');
global.window = {};
require('../panel/engine/core.js');
const {parseSrt,srt,prompt,id} = window.SK;
const cues = [
  {start:0,end:2300,speaker:1,text:'از کجا شروع کردی؟'},
  {start:2600,end:4050,speaker:2,text:'With a phone & a mic.'}
];
for(const styled of [true,false]){
  const raw=srt(cues,styled);
  assert.doesNotMatch(raw,/Speaker|گوینده/);
  assert.equal(raw.includes('<font'),styled);
  const loaded=parseSrt(raw);
  if(styled)assert.deepEqual(loaded,cues);
  assert.equal(id(loaded),id(cues));
}
const legacy=srt(cues,false).replace('از کجا','گوینده ۱: از کجا').replace('With','Speaker 2: With');
assert.deepEqual(parseSrt(legacy),cues);
assert.equal(parseSrt(srt([{...cues[0],text:'Speaker 2 is on the desk.'}]))[0].text,'Speaker 2 is on the desk.');
assert.doesNotMatch(prompt(cues,30),/Speaker [12]:/);
console.log('Dialogue, timing, colors, import and XML source IDs passed');
