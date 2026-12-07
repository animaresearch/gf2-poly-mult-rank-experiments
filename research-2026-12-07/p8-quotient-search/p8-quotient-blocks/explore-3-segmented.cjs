'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const args=process.argv.slice(2), input=args[0]||path.join(__dirname,'..','p8-complement-gravity-185','pool-and-seeds.json');
const out=args[1]||path.join(__dirname,'result.json'), depth=+(args[2]||2), budget=+(args[3]||25);
const raw=fs.readFileSync(input), J=JSON.parse(raw), C=J.pool, seeds=J.seeds;
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const seq=n=>Array.from({length:n},(_,i)=>i), bits=seq(64).map(i=>1n<<BigInt(i));
const outer=(u,v)=>{let x=0n;for(let j=0;j<8;j++)if(u>>j&1)x|=BigInt(v)<<BigInt(8*j);return x;};
const V=C.map(p=>outer(...p));
const H=seq(15).map(k=>seq(8).reduce((v,i)=>v|((k-i>=0&&k-i<8)?bits[7*i+k]:0n),0n));
const top=x=>x>0xffffffffn?63-Math.clz32(Number(x>>32n)):31-Math.clz32(Number(x));
function add(b,x){while(x){let k=top(x);if(b[k])x^=b[k];else{b[k]=x;return true;}}return false;}
function red(b,x){for(let k=63;k>=0&&x;k--)if(b[k]&&(x&bits[k]))x^=b[k];return x;}
const HB=Array(64).fill(0n);H.forEach(h=>add(HB,h));
const Q=V.map(v=>red(HB,v));
const sid=Object.fromEntries(Object.entries(seeds).map(([n,ts])=>[n,ts.map(([u,v])=>C.findIndex(([a,b])=>a===u&&b===v))]));
function family(names){
 const masks=new Map(), counts={};
 for(const name of names){const b=Array(64).fill(0n);sid[name].forEach(i=>add(b,Q[i]));if(b.filter(Boolean).length!==11)throw Error('seed projected rank');
  const classes=new Map();Q.forEach((q,i)=>{let z=red(b,q);if(!classes.has(z))classes.set(z,[]);classes.get(z).push(i);});
  const z=classes.get(0n), keys=[...classes.keys()].filter(Boolean), local=new Set();
  const put=(...zs)=>{const ids=z.concat(...zs.map(v=>classes.get(v)||[])).sort((a,b)=>a-b);const k=ids.join(',');local.add(k);if(!masks.has(k))masks.set(k,{ids,name});};
  put();if(depth>=1)for(const a of keys)put(a);
  if(depth>=2)for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)put(keys[i],keys[j],keys[i]^keys[j]);
  if(depth>=3){const seen3=new Set();for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)for(let k=j+1;k<keys.length;k++){
   const a=keys[i],b=keys[j],c=keys[k];if((a^b)===c)continue;
   const vs=[a,b,a^b,c,a^c,b^c,a^b^c].sort((x,y)=>x<y?-1:x>y?1:0);const tag=vs.join(',');if(seen3.has(tag))continue;seen3.add(tag);put(...vs);
  }}
  counts[name]=local.size;
 }
 return {blocks:[...masks.values()],counts};
}
// Build one representation of H, and a basis for the dependency space of this entire block.
function linearData(ids){
 const base=Array(64).fill(0n),tags=base.slice(),deps=[];
 for(let i=0;i<ids.length;i++){let x=V[ids[i]],tag=1n<<BigInt(i);while(x){const k=top(x);if(base[k]){x^=base[k];tag^=tags[k];}else{base[k]=x;tags[k]=tag;break;}}if(!x)deps.push(tag);}
 const masks=H.map(y=>{let t=0n;while(y){const k=top(y);if(!base[k])return null;y^=base[k];t^=tags[k];}return t;});
 return {deps,masks,rank:base.filter(Boolean).length};
}
function verify(ids){const b=Array(64).fill(0n);ids.forEach(i=>add(b,V[i]));return H.every(h=>!red(b,h));}
function check(ids,cap,stats){
 const {deps,masks,rank}=linearData(ids);if(masks.some(x=>x===null))return null;
 if(rank<=cap)return [...ids];
 const k=deps.length,n=ids.length,R=n-cap;
 if(k>30)throw Error('unexpectedly wide dependency space');
 // Each deleted column forces one equation; coefficients use the nullspace basis.
 const rows=ids.map((id,i)=>{const t=1n<<BigInt(i);let a=0,y=0;deps.forEach((v,j)=>{if(v&t)a|=1<<j;});masks.forEach((v,j)=>{if(v&t)y|=1<<j;});return {i,a,y};}).filter(r=>r.a||!r.y);
 const by=new Map(), dropped=new Set();
 for(const r of rows){if(!r.a){dropped.add(r.i);continue;}const v=r.a+':'+r.y;if(!by.has(v))by.set(v,{a:r.a,y:r.y,is:[]});by.get(v).is.push(r.i);}
 const groups=[...by.values()].sort((a,b)=>a.a-b.a||b.is.length-a.is.length||a.y-b.y);
 const rem=new Int32Array(groups.length+1);let it=groups.length;while(it){const end=it;const z=groups[it-1].a;while(it&&groups[it-1].a===z)it--; const largest=groups[it].is.length;for(let j=it;j<end;j++)rem[j]=largest+rem[end];}
 const pivot=new Int32Array(k), rhs=new Uint16Array(k);
 function go(s,left){
  stats.nodes++;if(left<=0)return true;if(left>rem[s])return false;
  while(s<groups.length){let e=s+1;while(e<groups.length&&groups[e].a===groups[s].a)e++;
   for(let j=s;j<e;j++){const t=groups[j];if(left>t.is.length+rem[e])break;let {a,y}=t;while(a){const p=31-Math.clz32(a);if(!pivot[p])break;a^=pivot[p];y^=rhs[p];}
    if(!a&&y){stats.contradiction++;continue;}const p=a?31-Math.clz32(a):-1;
    if(p>=0){pivot[p]=a;rhs[p]=y;}t.is.forEach(i=>dropped.add(i));
    if(go(e,left-t.is.length))return true;
    t.is.forEach(i=>dropped.delete(i));if(p>=0){pivot[p]=0;rhs[p]=0;}
   }
   s=e;if(left>rem[s])return false;
  }return false;
 }
 if(!go(0,R-dropped.size))return null;
 const found=ids.filter((_,i)=>!dropped.has(i));if(found.length>cap||!verify(found))throw Error('bad deletion candidate');return found;
}
const names=args[6]?[args[6]]:Object.keys(seeds); if(!names.every(n=>n in seeds))throw Error("seed name"); const {blocks,counts}=family(names);
const rangeStart=+(args[4]||0),rangeEnd=Math.min(blocks.length,+(args[5]||blocks.length));
const sums={nodes:0,contradiction:0}, checks={yes:0,no:0}, hist={}, yes=[];
for(const n of names){const ids=sid[n];if(!verify(ids)||ids.length!==26)throw Error('seed');const all=blocks.find(b=>b.name===n)?.ids;if(!all||!check(all,26,{nodes:0,contradiction:0}))throw Error('known control');}
const started=Date.now();
function record(next){
 const tmp=out+'.'+next+'.checkpoint';fs.writeFileSync(tmp,JSON.stringify({inputSHA256:sha(raw),codeSHA256:sha(fs.readFileSync(__filename)),depth,budget,start:rangeStart,next,rangeEnd,totalBlocks:blocks.length,perSeedBeforeCrossDedup:counts,checks,hist,yes,sums,elapsedMs:Date.now()-started},null,2)+'\n');if(next===rangeEnd)fs.copyFileSync(tmp,out);
}
for(let i=rangeStart;i<rangeEnd;i++){
 const {ids,name}=blocks[i];hist[ids.length]=(hist[ids.length]||0)+1;const found=check(ids,budget,sums);
 if(found){if(!verify(found))throw Error('bad witness');checks.yes++;yes.push({i,name,ids:found,cols:found.map(x=>C[x])});}else checks.no++;
 if((i-rangeStart)%2000===1999)record(i+1);
}
record(rangeEnd);console.log(JSON.stringify({blocks:blocks.length,rangeStart,rangeEnd,checks,hist,sums,elapsedMs:Date.now()-started}));
