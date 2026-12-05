'use strict';
const fs=require('fs');const [aFile,bFile,out]=process.argv.slice(2);if(!aFile||!bFile||!out)throw Error('usage: node compare.cjs a.json b.json comparison.json');
const a=JSON.parse(fs.readFileSync(aFile)),b=JSON.parse(fs.readFileSync(bFile));
if(a.status!=='complete'||b.status!=='DONE')throw Error('enumeration incomplete');
const x={n:a.n,r:a.r,term_count:a.term_count,term_set_sha256:a.term_set_sha256,survivors:a.survivor_count};
if(a.n!==b.n||a.r!==b.r||x.term_count!==b.term.count||x.term_set_sha256!==b.term.setSha256||x.survivors!==b.term.survivorsRankEqR)throw Error('implementations disagree');
fs.writeFileSync(out,JSON.stringify(x,null,2)+'\n');
