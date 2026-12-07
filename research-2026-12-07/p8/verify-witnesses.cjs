'use strict';
const fs = require('node:fs');
const path = require('node:path');
const originals = JSON.parse(fs.readFileSync(path.join(__dirname, 'pool53/witnesses.json')));
const fourth = JSON.parse(fs.readFileSync(path.join(__dirname, 'pool53/p8-53-dual-26.json'))).witness;
const cases = {...originals, dual26: fourth};
function parity(x) { x ^= x >>> 4; x ^= x >>> 2; x ^= x >>> 1; return x & 1; }
function expected(a,b) { let z=0; for(let i=0;i<8;i++) for(let j=0;j<8;j++) if((a>>i&1)&&(b>>j&1)) z ^= 1<<(i+j); return z; }
function actual(ts,a,b) { let z=0; for(const [u,v,w] of ts) if(parity(u&a)&parity(v&b)) z ^= w; return z; }
for(const [name,ts] of Object.entries(cases)) {
 if(ts.length!==26 || ts.some(t=>t.length!==3 || t[0]<1||t[0]>255||t[1]<1||t[1]>255||t[2]<1||t[2]>=32768)) throw Error(name+' invalid witness');
 let tensorMismatch=0; for(let i=0;i<8;i++) for(let j=0;j<8;j++) {let d=actual(ts,1<<i,1<<j)^expected(1<<i,1<<j); for(let k=0;k<15;k++) tensorMismatch+=(d>>k)&1;}
 let inputMismatch=0; for(let a=0;a<256;a++) for(let b=0;b<256;b++) if(actual(ts,a,b)!==expected(a,b)) inputMismatch++;
 console.log(JSON.stringify({name,terms:ts.length,tensorBits:960,tensorMismatch,inputPairs:65536,inputMismatch}));
 if(tensorMismatch||inputMismatch) process.exitCode=1;
}