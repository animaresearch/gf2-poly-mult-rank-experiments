'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert');
const root=path.join(__dirname,'..');
const file=path.join(root,'data','witnesses.json');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const bytes=fs.readFileSync(file);assert.equal(hash(bytes),'a21210a73f1ea11e6f2c473763461d1bbc53a60284cd1025eb143439a598255f','local witness file SHA-256');
const data=JSON.parse(bytes.toString('utf8'));
const expected={w09:{count:7,w:'cbe43259a41bcb9effb01dbadaefca9dc45e62df7abfea110506140124a72db1'},w12:{count:5,w:'3bed089d83c13e9bdbb0d532fd880612b34b24849b871c52c73e009f5f645035'},t10_k26:{count:4,w:'4ca8f181a2abb699e1cc9083cc5486d0de2c84eb2e476838818c72ca6d4e699d'},nist:{count:12,w:'05f88f9e213f4ec87815871041ba061c0c4377ebc286d70bae661312dd917c7b'},jets:{count:13,w:'7cc9f93bc21cf8729f68fa5820c48376cce14446c4fb52b1e1762df523a5bd31'}};
function readReference(p){const raw=fs.readFileSync(p);let lines=raw.toString('utf8').trim().split(/\r?\n/);assert.equal(lines.shift().trim(),'8 26');assert.equal(lines.length,26);const terms=lines.map(l=>{const a=l.trim().split(/\s+/);assert.equal(a.length,3);return a.map((s,i)=>{assert(/^[01]+$/.test(s)&&s.length===(i===2?15:8));return [...s].reduce((n,c,k)=>n|(+c<<k),0)})});return {terms,sha256:hash(raw)}}
assert(process.argv.length===2||process.argv.length===4,'supply both reference paths, or neither');
const rawHashes={local_witness_file:hash(bytes)};
if(process.argv.length===4){for(const [name,p] of [['nist',process.argv[2]],['jets',process.argv[3]]]){const a=readReference(p);data[name]=a.terms;rawHashes[name]=a.sha256}}
function tensor(ts){const out=new Uint8Array(960);for(const [u,v,w] of ts)for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k=0;k<15;k++)out[(i*8+j)*15+k]^=((u>>i)&1)&((v>>j)&1)&((w>>k)&1);return out}
const target=new Uint8Array(960);for(let i=0;i<8;i++)for(let j=0;j<8;j++)target[(i*8+j)*15+i+j]=1;
function triples(ts){let n=0,tested=0;const sets=[];for(let i=0;i<26;i++)for(let j=i+1;j<26;j++)for(let k=j+1;k<26;k++){tested++;if((ts[i][2]^ts[j][2]^ts[k][2])===0){n++;sets.push([i,j,k])}}assert.equal(tested,2600);return {n,tested,sets}}
const U=x=>x^((x>>1)&1),V=x=>x^(((x>>2)&1)<<1),G=x=>x^((x>>1)&1);
for(const [bits,f] of [[8,U],[8,V],[15,G]])for(let i=0;i<bits;i++)assert.equal(f(f(1<<i)),1<<i,'map invertible');
function transformedTarget(){const z=new Uint8Array(960);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const a=U(1<<j),b=V(1<<i),c=G(1<<(i+j));for(let x=0;x<8;x++)for(let y=0;y<8;y++)for(let k=0;k<15;k++)z[(x*8+y)*15+k]^=((a>>x)&1)&((b>>y)&1)&((c>>k)&1)}return z}
const transformed=transformedTarget();const results={};for(const name of ['w09','w12','t10_k26',...(process.argv.length===4?['nist','jets']:[])]){const ts=data[name];assert.equal(ts.length,26);for(const row of ts){assert.equal(row.length,3);row.forEach((x,i)=>assert(Number.isInteger(x)&&x>0&&x<(i===2?32768:256),'nonzero vector'))}const wh=hash(ts.map(x=>x[2].toString(16).padStart(4,'0')+'\n').join(''));assert.equal(wh,expected[name].w,'output-vector SHA-256 '+name);assert.deepEqual(tensor(ts),target,'960 coefficient check '+name);const base=triples(ts);assert.equal(base.n,expected[name].count,'triple count '+name);
const permuted=ts.map(([u,v,w])=>[U(v),V(u),G(w)]).reverse();assert.deepEqual(tensor(permuted),transformed,'transformed tensor '+name);const after=triples(permuted);assert.equal(after.n,base.n,'positive transform '+name);const canonical=a=>a.map(x=>x.slice().sort((p,q)=>p-q).join(',')).sort().join('|');assert.equal(canonical(after.sets.map(a=>a.map(i=>25-i))),canonical(base.sets),'permutation support mapping');results[name]={coefficient_count:960,coefficient_errors:0,triples_tested:base.tested,triple_count:base.n,output_vectors_sha256:wh,positive_common_GL_swap_permutation:true}}
assert.equal(new Set(Object.values(results).map(x=>x.triple_count)).size,Object.keys(results).length,'distinct counts');console.log(JSON.stringify({raw_sha256:rawHashes,results,pairwise_distinct_counts:true},null,2));
