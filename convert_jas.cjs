const fs = require('fs');
const XLSX = require('xlsx');

const filePath = 'D:/用户/Desktop/杨晓磊客户/YXL客户/JAS移交客户记录表(1) (2).xlsx';
if (!fs.existsSync(filePath)) {
  console.error('File not found:', filePath);
  process.exit(1);
}

const buf = fs.readFileSync(filePath);
const wb = XLSX.read(buf, { type: 'buffer' });
const sheet = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

const converted = [];
rows.forEach((r, idx) => {
  const code = String(r['客户代码'] || '').trim();
  const name = String(r['联系人姓名/性别'] || '').trim();
  const company = String(r['公司名'] || '').trim();
  const email = String(r['邮箱'] || '').trim();
  const phone = String(r['客户电话/手机'] || '').trim();
  const country = String(r['国家'] || '').trim();
  const product = String(r['采购产品'] || '').trim();
  const chatTool = String(r['聊天工具'] || '').trim();
  const rawNotes = String(r['备注'] || '').trim();
  const custTypeRaw = String(r['客户类型'] || '').trim();
  const website = String(r['公司网站'] || '').trim();
  const source = String(r['来源'] || '').trim();

  // If completely empty record (no code, no name, no email, no phone, no company)
  if (!code && !name && !company && !email && !phone) return;

  const displayName = name || company || (code ? ('客户 ' + code) : ('移交客户 ' + (idx + 1)));
  const displayCompany = company || (name ? (name + ' (个人/待补)') : 'JAS移交客户');
  const displayCode = code || ('JAS' + String(idx + 1).padStart(3, '0'));

  const notesList = [];
  if (custTypeRaw) notesList.push('【客户类型】' + custTypeRaw);
  if (chatTool) notesList.push('【沟通工具】' + chatTool);
  if (website) notesList.push('【公司网站】' + website);
  if (source) notesList.push('【客户来源】' + source);
  if (rawNotes) notesList.push('【移交备注】' + rawNotes);

  const combinedNotes = notesList.join('\n');

  const logs = [];
  if (rawNotes) {
    logs.push({
      id: 'log-jas-' + Date.now() + '-' + idx,
      date: '2026/12/12 11:20:00',
      content: '【JAS移交记录】' + rawNotes
    });
  }
  logs.push({
    id: 'log-jas-init-' + Date.now() + '-' + idx,
    date: '2026/12/12 11:20:00',
    content: '从《JAS移交客户记录表》批量导入到“其他业务的老客户”列表。' + (product ? ('采购产品: ' + product) : '')
  });

  converted.push({
    id: 'cust-jas-' + displayCode + '-' + idx,
    code: displayCode,
    name: displayName,
    company: displayCompany,
    country: country,
    category: 'OTHER_OLD', // 其他业务的老客户
    type: 'WON', // 移交老客户
    tier: 'WON',
    stage: '已成交',
    phone: phone,
    email: email,
    productNeeds: product || '常规产品采购/待沟通',
    estimatedAmount: '',
    lastFollowUp: '2026-11-15',
    nextFollowUp: '2026-12-20',
    notes: combinedNotes,
    logs: logs
  });
});

console.log('Successfully prepared converted customers:', converted.length);
fs.writeFileSync('src/data/jasCustomers.json', JSON.stringify(converted, null, 2), 'utf8');
console.log('Saved to src/data/jasCustomers.json');
