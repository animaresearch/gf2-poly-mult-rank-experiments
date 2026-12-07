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

const qdim=dim-H.length, sz=1<<qdim, need=dim-limit;
const xlo=new Int32Array(qdim),xhi=new Int32Array(qdim);
for(let i=0;i<cols.length;i++){const x=cols[i]>>>15;for(let z=x;z;z&=z-1){const j=bit(z&-z);if(i<32)xlo[j]|=1<<i;else xhi[j]|=1<<(i-32);}}
const alo=new Int32Array(sz),ahi=new Int32Array(sz),allLo=-1,allHi=(1<<(cols.length-32))-1;
for(let f=1;f<sz;f++){const z=f&-f,j=bit(z);alo[f]=alo[f^z]^xlo[j];ahi[f]=ahi[f^z]^xhi[j];}
function spansH(lo,hi,returnRank=false){const ba=new Uint32Array(32);const ids=[];let r=0;
 function ins(i){let a=cols[i];while(a){const j=bit(a);if(!ba[j]){ba[j]=a;r++;ids.push(i);break;}a^=ba[j];}}
 for(let x=lo;x;x&=x-1)ins(bit(x&-x));for(let x=hi;x;x&=x-1)ins(32+bit(x&-x));
 for(let i=0;i<15;i++){let a=1<<i;while(a){const z=ba[bit(a)];if(!z)return null;a^=z;}}return returnRank?{r,ids}:true;
}
const candidate=[];let large=0;
for(let f=1;f<sz;f++){const l=allLo^alo[f],h=allHi^ahi[f];if(pop(l)+pop(h)<limit)continue;large++;if(spansH(l,h))candidate.push(f);}
const needSize=k=>(1<<k)-1;
const mark=Array.from({length:need+1},()=>new Uint8Array(sz));
const st={...stat,nodesByDepth:Array(need+1).fill(0),rankBoundDrops:0,densityDrops:0};
const header={version:'p8-53-dual-v1',inputSha,codeSha,poolSha,dim,pool:cols.length,limit,need,rootNormals:candidate.length,sizeEligibleNormals:large};
console.log(JSON.stringify(header));
const fname=`${work}/p8-53-dual-${limit}.json`;
let start=0;
if(fs.existsSync(fname)){const p=JSON.parse(fs.readFileSync(fname,'utf8'));for(const [k,v] of Object.entries(header))if(p[k]!==v)throw Error('checkpoint mismatch '+k);if(p.status!=='RUNNING'){console.log(JSON.stringify(p));process.exit(0);}start=p.nextRoot;if(!Number.isInteger(start)||start<0||start>candidate.length)throw Error('checkpoint position');Object.assign(st,p.stats);}
function save(nextRoot,status){const x={...header,status,nextRoot,stats:st,witness:answer};const tmp=fname+'.pending';fs.writeFileSync(tmp,JSON.stringify(x,null,2)+'\n');fs.renameSync(tmp,fname);return x;}
let firstAt=Date.now(),lastAt=firstAt;
function enter(lo,hi,f,avail,i,depth){const l=lo&~alo[f],h=hi&~ahi[f],d=depth+1,left=need-d;
 if(pop(l)+pop(h)<limit){st.small++;return;}
 st.visits++;st.nodesByDepth[d]++;
 const s=spansH(l,h,true);if(!s){st.leaves++;return;}
 if(s.r<=limit){answer=makeWitness(s.ids);return;}
 if(left<1)throw Error('rank exceeds codimension bound');
 const pivot=1<<bit(f),after=pivot<<1;
 if((qdim-bit(f)-1)<left){st.rankBoundDrops++;return;}
 const next=[];const m=mark[depth];
 for(let j=i+1;j<avail.length;j++){const g=avail[j];if(g<after||(g&pivot)||!m[g^f])continue;if(pop(l&~alo[g])+pop(h&~ahi[g])<limit)continue;next.push(g);}
 if(next.length<needSize(left)){st.densityDrops++;return;}
 dfs(l,h,next,d);
}
function dfs(lo,hi,a,d){const m=mark[d];for(const g of a)m[g]=1;for(let i=0;i<a.length;i++){if(a.length-i<needSize(need-d)){st.densityDrops++;break;}enter(lo,hi,a[i],a,i,d);if(answer)break;}for(const g of a)m[g]=0;}
for(const f of candidate)mark[0][f]=1;
for(let i=start;i<candidate.length;i++){
 if(candidate.length-i<needSize(need)){st.densityDrops++;break;}
 enter(allLo,allHi,candidate[i],candidate,i,0);
 if(answer){console.log(JSON.stringify(save(i+1,'YES')));process.exit(0);}
 if((i&63)===63){save(i+1,'RUNNING');if(Date.now()-lastAt>4000){lastAt=Date.now();console.log(JSON.stringify({nextRoot:i+1,visits:st.visits,ms:lastAt-firstAt}));}}
}
console.log(JSON.stringify(save(candidate.length,'NO')));
