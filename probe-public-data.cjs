const fs=require('fs');
(async()=>{
  const urls=['https://nagerholidays.com/api/v4/Holidays/US/2026','https://open.er-api.com/v6/latest/CNY'];
  for(const url of urls){try{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});const d=await r.json();console.log(JSON.stringify({url,status:r.status,cors:r.headers.get('access-control-allow-origin'),count:Array.isArray(d)?d.length:undefined,result:d.result,updated:d.time_last_update_utc,next:d.time_next_update_utc,sample:Array.isArray(d)?d.slice(-3):undefined}));}catch(e){console.log(JSON.stringify({url,error:e.message}));}}
  const t=fs.readFileSync('src/utils/cloudSync.js','utf8');
  console.log(JSON.stringify({security:{hardcodedWorkspacePassword:/const\s+WORKSPACE_PASS\s*=\s*['"][^'"]+['"]/.test(t),automaticSharedSignIn:t.includes('signInWithPassword'),privateCustomersBundled:fs.readFileSync('src/data/mockData.js','utf8').includes('benCustomers.json')}}));
})().catch(console.error);
