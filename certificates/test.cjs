'use strict';
// Copyright (c) 2026 the contributors. MIT; see ../LICENSE.
const fs=require('node:fs');
const path=require('node:path');
const {check}=require('./check-rup.cjs');
function reject(name,cnf,proof) { try {check(cnf,proof);} catch(e) {console.log('PASS '+name+': REJECT ('+e.message+')'); return;} throw Error(name+' unexpectedly accepted'); }
const mini='p cnf 1 2\n1 0\n-1 0\n';
if(check(mini,'3 0 1 2 0\n').verdict!=='ACCEPT') throw Error('small positive failed');
console.log('PASS small positive: ACCEPT');
reject('small invalid hint',mini,'3 0 1 1 0\n');
reject('small missing empty clause',mini,'3 1 0 1 0\n');
reject('small unsupported RAT',mini,'3 0 -1 0\n');
const cnf=fs.readFileSync(path.join(__dirname,'t10_k25.cnf'),'ascii');
const proof=fs.readFileSync(path.join(__dirname,'t10_k25.lrat'),'ascii');
const from='75326 0 75317 75321 75314 74552 0', to='75326 0 75317 75321 75314 74551 0';
if(proof.split(from).length!==2) throw Error('expected final proof step not unique');
reject('real proof mutated final hint without hash check',cnf,proof.replace(from,to));
console.log('All tests passed.');
