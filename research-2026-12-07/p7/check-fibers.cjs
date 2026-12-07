'use strict';
const fs=require('node:fs');
const raw=fs.readFileSync(process.argv[2],'utf8');
const expected='23d4dbece17680dab50cc59960577ea0fe0d89b0b121f41d657e5ca1a17d6144';
if(require('node:crypto').createHash('sha256').update(fs.readFileSync(process.argv[2])).digest('hex')!==expected)throw Error('External input hash mismatch');
const [header,...lines]=raw.trim().split(/\r?\n/);
const terms=lines.map(l=>l.trim().split(/\s+/));
if(header.trim().split(/\s+/).join(',')!=='7,22'||terms.length!==22)throw Error('witness format');
const pivot=e=>e.toString(2).length-1;
const red=(e,b)=>{while(e){const v=b.get(pivot(e));if(v===undefined)return e;e^=v;}return e;};
const ins=(e,b)=>{e=red(e,b);if(!e)return false;b.set(pivot(e),e);return true;};
const rk=a=>{const b=new Map();for(const e of a)ins(e,b);return b.size;};
const H=Array(13).fill(0n),anchor=Array(13).fill(0n);
for(let i=0;i<7;i++)for(let j=0;j<7;j++){const z=1n<<BigInt(7*i+j);H[i+j]|=z;if(!anchor[i+j])anchor[i+j]=z;}
const pi=e=>{for(let k=0;k<13;k++)if(e&anchor[k])e^=H[k];return e;};
const outer=(u,v)=>{let a=0n;for(let i=0;i<7;i++)if(u&(1<<i))a|=BigInt(v)<<BigInt(7*i);return a;};
let errors=0;
for(let i=0;i<7;i++)for(let j=0;j<7;j++)for(let k=0;k<13;k++){let e=0;for(const [a,b,c] of terms)e^=(Number(a[i])&Number(b[j])&Number(c[k]));errors+=Number(e!==Number(k===i+j));}
if(errors)throw Error('witness identity failed');
const F=new Map();let n=0;
for(let u=1;u<128;u++)for(let v=1;v<128;v++){const x=outer(u,v),q=pi(x);n++;if(!F.has(q))F.set(q,[]);F.get(q).push(x);}
const L=F.get(0n).slice(),D=new Set(),cardinal={};let pairCount=0;
for(const [q,X] of F){if(q)cardinal[X.length]=(cardinal[X.length]??0)+1;for(let i=0;i<X.length;i++)for(let j=0;j<i;j++){D.add(X[i]^X[j]);pairCount++;}}
L.push(...D);if(L.some(h=>pi(h)!==0n))throw Error('non-H difference');
const hRank=h=>rk(Array.from({length:7},(_,i)=>(h>>BigInt(7*i))&127n));
const byRank=Array(8).fill(0),low=[];
for(let m=0;m<8192;m++){let h=0n;for(let k=0;k<13;k++)if(m&(1<<k))h^=H[k];const j=hRank(h);byRank[j]++;if(j<=2)low.push(h);}
function stats(Q){const values=[...Q].filter(q=>q&&F.has(q));const delta=F.get(0n).slice(),all=delta.slice();for(const q of values){const X=F.get(q);all.push(...X);for(let i=1;i<X.length;i++)delta.push(X[0]^X[i]);}const d=rk(Q),qrank=rk(values),dLocal=rk(delta);return {d,qrank,t:values.length,dLocal,upperH:Math.min(13,dLocal+values.length-qrank),exactH:rk(all)-qrank,rankAll:rk(all)};}
const readbits=s=>[...s].reduce((v,b,i)=>v+(Number(b)<<i),0);
const qb=new Map();for(const [a,b] of terms)ins(pi(outer(readbits(a),readbits(b))),qb);
const Q=[0n];for(const e of qb.values())Q.push(...Q.map(x=>x^e));
const witness=stats(Q);if(witness.d!==9||witness.exactH!==13||witness.rankAll!==22)throw Error('positive control rank');
const parity=x=>{let v=0;while(x){v^=1;x&=x-1;}return v;};
const hC={total:0,rejected:0,exactNegative:0,maxExactH:0,notSpannedByProjectedPoints:0};
for(let m=1;m<Q.length;m++){const st=stats(Q.filter((q,c)=>!parity(c&m)));hC.total++;hC.rejected+=+(st.upperH<13);hC.exactNegative+=+(st.exactH<13);hC.maxExactH=Math.max(hC.maxExactH,st.exactH);hC.notSpannedByProjectedPoints+=+(st.qrank!==st.d);}
console.log(JSON.stringify({rankOne:n,nonzeroFibers:F.size-1,nonzeroFiberSizes:cardinal,zeroFiber:F.get(0n).length,allEqualProjectionPairs:pairCount,distinctPairDifferences:D.size,withinFiberSpanRank:rk(L),hankelRankHistogram:byRank,rankAtMostTwoHankelSpan:rk(low),witnessIdentity:{pairs:49,bits:637,errors},witness,hyperplanesOfWitnessOnly:hC},null,2));
