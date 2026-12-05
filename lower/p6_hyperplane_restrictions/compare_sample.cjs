'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [orbitFile,caseFile,expectedFile,recordArg,out]=process.argv.slice(2);
if(!orbitFile||!caseFile||!expectedFile||!recordArg||!out)throw Error('usage: node compare_sample.cjs orbits.json case.json expected.json record output.json');
const o=JSON.parse(fs.readFileSync(orbitFile)),r=JSON.parse(fs.readFileSync(caseFile)),e=JSON.parse(fs.readFileSync(expectedFile)),record=Number(recordArg);
function ok(x,msg){if(!x)throw Error(msg)}
ok(!Object.hasOwn(o,'TAMPERED_TEST_ONLY')&&!Object.hasOwn(r,'TAMPERED_TEST_ONLY'),'altered input');
const codeHash=crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'enumerate.cjs'))).digest('hex');
ok(o.codeSha256===codeHash&&r.codeSha256===codeHash,'enumerator digest mismatch');
ok(Number.isInteger(record)&&record===e.record&&Number.isInteger(e.n)&&Number.isInteger(e.u)&&Number.isInteger(e.rmax)&&Array.isArray(e.runs),'expected schema');
ok(o.n===e.n&&o.u==='orbits'&&o.rmax===0&&o.status==='ORBITS_DONE'&&o.orbitCount===e.orbits&&o.sumSizes===e.orbit_members&&Array.isArray(o.orbits)&&o.orbits.length===e.orbits,'orbit mismatch');
ok(o.orbits.some(x=>Number(x.rep)===e.u),'representative missing');
ok(r.n===e.n&&Number(r.u)===e.u&&r.rmax===e.rmax&&r.status===e.status&&Array.isArray(r.runs)&&r.runs.length===e.runs.length,'case mismatch');
for(let i=0;i<e.runs.length;i++){const x=r.runs[i],z=e.runs[i];ok(z&&x&&Number.isInteger(z.r)&&Number.isInteger(z.terminalTests)&&z.terminalTests>=0&&x.r===z.r&&x.result===z.result&&x.terminalTests===z.terminalTests,'level mismatch')}
const result={orbits:o.orbitCount,orbit_members:o.sumSizes,record,n:r.n,u:Number(r.u),rmax:r.rmax,status:r.status,runs:r.runs.map(x=>({r:x.r,result:x.result,terminalTests:x.terminalTests}))};fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
