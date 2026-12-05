'use strict';
const fs=require('fs'), path=require('path'), assert=require('assert');
const root=path.join(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'data','witnesses.json'),'utf8'));
function check(a){assert.strictEqual(a.length,26);for(const t of a){assert.strictEqual(t.length,3);t.forEach((v,i)=>assert(Number.isInteger(v)&&v>0&&v<(i===2?32768:256)))}let errors=0;for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k=0;k<15;k++){let v=0;for(const [u,vv,w] of a)v^=((u>>i)&1)&((vv>>j)&1)&((w>>k)&1);if(v!==+(i+j===k))errors++}return errors}
function translate(j){let r=0;for(let i=0;i<=j;i++)if((i&j)===i)r|=1<<i;return r}
function parity(x){let p=0;while(x){p^=x&1;x>>>=1}return p}
function act(ts,word,swap){return ts.map(([u,v,w])=>{for(const g of word){const cv=a=>{let z=0;for(let j=0;j<8;j++)if(parity(a&(g==='T'?translate(j):1<<(7-j))))z|=1<<j;return z};let z=0;for(let j=0;j<15;j++)if((w>>j)&1)z^=g==='T'?translate(j):1<<(14-j);u=cv(u);v=cv(v);w=z}return swap?[v,u,w]:[u,v,w]})}
function norm(ts){return JSON.stringify(ts.map(x=>[...x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]))}
const words=['','T','R','TR','RT','TRT'];
for(const [name,ts] of Object.entries(data)){assert.equal(check(ts),0,name);for(const word of words)for(const swap of [false,true])assert.equal(check(act(ts,word,swap)),0,`${name} ${word}`);console.log(`${name}: 26 terms, 960 equations OK; 12 transformation slots OK`)}
assert.deepEqual(Object.keys(data).sort(),['t10_k26','w09','w12']);for(const name of ['w09','w12']){assert(!words.some(w=>[false,true].some(s=>norm(act(data.t10_k26,w,s))===norm(data[name]))));console.log(`t10_k26 vs ${name}: no match in 12 slots`)}
const neg=data.w09.map(t=>[...t]);neg[0][2]^=1;assert(check(neg)>0,'negative control');assert.equal(norm(act(data.w09,'',false)),norm(data.w09));assert(words.some(w=>norm(act(data.w09,w,false))===norm(act(data.w09,'TRT',false))));console.log('positive and tamper controls OK');
if(process.argv.length!==2&&process.argv.length!==4)throw Error('Supply both optional source files, or neither');
if(process.argv.length===4){for(const [index,file] of process.argv.slice(2).entries()){let lines=fs.readFileSync(file,'utf8').trim().split(/\r?\n/);assert.equal(lines.shift().trim(),'8 26');assert.equal(lines.length,26);let terms=lines.map(l=>{let a=l.trim().split(/\s+/);assert.equal(a.length,3);assert(a.every((v,i)=>/^[01]+$/.test(v)&&v.length===(i===2?15:8)));return a.map(v=>[...v].reduce((n,c,i)=>n|(+c<<i),0))});assert.equal(check(terms),0);for(const name of Object.keys(data)){let count=words.flatMap(w=>[false,true].map(s=>norm(act(data[name],w,s))===norm(terms))).filter(Boolean).length;assert.equal(count,0);console.log(`${name} vs external ${index+1}: ${count} matches among 12 slots; external 960 equations OK`)}}}
