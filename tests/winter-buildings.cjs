const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');let finish;
const stores=new Map(),old={treats:20,goldenTreats:2,fed:{spark:120,ember:90,water:77},winterFed:{spark:8,ember:12,water:15},bonusDays:{'2026-12-01':true},lastRewardId:'before'};stores.set('a',JSON.stringify(old));
function setup(profile='a'){const els=new Map(),get=s=>{if(!els.has(s))els.set(s,{dataset:{},style:{},querySelector:t=>get(s+' '+t),setAttribute(){},classList:{toggle(){},add(){},remove(){}},addEventListener(){}});return els.get(s)};const c={document:{querySelector:get},childStorage:{getItem:()=>stores.get(profile)||null,setItem:(k,v)=>stores.set(profile,v)},window:{addEventListener(){}},setTimeout:fn=>(finish=fn,1),clearTimeout(){}};vm.createContext(c);for(const f of ['growth.js','winter-buildings.js','park.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);return s=>vm.runInContext(s,c)}
let run=setup();assert.equal(run('parkState.winterFed.spark'),8);assert.equal(run('parkState.winterFed.ember'),12);assert.equal(run('parkState.winterFed.water'),15);assert.equal(run('parkState.buildingTokens'),0);
run('feedResident("spark")');finish();assert.equal(run('parkState.buildings.spark'),0); // old treats do not create construction rewards
assert.equal(run('awardTreat("practice",{practice:true})'),false);assert.equal(run('parkState.buildingTokens'),0);
for(let n=1;n<=6;n++){assert.equal(run(`awardTreat('real-${n}')`),true);assert.equal(run(`awardTreat('real-${n}')`),false);run('feedResident("spark");feedResident("water")');finish();assert.equal(run('parkState.buildings.spark'),n);assert.equal(run('parkState.buildings.water'),0);assert.equal(run('parkState.buildingTokens'),0);}
run=setup();assert.equal(run('parkState.buildings.spark'),6);assert.equal(run('parkState.winterFed.ember'),12);assert.equal(run('parkState.winterFed.water'),15);run('awardTreat("next");feedResident("spark")');finish();assert.equal(run('parkState.buildingTokens'),1);run('feedResident("water")');finish();assert.equal(run('parkState.buildings.water'),1);assert.equal(run('parkState.buildingTokens'),0);
run=setup('b');assert.equal(run('parkState.buildings.spark'),0);assert.equal(run('parkState.winterFed.spark'),0);for(const id of ['spark','ember','water']){let previous='';for(let n=0;n<=6;n++){const svg=run(`buildingArt('${id}',${n})`);assert(n===0||svg.length>previous.length);previous=svg;}}
console.log('PASS: three dressed animals retained; old treats/practice give no construction; unique completion adds one token; chosen animal only; six stages, cap, reload, profile isolation');

run=setup('evening');
assert.equal(run('awardTreat("morning",{slot:"morning"})'),true);
assert.equal(run('totalTreats()'),1);
assert.equal(run('parkState.buildingTokens'),1);
assert.equal(run('awardTreat("evening",{slot:"evening"})'),true);
assert.equal(run('awardTreat("evening",{slot:"evening"})'),false);
assert.equal(run('totalTreats()'),3);
assert.equal(run('parkState.buildingTokens'),3);
run=setup('evening');
run('feedResident("spark")');finish();
assert.equal(run('parkState.buildings.spark'),2);
assert.equal(run('parkState.buildingTokens'),1);
assert.equal(run('parkState.buildingPairs'),0);
run('feedResident("spark")');finish();
assert.equal(run('parkState.buildings.spark'),3);
assert.equal(run('parkState.buildingTokens'),0);

run=setup('golden');
run('function dayProgress(){return {morning:true,evening:true}}');
run('awardTreat("evening",{date:"2026-12-13",slot:"evening"})');
assert.equal(run('totalTreats()'),2);
assert.equal(run('parkState.goldenTreats'),1);
assert.equal(run('parkState.bonusDays["2026-12-13"]'),true);
run('parkState.buildings.spark=5;savePark(parkState);feedResident("spark")');finish();
assert.equal(run('parkState.buildings.spark'),6);
assert.equal(run('parkState.buildingTokens'),1);
run('feedResident("water")');finish();
assert.equal(run('parkState.buildings.water'),1);
assert.equal(run('parkState.buildingTokens'),0);
console.log('PASS: morning +1, evening +2 together, golden included, duplicate tap and reload, keep leftover at building cap');
