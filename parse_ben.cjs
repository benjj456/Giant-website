const fs = require('fs');
const XLSX = require('xlsx');

const filePath = 'D:/用户/Desktop/杨晓磊客户/YXL客户/Ben成交客户复盘.xlsx';
const wb = XLSX.readFile(filePath);

const allCustomers = [];

const cleanStr = (val) => String(val !== undefined && val !== null ? val : '').trim();

// Parse "成交客户"
const closedSheet = wb.Sheets['成交客户'];
const rawClosed = XLSX.utils.sheet_to_json(closedSheet, { defval: '' });

rawClosed.forEach((row, idx) => {
  const code = cleanStr(row['编号'] || row['客户编号'] || row['Code']);
  const country = cleanStr(row['国家']);
  const name = cleanStr(row['姓名']);
  const company = cleanStr(row['公司名字'] || row['公司名'] || row['公司']) || (name ? `${name} (个人/待补)` : '未知企业');
  const email = cleanStr(row['邮箱']);
  const phone = cleanStr(row['whatsapp'] || row['微信'] || row['电话']);
  const wechat = cleanStr(row['微信']);
  const productNeeds = cleanStr(row['采购产品'] || row['产品']) || '特种门机及配件';
  const rawAmount = cleanStr(row['采购金额']);
  const notes = cleanStr(row['备注']);
  const reason = cleanStr(row['成交原因']);

  if (!name && !code) return;

  let estimatedAmount = '';
  if (rawAmount) {
    const numMatch = rawAmount.replace(/,/g, '').match(/\d+(\.\d+)?/);
    if (numMatch) {
      estimatedAmount = Number(numMatch[0]);
    }
  }

  const combinedNotesArr = [];
  if (country) combinedNotesArr.push(`【国家/地区】${country}`);
  if (code) combinedNotesArr.push(`【客户编号】${code}`);
  if (wechat && wechat !== phone) combinedNotesArr.push(`【微信号】${wechat}`);
  if (reason) combinedNotesArr.push(`【成交原因】${reason}`);
  if (notes) combinedNotesArr.push(`【业务备注】${notes}`);

  allCustomers.push({
    id: `cust-ben-${code || idx + 1}`,
    code: code || `YXL${String(idx + 1).padStart(3, '0')}`,
    name: name || company || `客户 ${code}`,
    company: company,
    country: country,
    tier: 'WON',
    phone: phone,
    email: email,
    productNeeds: productNeeds,
    estimatedAmount: estimatedAmount,
    stage: '已成交',
    lastFollowUp: '2026-11-13',
    nextFollowUp: '2026-11-20',
    notes: combinedNotesArr.join('\n'),
    logs: [
      {
        id: `log-ben-${idx + 1}`,
        date: '2026-11-13 16:30',
        content: `【历史成交档案】已购产品：${productNeeds}${rawAmount ? `，成交金额：${rawAmount}` : ''}。${reason ? `成交原因：${reason}` : ''} ${notes ? `备注：${notes}` : ''}`
      }
    ]
  });
});

console.log(`Successfully parsed ${allCustomers.length} closed customers.`);

// Parse "重点客户"
if (wb.Sheets['重点客户']) {
  const keySheet = wb.Sheets['重点客户'];
  const rawKey = XLSX.utils.sheet_to_json(keySheet, { defval: '' });
  rawKey.forEach((row, idx) => {
    const country = cleanStr(row['国家']);
    const name = cleanStr(row['姓名']);
    const company = cleanStr(row['公司名'] || row['公司']) || (name ? `${name} (企业)` : '重点客户');
    const phone = cleanStr(row['电话'] || row['whatsapp']);
    const email = cleanStr(row['邮箱']);
    const website = cleanStr(row['网址']);
    const notes = cleanStr(row['备注']);
    const type = cleanStr(row['类型']);

    if (!name && !company) return;

    allCustomers.push({
      id: `cust-key-${idx + 1}`,
      code: `VIP${String(idx + 1).padStart(3, '0')}`,
      name: name || company,
      company: company,
      country: country,
      tier: 'A',
      phone: phone,
      email: email,
      productNeeds: '特种门机及配套系统（重点跟进）',
      estimatedAmount: 150000,
      stage: '商务谈判',
      lastFollowUp: '2026-11-13',
      nextFollowUp: '2026-11-15',
      notes: `【客户类型】${type}\n【国家/地区】${country}\n【网址】${website}\n【重点跟进备忘】${notes}`,
      logs: [
        {
          id: `log-key-${idx + 1}`,
          date: '2026-11-13 16:30',
          content: `【重点客户档案】类型：${type}，国家：${country}。备忘：${notes}`
        }
      ]
    });
  });
}

fs.writeFileSync('src/data/benCustomers.json', JSON.stringify(allCustomers, null, 2), 'utf-8');
console.log('Saved to src/data/benCustomers.json. Total count:', allCustomers.length);
