'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert');
const t=JSON.parse(fs.readFileSync(path.join(__dirname,'..','data','transform10.json')));const cand=t.candidates;assert.equal(cand.length,32);let V=32+32*15,clauses=[];const x=i=>i+1,g=(i,j)=>32+i*15+j+1;
function add(...args){if(args.includes(true))return;let a=args.filter(x=>x!==false),s=new Set(a);for(const v of s)if(s.has(-v))return;clauses.push([...s])}const neg=x=>typeof x==='boolean'?!x:-x;
for(let i=0;i<32;i++)for(let j=0;j<15;j++)add(-g(i,j),x(i));
for(let i=0;i<8;i++)for(let j=i;j<8;j++)for(let k=0;k<15;k++){let ins=[];for(let q=0;q<32;q++)if((cand[q]>>i&1)&&(cand[q]>>j&1))ins.push(g(q,k));let rhs=i+j===k;if(!ins.length){if(rhs)add()}else{let z=ins[0];for(const v of ins.slice(1)){let a=z,b=v,c=++V;add(a,b,-c);add(a,-b,c);add(-a,b,c);add(-a,-b,-c);z=c}add(rhs?z:-z)}}
let prev=Array(27).fill(false);prev[0]=true;for(let i=0;i<32;i++){let next=[true];for(let j=1;j<=26;j++){let a=prev[j],b=x(i),c=prev[j-1],z=++V;add(neg(a),z);add(neg(b),neg(c),z);add(-z,a,b);add(-z,a,c);next.push(z)}prev=next}add(neg(prev[26]));
let output=`p cnf ${V} ${clauses.length}\n`+clauses.map(a=>a.join(' ')+(a.length?' ':'')+'0\n').join('');let hash=crypto.createHash('sha256').update(output).digest('hex');console.log(JSON.stringify({variables:V,clauses:clauses.length,sha256:hash}));assert.equal(hash,'5a32abdc188d29c7ec11ab6184992812d39b7141a5479237691f52db34ba28ed','CNF hash mismatch');if(process.argv[2])fs.writeFileSync(process.argv[2],output,{flag:'wx'});
