const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const code=html.slice(html.indexOf('// Application center:'),html.indexOf("$('importBtn').onclick"));
const S={remote:{repo:'fictional/private',branch:'main'},books:[],requests:[],applicationBusy:false,busy:false,noteBusy:false};
const context={S,crypto:globalThis.crypto,enc:new TextEncoder,dec:new TextDecoder,URL,Map,Set,Date,JSON,Array,Number,structuredClone,console,confirm:()=>true,render:()=>{},toast:()=>{},banner:()=>{},norm:v=>String(v??'').toLowerCase(),recordVal:(r,k)=>r[k],get:(r,k)=>r[k],website:r=>r.url,applied:r=>!!r.applied,closedApplication:r=>!!r.closed,dormant:r=>!!r.dormant,isTracker:()=>false,sources:r=>[r],dirtyCount:b=>b.dirty||0,ghPath:x=>x,safeURL:x=>{try{return /^https?:$/.test(new URL(x).protocol)}catch{return false}},requestPath:()=> 'queue',requestMatches:(q,r)=>q.jobId===r.id&&q.employer===r.company&&q.role===r.title,allRecords:()=>[],mergedRecords:x=>x,b64:b=>Buffer.from(b).toString('base64'),fromB64:b=>new Uint8Array(Buffer.from(b,'base64'))};
context.fakeDoc={schemaVersion:1,requests:[]};context.fakeSha='base';context.requestFor=(r,qs=S.requests)=>qs.find(q=>context.requestMatches(q,r)&&q.status!=='submitted');
context.readRequests=async()=>({doc:structuredClone(context.fakeDoc),sha:context.fakeSha});
const pdf=new TextEncoder().encode('%PDF-1.4\nFictional');context.pdf=pdf;
context.github=async(path,opts={})=>{
 if(path.includes('sample.xlsx'))return {sha:'booksha'};
 if(path==='queue'&&opts.method==='PUT'){const b=JSON.parse(opts.body);if(b.sha!==context.fakeSha){let e=new Error('conflict');e.status=409;throw e}context.fakeDoc=JSON.parse(context.dec.decode(context.fromB64(b.content)));context.fakeSha=crypto.randomUUID();return {content:{sha:context.fakeSha}}}
 if(path.includes('application_packets/'))return {encoding:'base64',content:context.b64(pdf)}
 throw Error('Unexpected mock API: '+path)
};
vm.createContext(context);vm.runInContext(code,context);
(async()=>{
 const run=script=>vm.runInContext(script,context);
 await run(`(async()=>{
 const rs=[{id:'X1',company:'Example 1',title:'Role 1',interest:'high interest',url:'https://example.com/1'},{id:'X2',company:'Example 2',title:'Role 2',interest:'would consider',url:'https://example.com/2'}].map(r=>({...r,book:{remote:{path:'workbooks/sample.xlsx',repo:S.remote.repo,sha:'booksha'}},s:{name:'Sample'},row:2}));
 if(acEligible({...rs[0],dormant:true}))throw Error('Dormant job is eligible');
 globalThis.rs=rs;S.books=rs.map(r=>r.book);
 if(defaultMethod(rs[0])!=='A'||defaultMethod(rs[1])!=='C')throw Error('wrong defaults');
 const picks=rs.map(r=>({r,method:defaultMethod(r)}));
 let first=await queueBatch(S.remote,picks);if(first.added!==2)throw Error('queue');
 let again=await queueBatch(S.remote,picks);if(again.added!==0)throw Error('duplicate');
 })()`);
 assert.equal(context.fakeDoc.requests.length,2);
 assert.deepEqual(context.fakeDoc.requests.map(q=>q.method),['A','C']);
 assert(context.fakeDoc.requests.every(q=>!q.submissionAuthorization));
 await run(`(async()=>{
 for(const q of fakeDoc.requests){q.packet={version:'v1',state:'ready',postingUrl:'https://example.com/',changes:[{original:'old',proposed:'new'}],coverLetterChanges:[{original:'before',proposed:'after'}],coverLetter:'Letter',answers:[{id:'start',question:'Start?',answer:'Two weeks',required:true}],pages:[{label:'Page 1',fields:[{question:'Start?',answerId:'start'}],next:'Next'}],unresolved:[],documents:[{kind:'resume',path:'application_packets/'+q.id+'/resume.pdf',filename:'resume.pdf',sha256:await shaHex(pdf)},{kind:'cover_letter',path:'application_packets/'+q.id+'/letter.pdf',filename:'letter.pdf',sha256:await shaHex(pdf)}]};q.status='awaiting approval'}
 S.requests=structuredClone(fakeDoc.requests);
 for(let i=0;i<S.requests.length;i++){
  let q=S.requests[i];if(acReadyReview(q))throw Error('Unchecked changes allowed');
  await acceptChange(q,'Résumé0',true);
  if(acReadyReview(S.requests[i]))throw Error('Letter missing');
  await acceptChange(S.requests[i],'Cover letter0',true);
  let stale=structuredClone(S.requests[i]);stale.packet.coverLetterChanges[0].proposed='different';
  if(allChecked(stale))throw Error('Stale selection');
 }
 for(let q of S.requests){if(packetProblems(q).length)throw Error(packetProblems(q).join(';'));AC.approvals.add(q.id)}
 await approveSelected()
 })()`);
 assert.deepEqual(context.fakeDoc.requests.map(q=>q.status),['ready for manual submission','awaiting submission authorization']);
 assert(context.fakeDoc.requests.every(q=>q.materialApproval?.decision==='approved'&&q.submissionAuthorization===null));
 // A is never eligible for automated authorization, including mixed selection.
 await run(`(async()=>{AC.authorizations.add(S.requests[0].id);await authorizeSelected()})()`);
 assert(context.fakeDoc.requests.every(q=>q.submissionAuthorization===null));
 await run(`(async()=>{AC.authorizations.clear();AC.authorizations.add(S.requests[1].id);await authorizeSelected()})()`);
 assert.equal(context.fakeDoc.requests[1].status,'authorized');
 assert.equal(context.fakeDoc.requests[1].submissionAuthorization.browser,'local Chrome');
 assert.equal(context.fakeDoc.requests[1].submissionAuthorization.cloudFallback,'explicit scoped confirmation required');
 assert(await run('validSubmissionAuthorization(fakeDoc.requests[1])'));
 assert(!await run('validSubmissionAuthorization(fakeDoc.requests[0])'));
 assert(await run(`(async()=>{let q=structuredClone(fakeDoc.requests[1]);q.packet.answers[0].answer='Changed';return !await validSubmissionAuthorization(q)})()`));
 // Stale approval cannot be reused; source version conflicts reject writes.
 await run(`(async()=>{AC.authorizations.clear();AC.authorizations.add(S.requests[1].id);fakeDoc.requests[1].packet.answers[0].answer='Changed';let prev=canonical(fakeDoc);await authorizeSelected();if(canonical(fakeDoc)!==prev)throw Error('stale write')})()`);
 assert(await run(`(async()=>{let q=structuredClone(fakeDoc.requests[0]);q.packet.documents[0].sha256='0'.repeat(64);try{await fetchPacketDocument(S.remote,q,q.packet.documents[0]);return false}catch{return true}})()`));
 assert(await run(`(async()=>{let picks=rs.map(r=>({r,method:defaultMethod(r)}));S.books[0].remote.sha='old';try{await queueBatch(S.remote,picks);return false}catch{return true}})()`));
 console.log('PASS: mixed queue and A/C defaults; no duplicate; exact packet hash and PDF verification; A cannot authorize; C separate authorized approval; stale packet and workbook refusal; Chrome scoped fallback metadata');
})().catch(e=>{console.error(e);process.exitCode=1});
