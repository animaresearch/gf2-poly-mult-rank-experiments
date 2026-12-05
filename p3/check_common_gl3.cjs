'use strict';
// Independent finite check of common input-basis symmetrisation over F2.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const data = JSON.parse(fs.readFileSync(path.join(__dirname,'data.json'),'utf8'));
assert.equal(data.solutions.length,9);
function apply(columns,x){return ((x&1)?columns[0]:0)^((x&2)?columns[1]:0)^((x&4)?columns[2]:0);}
// All 512 binary 3x3 matrices: a matrix is invertible iff all 8 images differ.
const gl=[];
for(let c0=0;c0<8;c0++)for(let c1=0;c1<8;c1++)for(let c2=0;c2<8;c2++){
 const cols=[c0,c1,c2]; if(new Set(Array.from({length:8},(_,x)=>apply(cols,x))).size===8)gl.push(cols);
}
assert.equal(gl.length,168);
function inverse(cols){let inv=[0,0,0];for(let x=0;x<8;x++){let y=apply(cols,x);if(y===1)inv[0]=x;if(y===2)inv[1]=x;if(y===4)inv[2]=x;}return inv;}
function mismatches(terms,cols,swapped=false){return terms.reduce((n,t)=>n+Number(apply(cols,swapped?t.v:t.u)!==(swapped?t.u:t.v)),0);}
function checkTensor(terms){let failures=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<5;k++){let z=0;for(const {u,v,w} of terms)z^=((u>>i)&1)&((v>>j)&1)&((w>>k)&1);if(z!==Number(i+j===k))failures++;}return failures;}
const results=data.solutions.map((solution,i)=>{
 const ts=solution.terms;
 assert.equal(ts.length,6);for(const t of ts){assert.ok(Number.isInteger(t.u)&&t.u>0&&t.u<8&&Number.isInteger(t.v)&&t.v>0&&t.v<8&&Number.isInteger(t.w)&&t.w>0&&t.w<32);}
 assert.equal(checkTensor(ts),0);
 const forward=gl.map(m=>mismatches(ts,m)), swapped=gl.map(m=>mismatches(ts,m,true));
 const matches=gl.filter((_,k)=>forward[k]===0), inverseMatches=gl.filter((_,k)=>swapped[k]===0);
 const encode=m=>m.join(',');
 assert.deepEqual(matches.map(m=>encode(inverse(m))).sort(),inverseMatches.map(encode).sort());
 const direct=ts.every(t=>t.u===t.v);
 if(direct){assert.ok(matches.some(m=>encode(m)==='1,2,4'));}
 return {id:i+1,terms:ts.map(t=>[t.u,t.v,t.w]),termwiseSymmetric:direct,gl3MatricesTested:gl.length,forwardMatchCount:matches.length,swappedMatchCount:inverseMatches.length,forwardMatchingColumns:matches,swappedMatchingColumns:inverseMatches,forwardMismatchesByMatrix:forward,swappedMismatchesByMatrix:swapped};
});
assert.equal(results.filter(r=>r.termwiseSymmetric).length,7);
assert.deepEqual(results.map(r=>r.forwardMatchCount),[1,1,1,1,1,1,0,0,1]);
assert.deepEqual(results.map(r=>r.swappedMatchCount),[1,1,1,1,1,1,0,0,1]);
// A nontrivial positive control: v=G u for a symmetric decomposition, G != I.
const G=gl.find(m=>m.join(',')==='2,4,1'); assert.ok(G);
const control=data.solutions[0].terms.map(t=>({...t,v:apply(G,t.u)}));
assert.equal(gl.filter(m=>mismatches(control,m)===0).length,1);
assert.deepEqual(gl.find(m=>mismatches(control,m)===0),G);
// Tampering a constraint must destroy the control witness and all possible maps.
const tampered=control.map(t=>({...t}));tampered[2].v^=1;
assert.notEqual(mismatches(tampered,G),0);
assert.equal(gl.filter(m=>mismatches(tampered,m)===0).length,0);
const out={description:'Columns are images of basis masks 1,2,4, ordered lexicographically. Mismatch arrays correspond to gl3Columns and count failed term equalities.',gl3Columns:gl,control:{nonIdentityColumns:G,positiveMatches:1,tamperedMatches:0},tensorCoefficientChecks:405,results};
const text=JSON.stringify(out,null,2)+'\n';if(process.argv[2])fs.writeFileSync(process.argv[2],text,{flag:'wx'});else process.stdout.write(text);
