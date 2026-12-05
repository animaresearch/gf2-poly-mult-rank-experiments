'use strict';
// Independent, deliberately limited ASCII DIMACS + LRAT/RUP checker.
// Copyright (c) 2026 the contributors. MIT; see ../LICENSE.
const fs = require('node:fs');
const crypto = require('node:crypto');
const SHA_CNF = '5a32abdc188d29c7ec11ab6184992812d39b7141a5479237691f52db34ba28ed';
const SHA_PROOF = '1f488353bebf2644f730c1504fb76ccbd35cf3ee7dc635f964d168660ed2be36';
function digest(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function die(s) { throw new Error(s); }
function number(s) { if (!/^-?(0|[1-9][0-9]*)$/.test(s)) die('invalid integer'); const n=Number(s); if (!Number.isSafeInteger(n)) die('integer overflow'); return n; }
function check(cnf, proof) {
  let clauses = new Map(), nvar = -1, declared = -1, pending = [], count = 0;
  for (const raw of cnf.split(/\r?\n/)) {
    const line=raw.trim(); if (!line || line.startsWith('c')) continue;
    if (line.startsWith('p')) { if (nvar !== -1) die('duplicate header'); const h=line.split(/\s+/); if(h.length!==4 || h[0]!=='p' || h[1]!=='cnf') die('bad header'); nvar=number(h[2]); declared=number(h[3]); if(nvar<0 || declared<0) die('bad dimensions'); continue; }
    if(nvar<0) die('missing header');
    for(const tok of line.split(/\s+/)) { const x=number(tok); if(x===0) { clauses.set(++count,pending); pending=[]; } else {if(Math.abs(x)>nvar) die('literal outside header'); pending.push(x);} }
  }
  if(nvar<0 || pending.length || count!==declared) die('invalid clause count or termination');
  let last=count, empty=null, additions=0, deletions=0, lineNo=0;
  for(const raw of proof.split(/\r?\n/)) {
    lineNo++; const line=raw.trim(); if(!line || line.startsWith('c')) continue;
    const t=line.split(/\s+/); const id=number(t[0]); if(id<=0) die('bad id at '+lineNo);
    if(t[1]==='d') { if(id!==last || t.length<3 || t.at(-1)!=='0') die('bad deletion at '+lineNo); for(let i=2;i<t.length-1;i++) {const d=number(t[i]); if(d<=0 || !clauses.delete(d)) die('missing deletion at '+lineNo);} deletions++; continue; }
    if(id<=last) die('addition id not increasing at '+lineNo);
    let i=1, added=[]; for(;i<t.length && t[i]!=='0';i++) {let lit=number(t[i]); if(!lit || Math.abs(lit)>nvar) die('invalid literal at '+lineNo); added.push(lit);}
    if(i===t.length) die('missing clause terminator at '+lineNo); i++;
    let hints=[]; for(;i<t.length && t[i]!=='0';i++) {let h=number(t[i]); if(h<=0) die('unsupported RAT or bad hint at '+lineNo); hints.push(h);}
    if(i!==t.length-1 || t[i]!=='0') die('missing hint terminator at '+lineNo);
    const assignment=new Int8Array(nvar+1); let conflict=false;
    for(const lit of added) {const v=Math.abs(lit), want=lit>0?-1:1; if(assignment[v]===-want) {conflict=true; break;} assignment[v]=want;}
    for(const h of hints) {
      const c=clauses.get(h); if(!c) die('missing hint at '+lineNo);
      if(conflict) continue; // Remaining hints must still name active clauses.
      let open=0, unit=0, satisfied=false;
      for(const lit of c) {const a=assignment[Math.abs(lit)] * Math.sign(lit); if(a===1) {satisfied=true; break;} if(a===0) {open++; unit=lit;}}
      if(satisfied || open>1) die('non-unit hint at '+lineNo);
      if(open===0) {conflict=true; continue;}
      assignment[Math.abs(unit)]=Math.sign(unit);
    }
    if(!conflict) die('no RUP conflict at '+lineNo);
    clauses.set(id,added); last=id; additions++; if(!added.length && empty===null) empty=id;
  }
  if(empty===null) die('no empty clause');
  return {verdict:'ACCEPT',variables:nvar,inputClauses:count,additions,deletions,emptyClauseId:empty};
}
function selfTest() {
  const cnf='p cnf 1 2\n1 0\n-1 0\n';
  function accept(name,proof) { if(check(cnf,proof).verdict!=='ACCEPT') die(name); console.log('PASS '+name+': ACCEPT'); }
  function reject(name,proof) { try {check(cnf,proof);} catch(e) {console.log('PASS '+name+': REJECT ('+e.message+')'); return;} die(name+' unexpectedly accepted'); }
  accept('RUP contradiction','3 0 1 2 0\n');
  accept('active suffix after conflict','3 0 1 2 1 0\n');
  accept('valid deletion','3 -1 0 2 0\n3 d 3 0\n4 0 1 2 0\n');
  reject('missing suffix after conflict','3 0 1 2 9999 0\n');
  reject('invalid suffix token','3 0 1 2 nope 0\n');
  reject('deleted suffix after conflict','3 -1 0 2 0\n3 d 3 0\n4 0 1 2 3 0\n');
  reject('wrong deletion line id','3 d 1 0\n3 0 1 2 0\n');
  reject('unknown deletion','2 d 9999 0\n3 0 1 2 0\n');
  reject('duplicate deletion','2 d 1 1 0\n3 0 1 2 0\n');
  reject('deleted hint','2 d 1 0\n3 0 1 2 0\n');
  console.log('All self-tests passed.');
}
function main() {
  const args=process.argv.slice(2); if(args.length===1 && args[0]==='--self-test') {selfTest(); return;}
  const unbound=args.includes('--unbound'); const files=args.filter(x=>x!=='--unbound');
  if(files.length!==2) die('usage: node check-rup.cjs <cnf> <lrat> [--unbound]');
  const c=fs.readFileSync(files[0]), p=fs.readFileSync(files[1]);
  const ch=digest(c), ph=digest(p);
  if(!unbound && (ch!==SHA_CNF || ph!==SHA_PROOF)) die('certificate hash mismatch');
  const result=check(c.toString('ascii'),p.toString('ascii')); result.cnfSha256=ch; result.lratSha256=ph; result.binding=unbound?'disabled':'both expected hashes';
  console.log(JSON.stringify(result,null,2));
}
if (require.main === module) { try {main();} catch(e) {console.error('REJECT: '+e.message); process.exitCode=1;} }
module.exports = {check};
