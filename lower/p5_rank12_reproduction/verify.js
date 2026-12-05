'use strict';
const fs=require('fs'),crypto=require('crypto');
const [input,out]=process.argv.slice(2);if(!input||!out)throw Error('usage verify_a.js <decomp.json> <out.json>');
const raw=fs.readFileSync(input),d=JSON.parse(raw),n=d.n,r=d.r;
if(!Number.isInteger(n)||n<2||n>15||!Number.isInteger(r)||r<0||!Array.isArray(d.terms)||d.terms.length>r)throw Error('invalid n/r/terms');
let max=(2**n)-1, maxc=(2**(2*n-1))-1;
for(const a of d.terms)if(!Array.isArray(a)||a.length!==3||!a.every(Number.isSafeInteger)||a[0]<=0||a[1]<=0||a[0]>max||a[1]>max||a[2]<0||a[2]>maxc)throw Error('invalid term');
let failures=[],count=0;for(let p=0;p<n;p++)for(let q=0;q<n;q++)for(let h=0;h<2*n-1;h++){let x=0;for(const [u,v,c] of d.terms)x^=((Math.floor(u/2**p)%2)*(Math.floor(v/2**q)%2)*(Math.floor(c/2**h)%2));let expected=+(p+q===h);count++;if(x!==expected)failures.push({p,q,h,actual:x,expected})}
const result={status:failures.length?'FAIL':'PASS',n,r,term_count:d.terms.length,equations_checked:count,failures,input_sha256:crypto.createHash('sha256').update(raw).digest('hex'),verifier_sha256:crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex')};fs.writeFileSync(out,JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
