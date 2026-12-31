// Load test for your own site: node deploy/load-test.mjs https://new.example.com [connections=50] [seconds=30]
// Requests a few pages over and over. Raise the connections step by step and stop when errors or slow answers appear.
const [base,connections='50',seconds='30']=process.argv.slice(2);
if(!base){console.error('Give the site address, e.g. https://new.example.com');process.exit(1);}
const paths=['/','/products','/about','/shop','/support'],end=Date.now()+seconds*1000,times=[],status={},cache={};
await Promise.all(Array.from({length:+connections},async(_,n)=>{
 for(let i=n;Date.now()<end;i++){
  const start=performance.now();let key='error';
  try{const r=await fetch(new URL(paths[i%paths.length],base),{signal:AbortSignal.timeout(15000)});await r.arrayBuffer();key=r.status;const c=r.headers.get('cf-cache-status')??'none';cache[c]=(cache[c]??0)+1;}catch{}
  status[key]=(status[key]??0)+1;times.push(performance.now()-start);
 }
}));
times.sort((a,b)=>a-b);
const at=p=>Math.round(times[Math.floor((times.length-1)*p)]);
console.log({requests:times.length,perSecond:Math.round(times.length/seconds),status,cloudflareCache:cache,medianMs:at(.5),p95Ms:at(.95),p99Ms:at(.99)});
