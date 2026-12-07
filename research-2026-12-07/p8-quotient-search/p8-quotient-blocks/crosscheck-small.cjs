'use strict';
const bits=Array.from({length:64},(_,i)=>1n<<BigInt(i));
const top=x=>x.toString(2).length-1;
function add(b,x){while(x){let k=top(x);if(b[k])x^=b[k];else{b[k]=x;return true;}}return false;}
function red(b,x){for(let k=63;k>=0&&x;k--)if(b[k]&&(x&bits[k]))x^=b[k];return x;}
let V,H;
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

let state=45689313;const rng=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>11)%n;};
function brute2(v,h,cap){const set=new Set([0]);for(let i=0;i<(1<<v.length);i++){let pop=0;for(let j=0;j<v.length;j++)pop+=i>>j&1;if(pop>cap)continue;set.clear();set.add(0);for(let j=0;j<v.length;j++)if(i>>j&1){for(const x of Array.from(set))set.add(x^v[j]);}if(h.every(x=>set.has(x)))return true;}return false;}
let plus=0,minus=0;
for(let i=0;i<1200;i++){const n=3+rng(7),d=2+rng(6),limit=1<<d;let v=Array.from({length:n},()=>rng(limit)), h=Array.from({length:1+rng(4)},()=>rng(limit));if(i%2===0)h=v.slice(0,2+rng(2));const cap=rng(n+1);V=v.map(BigInt);H=h.map(BigInt);const one=Boolean(check(v.map((_,i)=>i),cap,{nodes:0,contradiction:0}));const two=brute2(v,h,cap);if(one!==two)throw Error(JSON.stringify({v,h,cap,one,two}));two?plus++:minus++;}
const fs=require('node:fs');fs.writeFileSync(process.argv[2],JSON.stringify({cases:plus+minus,trueCases:plus,falseCases:minus,disagreements:0,independent:'explicit XOR span for each subset'},null,2)+'\n');console.log({plus,minus});