'use strict';
// Exhaustive binary polynomial multiplication experiment; no dependencies.
const assert = require('node:assert/strict');
const pop = x => { let n=0; for(;x;x>>=1)n+=x&1; return n; };
const dot = (a,b) => pop(a&b)&1;
const tensor = (a,b) => {let x=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)x|=((a>>i&1)&(b>>j&1))<<(3*i+j);return x;};
const slices=Array.from({length:5},(_,h)=>{let x=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i+j===h)x|=1<<(3*i+j);return x;});
function rank(xs){let basis=Array(9).fill(0),r=0;for(let x of xs){for(let b=8;b>=0;b--)if(x>>b&1){if(basis[b])x^=basis[b];else{basis[b]=x;r++;break;}}}return r;}
const points=[];for(let u=1;u<8;u++)for(let v=1;v<8;v++)points.push({u,v,x:tensor(u,v)});
// Enumerate ordered bases of F2^3 via distinct nonzero images.
const maps=[];for(let a=1;a<8;a++)for(let b=1;b<8;b++)for(let c=1;c<8;c++)if(rank([a,b,c])===3)maps.push(Array.from({length:8},(_,x)=>((x&1)?a:0)^((x&2)?b:0)^((x&4)?c:0)));
assert.equal(maps.length,168);
function inH(x){for(let h=0;h<5;h++){let bit=-1;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i+j===h){let z=x>>(3*i+j)&1;if(bit<0)bit=z;else if(bit!==z)return false;}}return true;}
const stabilizers=[];for(const A of maps)for(const B of maps){let ok=true;for(let h=0;h<5&&ok;h++){let x=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i+j===h)x^=tensor(A[1<<i],B[1<<j]);if(!inH(x))ok=false;}if(ok)stabilizers.push([A,B]);}
function verify(ts){let coeff=0,inputs=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let h=0;h<5;h++){let x=0;for(const t of ts)x^=(t.u>>i&1)&(t.v>>j&1)&(t.w>>h&1);if(x!==Number(i+j===h))coeff++;}for(let a=0;a<8;a++)for(let b=0;b<8;b++){let expected=0,actual=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((a>>i&1)&&(b>>j&1))expected^=1<<(i+j);for(const t of ts)if(dot(t.u,a)&&dot(t.v,b))actual^=t.w;if(expected!==actual)inputs++;}return {coeff,inputs};}
const inSpanH=points.filter(p=>inH(p.x)); assert.equal(inSpanH.length,3); assert.equal(rank(slices),5);
const results=[]; const stats={};
for(const size of [5,6]){
 let checked=0,spanning=0,chosen=[];
 function walk(start,basis){
  if(chosen.length===size){checked++;let coeff=[];for(const h of slices){let x=h,c=0;for(let k=8;k>=0;k--)if(x>>k&1){if(!basis[k])return;x^=basis[k].x;c^=basis[k].c;}if(x)return;coeff.push(c);}spanning++;
   const ts=chosen.map((p,t)=>({u:p.u,v:p.v,w:coeff.reduce((z,c,h)=>z|(((c>>t)&1)<<h),0)}));
   const sym=ts.every(t=>t.u===t.v), can=stabilizers.some(([A,B])=>ts.every(t=>A[t.u]===B[t.v]));
   assert.deepEqual(verify(ts),{coeff:0,inputs:0});results.push({terms:ts,symmetric:sym,symmetrisable:can});return;
  }
  for(let i=start;i<=points.length-(size-chosen.length);i++){let x=points[i].x,c=1<<chosen.length;for(let k=8;k>=0;k--)if((x>>k&1)&&basis[k]){x^=basis[k].x;c^=basis[k].c;}if(!x)continue;let next=basis.slice();next[31-Math.clz32(x)]={x,c};chosen.push(points[i]);walk(i+1,next);chosen.pop();}
 }
 walk(0,Array(9).fill(null)); stats[size]={independentSets:checked,spanningSets:spanning};
}
assert.equal(stabilizers.length,6);assert.equal(stats[5].spanningSets,0);assert.equal(stats[6].spanningSets,9);assert.equal(results.filter(x=>x.symmetric).length,7);assert.equal(results.filter(x=>!x.symmetrisable).length,2);
for(const item of results){const bad=item.terms.map(x=>({...x}));bad[0].w^=1;assert.ok(verify(bad).coeff>0);assert.ok(verify(bad).inputs>0);}
const output=JSON.stringify({field:'F2',slices,rankOnePoints:points.length,rankOnePointsInH:inSpanH.map(({u,v})=>[u,v]),stabilizerPairs:stabilizers.length,stats,coefficientChecks:results.length*45,inputPairChecks:results.length*64,negativeTests:results.length,solutions:results},null,2)+'\n';
if(process.argv[2]) require('node:fs').writeFileSync(process.argv[2],output,{flag:'wx'}); else process.stdout.write(output);
