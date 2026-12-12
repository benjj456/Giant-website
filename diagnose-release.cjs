const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
(async () => {
  for (const p of ['src/main.jsx','src/App.jsx','src/components/Navbar.jsx','dist/index.html']) {
    const text = fs.readFileSync(path.join(__dirname,p),'utf8');
    console.log(JSON.stringify({file:p,size:text.length,sha:crypto.createHash('sha256').update(text).digest('hex'),calendar:text.includes('LeftSidebarCalendar'),calculator:text.includes('CalculatorModal'),scripts:p.endsWith('.html')?text.match(/(?:src|href)="[^"]+"/g):undefined}));
  }
  const res = await fetch('https://yxl1121st.site.accio.ai', {cache:'no-store',signal:AbortSignal.timeout(20000)});
  const html = await res.text();
  console.log(JSON.stringify({url:res.url,status:res.status,headers:Object.fromEntries(res.headers),html}));
  const script = html.match(/<script[^>]*src="([^"]+)"/);
  if(script) {
    const url = new URL(script[1],res.url).href;
    const r=await fetch(url,{signal:AbortSignal.timeout(20000)}); const t=await r.text();
    console.log(JSON.stringify({bundle:url,status:r.status,bytes:t.length,calendar:t.includes('全球外贸节日日历'),calculator:t.includes('便捷计算器'),fx:t.includes('汇率看板')}));
  }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
