'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const [input,work,...opts]=process.argv.slice(2);
const sum=x=>crypto.createHash('sha256').update(x).digest('hex');
const raw=fs.readFileSync(input),inputSha=sum(raw),codeSha=sum(fs.readFileSync(__filename));
const source=JSON.parse(raw), names=['w09','w12','t10_k26'];
const BITS=Array.from({length:64},(_,i)=>1n<<BigInt(i));
const H=Array(15).fill(0n);
for(let i=0;i<8;i++)for(let j=0;j<8;j++)H[i+j]|=BITS[8*i+j];
function outer(u,v){let a=0n;for(let i=0;i<8;i++)if(u&(1<<i))a|=BigInt(v)<<BigInt(8*i);return a;}
function verify(terms){for(let h=0;h<15;h++){let a=0n;for(const [u,v,w] of terms)if(w&(1<<h))a^=outer(u,v);if(a!==H[h])throw Error('tensor identity failed');}}
const parent=[];
for(const name of names){const list=source[name];if(list.length!==26||list.some(x=>x.length!==3||x.some((k,i)=>!Number.isInteger(k)||k<=0||k>=(i<2?256:32768))))throw Error('source shape');verify(list);parent.push(...list.map(([u,v])=>outer(u,v)));}
const basis=[],tag=[];let dim=0;
function red64(x){let c=0;for(let i=63;i>=0&&x;i--)if(x&BITS[i]){if(!basis[i])return {x,c};x^=basis[i];c^=tag[i];}return {x,c:c>>>0};}
for(const y of [...H,...parent]){const {x,c}=red64(y);if(x){const k=x.toString(2).length-1;basis[k]=x;tag[k]=c^(1<<dim++);}}
if(dim!==32||new Set(parent).size!==39||H.some((h,i)=>red64(h).c!==1<<i))throw Error('ambient dimensions');
const terms=[],cols=[];
for(let u=1;u<256;u++)for(let v=1;v<256;v++){const {x,c}=red64(outer(u,v));if(!x){cols.push(c);terms.push([u,v]);}}
if(cols.length!==53)throw Error('pool size');
const poolSha=sum(JSON.stringify([terms,cols]));
const bit=x=>31-Math.clz32(x);
const pop=n=>{n=n-((n>>>1)&0x55555555);n=(n&0x33333333)+((n>>>2)&0x33333333);return Math.imul((n+(n>>>4))&0x0f0f0f0f,0x01010101)>>>24;};
const limit=opts.includes('--positive')?26:25;
const stat={checks:0,visits:0,leaves:0,split:0,small:0,duplicates:0};
let answer=null;
function makeWitness(keep){const a=new Uint32Array(32),tg=new Int32Array(32);for(let j=0;j<keep.length;j++){let x=cols[keep[j]],m=1<<j;while(x){const k=bit(x);if(!a[k]){a[k]=x;tg[k]=m;break;}x^=a[k];m^=tg[k];}}const w=keep.map(()=>0);for(let h=0;h<15;h++){let x=1<<h,m=0;while(x){const k=bit(x);if(!a[k])throw Error('witness solve');x^=a[k];m^=tg[k];}for(let j=0;j<w.length;j++)if(m&(1<<j))w[j]|=1<<h;}const f=keep.map((k,j)=>[...terms[k],w[j]]).filter(row=>row[2]);verify(f);if(f.length>limit)throw Error('witness budget');return f;}
const memo=new Map();
function scan(lo,hi){stat.visits++;const a=new Uint32Array(32),ids=[],keep=[];let r=0;
 for(let z=lo;z;z&=z-1)ids.push(bit(z&-z));for(let z=hi;z;z&=z-1)ids.push(32+bit(z&-z));
 for(const i of ids){let x=cols[i];while(x){const k=bit(x);if(!a[k]){a[k]=x;r++;keep.push(i);break;}x^=a[k];}}
 for(let h=0;h<15;h++){let x=1<<h;while(x){const v=a[bit(x)];if(!v){stat.leaves++;return null;}x^=v;}}
 if(r<=limit){answer=makeWitness(keep);return null;}
 const q=r-15,b=new Uint32Array(17),t=new Uint32Array(17);let nr=0;
 for(const i of ids){let x=cols[i]>>>15,c=0;while(x){const k=bit(x);if(!b[k]){b[k]=x;t[k]=c^(1<<nr++);break;}x^=b[k];c^=t[k];}}
 if(nr!==q)throw Error('quotient rank');
 const xl=new Int32Array(q),xh=new Int32Array(q);
 for(const i of ids){let x=cols[i]>>>15,y=0;while(x){const k=bit(x);x^=b[k];y^=t[k];}for(let z=y;z;z&=z-1){const k=bit(z&-z);if(i<32)xl[k]|=1<<i;else xh[k]|=1<<(i-32);}}
 stat.split++;return {q,xl,xh};
}
function dfs(lo,hi){const prev=memo.get(hi);if(prev?.has(lo)){stat.duplicates++;return;}const node=scan(lo,hi);if(!node)return;
 const {q,xl,xh}=node;let dl=0,dh=0;for(let i=1;i<(1<<q);i++){stat.checks++;const j=bit(i&-i);dl^=xl[j];dh^=xh[j];const a=lo^dl,b=hi^dh;if(pop(a)+pop(b)<limit){stat.small++;continue;}dfs(a,b);if(answer)return;}
 if(prev)prev.add(lo);else if(memo.has(hi))memo.get(hi).add(lo);else memo.set(hi,new Set([lo]));
}
const lo0=-1,hi0=(1<<(cols.length-32))-1,root=scan(lo0,hi0),end=1<<root.q;
const header={version:'p8-53-v1',inputSha,codeSha,poolSha,dim,pool:cols.length,limit,totalRoot:end-1};
const name=`${work}/p8-53-${limit}.json`;
let start=1, dl=0,dh=0;
if(fs.existsSync(name)){const saved=JSON.parse(fs.readFileSync(name,'utf8'));for(const [k,v] of Object.entries(header))if(saved[k]!==v)throw Error('checkpoint mismatch '+k);if(!Number.isInteger(saved.nextRoot)||saved.nextRoot<1||saved.nextRoot>end)throw Error('checkpoint position');if(saved.status!=='RUNNING'){console.log(JSON.stringify(saved));process.exit(0);}start=saved.nextRoot;Object.assign(stat,saved.stats);for(let i=1;i<start;i++){const j=bit(i&-i);dl^=root.xl[j];dh^=root.xh[j];}if(start>1&&(dl!==saved.excludedLo||dh!==saved.excludedHi))throw Error('checkpoint Gray mask');}
function save(status,nextRoot){const obj={...header,status,nextRoot,excludedLo:dl,excludedHi:dh,stats:stat,witness:answer};const tem=name+'.pending';fs.writeFileSync(tem,JSON.stringify(obj,null,2)+'\n');fs.renameSync(tem,name);return obj;}
const chunkOpt=opts.find(s=>s.startsWith('--chunk='));const chunk=chunkOpt?Number(chunkOpt.slice(8)):Infinity;const startAt=Date.now();let logAt=startAt;
for(let i=start;i<end;i++){
 const j=bit(i&-i);dl^=root.xl[j];dh^=root.xh[j];stat.checks++;
 const a=lo0^dl,b=hi0^dh;
 if(pop(a)+pop(b)>=limit)dfs(a,b);else stat.small++;
 if(answer){console.log(JSON.stringify(save('YES',i+1)));process.exit(0);}
 if((i&255)===0||i===start+chunk-1){const st=save('RUNNING',i+1);if(Date.now()-logAt>4000){console.log(JSON.stringify({nextRoot:st.nextRoot,totalRoot:st.totalRoot,checks:stat.checks,ms:Date.now()-startAt}));logAt=Date.now();}if(i===start+chunk-1){console.log(JSON.stringify(st));process.exit(0);}}
}
console.log(JSON.stringify(save('NO',end)));
