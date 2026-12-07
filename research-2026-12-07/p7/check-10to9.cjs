'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const src=path.join(__dirname,'p7-our-formulas-joint-merge-v1.json');const raw=fs.readFileSync(src);const seed=JSON.parse(raw).best.terms.map(t=>({...t,v:t.u}));
const deleted=[3,4,5,6,7,8,10,13,21,22];const Kterms=seed.filter((_,i)=>!deleted.includes(i+1));
const budget=9,B=Array.from({length:49},(_,i)=>1n<<BigInt(i));
const col=(u,v)=>{let x=0n;for(let i=0;i<7;i++)if(u>>>i&1)x|=BigInt(v)<<BigInt(i*7);return x;};
const H=Array.from({length:13},(_,d)=>{let x=0n;for(let i=0;i<7;i++)if(d-i>=0&&d-i<7)x|=B[i*7+d-i];return x;});
const ix=x=>{const y=Number(x>>32n);return y?63-Math.clz32(y):31-Math.clz32(Number(x&0xffffffffn));};
function insert(p,x){for(;x;){const i=ix(x);if(p[i])x^=p[i];else {p[i]=x;return 1;}}return 0;}
function rank(xs){const p=[];let r=0;for(const x of xs)r+=insert(p,x);return r;}
function basis(p){const out=[];for(let i=48;i>=0;i--)if(p[i])out.push([B[i],p[i]]);return out;}
function rem(p,x){for(const [b,y] of p)if(x&b)x^=y;return x;}
const toCol=t=>col(t.u,t.v);
function verify(ts){let n=0;for(let i=0;i<7;i++)for(let j=0;j<7;j++){let s=0;for(const t of ts)if((t.u>>i)&(t.v>>j)&1)s^=t.w;assert.equal(s,1<<(i+j));n++;}return n;}
const before=verify(seed),s1=seed[3],s2=seed[12],uv=s1.u^s2.u;assert.equal(s1.w,s2.w);assert.equal(uv,seed[21].u);
const change=seed.map((t,i)=>i===3?{u:uv,v:s1.u,w:t.w}:i===12?{u:s2.u,v:uv,w:t.w}:t);const after=verify(change);assert.deepEqual(change.filter((_,i)=>!deleted.includes(i+1)),Kterms);
const kp=[];for(const t of Kterms)insert(kp,toCol(t));const k=basis(kp);assert.equal(k.length,12);const U=[];for(const t of H)insert(U,rem(k,t));const u=basis(U),d=u.length;assert.equal(d,7);assert.equal(rank([...seed.map(toCol),...H]),22);assert.equal(rank([...change.map(toCol),...H]),22);
const inventory=new Map();let r1=0;for(let a=1;a<128;a++)for(let b=1;b<128;b++){
  r1++;const x=rem(k,col(a,b)),q=rem(u,x);let g=inventory.get(q);if(!g)inventory.set(q,g={q,first:x,items:new Map()});if(!g.items.has(x))g.items.set(x,{u:a,v:b});
}assert.equal(r1,16129);
const zero=inventory.get(0n);assert(zero&&zero.first===0n);const z=[...zero.items.keys()];const bn=rank(z),hist={};const occupied=[];
for(const g of inventory.values()){if(!g.q)continue;g.d=rank([...g.items.keys()].map(x=>x^g.first));hist[g.d]=(hist[g.d]||0)+1;occupied.push(g);}
occupied.sort((a,b)=>b.d-a.d||(a.q<b.q?-1:a.q>b.q?1:0));const top=occupied[0]?.d??0;
const stats={roleDimension:d,maxOutside:budget-d,keptRank:k.length,candidates:r1,zeroContribution:bn,nonzeroBuckets:occupied.length,bucketDimensionHistogram:hist,passes:{zero:0,lines:0,planes:0},tested:{zero:0,lines:0,planes:0},pairLoop:0,maxCoverageOnTested:null,solutions:[]};
function examine(arr,h,key){
 const type=['zero','lines','planes'][h];stats.tested[type]++;const p=[],pick=[];for(const g of arr)for(const [x,t] of g.items)if(insert(p,x))pick.push(t);const n=pick.length;const coverage=n-h;assert(coverage<=d);stats.maxCoverageOnTested=Math.max(stats.maxCoverageOnTested??0,coverage);
 if(coverage!==d)return;stats.passes[type]++;assert(n<=budget);const as=[...Kterms.map(toCol),...pick.map(toCol)];assert.equal(rank(as),rank([...as,...H]));stats.solutions.push({key,added:pick});
}
if(bn>=d)examine([zero],0,'zero');
for(const a of occupied)if(bn+a.d>=d)examine([zero,a],1,String(a.q));
const seen=new Set();
for(let i=0;i<occupied.length;i++){
 const a=occupied[i];if(i+1>=occupied.length||bn+a.d+occupied[i+1].d+top+1<d)break;
 for(let j=i+1;j<occupied.length;j++){
  const b=occupied[j];if(bn+a.d+b.d+top+1<d)break;stats.pairLoop++;const c=inventory.get(a.q^b.q);
  if(bn+a.d+b.d+(c?c.d+1:0)<d)continue;
  const key=[a.q,b.q,a.q^b.q].sort((x,y)=>x<y?-1:x>y?1:0).join(',');if(seen.has(key))continue;seen.add(key);examine(c?[zero,a,b,c]:[zero,a,b],2,key);
 }
}
function makeFormula(terms){const p=[],a=[];for(let i=0;i<terms.length;i++){let x=toCol(terms[i]),r=1<<i;while(x){const j=ix(x);if(!p[j]){p[j]=x;a[j]=r;break;}x^=p[j];r^=a[j];}}const f=terms.map(({u,v})=>({u,v,w:0}));for(let t=0;t<13;t++){let x=H[t],r=0;while(x){const j=ix(x);assert(p[j]);x^=p[j];r^=a[j];}for(let j=0;j<f.length;j++)if(r>>j&1)f[j].w|=1<<t;}return f.filter(t=>t.w);}
for(const s of stats.solutions){s.formula=makeFormula([...Kterms,...s.added]);assert(s.formula.length<=21);s.basisChecks=verify(s.formula);}
const out={id:'P7-10TO9',sourceSHA256:crypto.createHash('sha256').update(raw).digest('hex'),deleted,retained:[...seed.keys()].map(i=>i+1).filter(i=>!deleted.includes(i)),budget,control:{original49:before,flip49:after,unchangedRetained:true},scope:'Pairwise two-dimensional quotient search covers this deletion set only, for arbitrary 9 or fewer rank-one replacement products and arbitrary output XOR recombination. Original and flipped seeds use the same retained product columns for this deletion.',stats};
console.log(JSON.stringify(out));
