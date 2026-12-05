'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
function assert(x,m){if(!x)throw Error(m)}
function tensor(a,b,n){let x=0n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if((a>>i&1)&&(b>>j&1))x^=1n<<BigInt(i*n+j);return x}
function targets(n){let t=Array(2*n-1).fill(0n);for(let i=0;i<n;i++)for(let j=0;j<n;j++)t[i+j]^=1n<<BigInt(i*n+j);return t}
class Basis {
 constructor(bits){this.bits=bits;this.p=Array(bits).fill(0n);this.rank=0}
 reduce(v){for(let i=this.bits-1;i>=0;i--)if((v>>BigInt(i)&1n)&&this.p[i])v^=this.p[i];return v}
 add(v){v=this.reduce(v);if(!v)return false;let i=this.bits-1;while(!(v>>BigInt(i)&1n))--i;this.p[i]=v;this.rank++;return true}
}
function validateSource(s,n){assert(s.N===n&&s.rank===s.terms.length,'source metadata');let t=targets(n),sum=Array(t.length).fill(0n);for(const [a,b,c] of s.terms){assert(Number.isInteger(a)&&a>0&&a<(1<<n)&&Number.isInteger(b)&&b>0&&b<(1<<n)&&Number.isInteger(c)&&c>0&&c<(1<<(2*n-1)),'term bounds');let x=tensor(a,b,n);for(let z=0;z<t.length;z++)if(c>>z&1)sum[z]^=x}assert(sum.every((x,i)=>x===t[i]),'source is not polynomial multiplication tensor')}
function quotient(s,del,n){const kept=new Basis(n*n), omitted=new Set(del);s.terms.forEach(([a,b],i)=>{if(!omitted.has(i))kept.add(tensor(a,b,n))});let U=new Basis(n*n);for(const x of targets(n))U.add(kept.reduce(x));return {kept,U,d:U.rank,gens:U.p.filter(x=>x!==0n)}}
function solve(s,del,n,deadline=Infinity){const k=del.length,{kept,U,d,gens}=quotient(s,del,n);if(d>k-1)return {d,yes:false,reason:'dimension',scanned:0};if(d===0)throw Error('unsupported d=0: cannot claim a result');let count=0, hit=new Set(), all=new Set();const h=gens[0], max=1<<n;for(let a=1;a<max;a++)for(let b=1;b<max;b++){if((++count&1023)===0&&Date.now()>deadline)throw Error('TIME_LIMIT');let q=kept.reduce(tensor(a,b,n));if(k===2&&d===1){if(q===h)hit.add(q.toString())}else if(k===3&&d===2){if(q!==0n&&U.reduce(q)===0n)hit.add(q.toString())}else if(k===3&&d===1){all.add(q.toString())}else throw Error('unsupported k,d')}
 let yes;if(k===2)yes=hit.has(h.toString());else if(d===2)yes=hit.size>=2;else {yes=false;for(const q of all)if(all.has((BigInt(q)^h).toString())){yes=true;break}}
 return {d,yes,reason:'full_scan',scanned:count};}
function combinations(n,k){let r=[];if(k===2){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)r.push([i,j])}else for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let z=j+1;z<n;z++)r.push([i,j,z]);return r}
function check(actual,record,id,del){assert(record.id===id&&record.solution===id.split(':')[0]&&record.k===del.length&&record.index_base===0,'identity mismatch '+id);assert(JSON.stringify(record.delete_indices)===JSON.stringify(del),'delete mismatch '+id);assert(record.d===actual.d,'dimension mismatch '+id);assert(record.yes===actual.yes,'outcome mismatch '+id)}
function selftest(){// Schoolbook 2-bit product, four independent rank-one terms.
 const s={N:2,rank:4,terms:[[1,1,1],[1,2,2],[2,1,2],[2,2,4]]};validateSource(s,2);
 let p=solve(s,[0,1,2],2),neg=solve(s,[0,1],2);assert(p.yes&&p.d===2,'positive fixture');assert(!neg.yes&&neg.d===2,'negative fixture');
 const s2={N:2,rank:6,terms:[...s.terms,[1,1,1],[1,1,1]]};validateSource(s2,2);let p21=solve(s2,[0,1],2),p31=solve(s2,[0,1,4],2);assert(p21.d===1&&p21.yes&&p21.scanned===9,'k2 d1 fixture');assert(p31.d===1&&p31.yes&&p31.scanned===9,'k3 d1 fixture');
 let q=quotient(s,[0,1,2],2);assert(q.d===2,'quotient');
 // A rank-one image outside U participates in q XOR h: exercise abstract scan criterion.
 let h=1n, images=new Set(['2','3']);assert([...images].some(x=>images.has((BigInt(x)^h).toString())),'outside cancellation');
 let rec={id:'s:k2:0,1',solution:'s',k:2,index_base:0,delete_indices:[0,1],d:neg.d,yes:neg.yes};check(neg,rec,rec.id,[0,1]);for(const patch of [{yes:true},{d:99},{delete_indices:[0,2]}]){let failed=false;try{check(neg,{...rec,...patch},rec.id,[0,1])}catch{failed=true}assert(failed,'tamper accepted')}
 console.log(JSON.stringify({status:'selftest_pass',positive:p,positive_k2_d1:p21,positive_k3_d1:p31,negative:neg,tamper:['outcome','d','delete'],outside_U:'abstract fixture only'}));}

function source(id){const f=path.join(__dirname,'../data/witnesses.json'),data=JSON.parse(fs.readFileSync(f,'utf8'));if(!['w09','w12'].includes(id)||!Array.isArray(data[id]))throw Error('Unknown seed');return {N:8,rank:data[id].length,terms:data[id]};}
function ids(arg){return arg==='both'?['w09','w12']:[arg];}
function parseDel(s,k){let a=s.split(',').map(Number);if(a.length!==k||a.some((x,i)=>!Number.isInteger(x)||x<0||x>=26||(i&&x<=a[i-1])))throw Error('Expected sorted distinct zero-based indices');return a;}

function run(){let mode=process.argv[2];if(mode==='--selftest')return selftest();if(mode==='--case'){let id=process.argv[3],del=parseDel(process.argv[4],Number(process.argv[5]));if(![2,3].includes(del.length))throw Error('k must be 2 or 3');let s=source(id);validateSource(s,8);console.log(JSON.stringify({id,del,...solve(s,del,8)}));return;}if(mode==='--all'){let summary={processed:0,yes:0,no:0,dimensions:{}};for(let id of ids(process.argv[3]||'both')){let s=source(id);validateSource(s,8);if(s.rank!==26)throw Error('seed length');for(let k of [2,3])for(let del of combinations(26,k)){let r=solve(s,del,8);summary.processed++;summary[r.yes?'yes':'no']++;let key=id+':k'+k+':d'+r.d;summary.dimensions[key]=(summary.dimensions[key]||0)+1;}}console.log(JSON.stringify(summary));return;}throw Error('Use --selftest, --case ID i,j K, or --all [w09|w12|both]');}
try{run()}catch(e){console.error(e.stack);process.exitCode=1;}
