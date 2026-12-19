const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const src=path.join(__dirname,'..','src');
const code=['catalog.js','scenes.js'].map(x=>fs.readFileSync(path.join(src,x),'utf8')).join('\n');
const result=vm.runInNewContext(code+`
const inspect=(z)=>{
  if(typeof z==='number'&&!Number.isFinite(z))throw Error('Niet-eindige waarde');
  if(typeof z==='function')return Array.from({length:65},(_,i)=>inspect(z(i/64)));
  if(Array.isArray(z))return z.map(inspect);
  if(z!==null&&typeof z==='object')return Object.fromEntries(Object.entries(z).map(([k,v])=>[k,inspect(v)]));
  return z;
};
({ specs:catalog.map(s=>{
 const base=s.controls.map(c=>c.value);
 const fingerprint=JSON.stringify(inspect(frame(s,base,.8,'Vocal',false)));
 for(const p of ['Vocal','Drums','Mix'])for(const b of [false,true])for(const field of ['min','max','value'])
  inspect(frame(s,s.controls.map(c=>c[field]),1.2,p,b));
 const varied=s.controls.some((c,i)=>{
   const other=[...base];other[i]=c.value===c.max?c.min:c.max;
   return JSON.stringify(inspect(frame(s,other,.8,'Vocal',false)))!==fingerprint;});
 return {id:s.id,name:s.name,group:s.group,controls:s.controls.length,fingerprint,varied};
})})`);
assert.equal(result.specs.length,62);
assert.equal(new Set(result.specs.map(z=>z.id)).size,62);
assert.equal(new Set(result.specs.map(z=>z.fingerprint)).size,62);
assert.deepEqual(Array.from({length:7},(_,i)=>result.specs.filter(s=>s.group===i).length),[10,10,15,8,8,10,1]);
assert.ok(result.specs.every(s=>s.controls===3 && s.varied));
console.log('62 unieke scenes, elk 3 regelaars; elke scene verandert ten minste bij één regelaar. Alle uitersten eindig. 1116 testframes.');
