'use strict';
const path=require('path');
for(const file of ['verify.js','triple-invariant.js','enumerate.js','make-cnf.js']){process.argv=[process.execPath,path.join(__dirname,file)];require('./'+file);if(process.exitCode)throw Error('Failed: '+file)}
console.log('Automatic offline tests passed');
