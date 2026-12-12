import * as XLSX from 'xlsx';
import { todayKey, dateKey } from './workbenchTools';

/**
 * Intelligent Column Mapping for B2B Sales Excel Import
 */
export function parseCustomersExcel(file, codePrefix = 'YXL') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const sheetNames = workbook.SheetNames;
        const allParsedCustomers = [];

        sheetNames.forEach((sheetName) => {
          const worksheet = workbook.Sheets[sheetName];
          const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

          if (!rawRows || rawRows.length < 2) return;

          // Find header row (usually row 0 or row 1)
          let headerRowIndex = 0;
          let headers = [];

          for (let i = 0; i < Math.min(rawRows.length, 5); i++) {
            const row = rawRows[i];
            const hasCommonField = row.some((cell) => {
              const str = String(cell).trim();
              return /编号|姓名|客户|公司|邮箱|电话|whatsapp|微信|产品|金额/i.test(str);
            });
            if (hasCommonField) {
              headerRowIndex = i;
              headers = row.map((cell) => String(cell).trim());
              break;
            }
          }

          if (headers.length === 0) return;

          // Process data rows
          for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
            const row = rawRows[r];
            if (!row || row.every((c) => !String(c).trim())) continue;

            const rowObj = {};
            headers.forEach((h, idx) => {
              if (h) {
                rowObj[h] = row[idx] !== undefined ? String(row[idx]).trim() : '';
              }
            });

            // Map fields intelligently
            const code = findFieldValue(rowObj, ['编号', '客户编号', '客户编码', '编码', 'Code', 'ID', 'No', '序号']) || '';
            const name = findFieldValue(rowObj, ['姓名', '客户姓名', '客户名称', '客户', '联系人', '联系人姓名', 'Name', 'Contact', 'Buyer', '买家', '买家姓名']) || '';
            const company = findFieldValue(rowObj, ['公司名字', '公司名', '公司', '企业名称', '企业', '企业/公司名称', 'Company', 'Company Name', '买家公司']) || (name ? `${name} (个人/待补)` : '未知企业');
            const country = findFieldValue(rowObj, ['国家', '国家/地区', '地区', 'Country', 'Region', '国家地区', '国别']) || '';
            const email = findFieldValue(rowObj, ['邮箱', '电子邮箱', 'Email', 'Mail', 'E-mail', '客户邮箱', '联系邮箱']) || '';
            const phone = findFieldValue(rowObj, ['whatsapp', 'WhatsApp', '微信', '电话', '联系电话', '手机', 'Phone', 'Tel', 'Wechat', 'Mobile', '联系方式', '客户电话']) || '';
            const wechat = findFieldValue(rowObj, ['微信', 'Wechat', 'WeChat ID', '微信号']) || '';
            const productNeeds = findFieldValue(rowObj, ['采购产品', '需求产品', '产品', '需求产品/项目', '需求产品及规格', 'Product', 'Products', '询盘产品', '意向产品', '规格']) || '待补充';
            const rawAmount = findFieldValue(rowObj, ['采购金额', '金额', '预估金额', '商机预估', '预估金额(元)', '金额(元/USD)', 'Amount', 'Price', '成交金额', '订单金额', '报价金额']) || '';
            
            // 跟进情况 / 沟通纪要识别
            const followUpLog = findFieldValue(rowObj, ['跟进情况', '跟进记录', '沟通记录', '跟进纪要', '最新进展', '跟进进展', '沟通进展', 'Follow Up', 'Follow-up', 'Follow-up Notes', 'Progress']) || '';
            const rawNotes = findFieldValue(rowObj, ['备注', '核心备注', '核心备注/业务要点', '核心备注/成交原因', 'Notes', '业务备注', '客户痛点', '需求细节']) || '';
            const reason = findFieldValue(rowObj, ['成交原因', '成交要点', 'Reason', '赢单原因']) || '';
            const rawTier = findFieldValue(rowObj, ['客户分级', '等级', '分级', 'Tier', 'Level']) || '';
            const rawStage = findFieldValue(rowObj, ['当前跟进阶段', '阶段', '跟进阶段', 'Stage', '状态']) || '';
            const rawType = findFieldValue(rowObj, ['客户类型', '类型', 'Type', '列表', '所属列表', '分组']) || '';
            const rawCategory = findFieldValue(rowObj, ['所属列表', '列表分类', '分类', '客户归属', '业务分类', 'Category']) || '';

            // 默认分级与阶段：按工作表名称语义识别，未成交客户不会被打成"成交"
            let tier = 'B';
            let stage = '需求确认';
            let custType = 'POTENTIAL';
            let category = 'POTENTIAL';

            // 识别所属列表分类：POTENTIAL (潜力未成交客户) / BEN (Ben的客户) / OTHER_OLD (其他业务的老客户)
            if (rawCategory) {
              if (/ben|本/i.test(rawCategory)) {
                category = 'BEN';
                custType = 'WON';
              } else if (/其他|老客|老业务|other/i.test(rawCategory)) {
                category = 'OTHER_OLD';
                custType = 'WON';
              } else if (/潜力|未成交|意向|商机/i.test(rawCategory)) {
                category = 'POTENTIAL';
                custType = 'POTENTIAL';
              }
            } else if (sheetName.includes('Ben') || sheetName.includes('ben')) {
              category = 'BEN';
              custType = 'WON';
            } else if (sheetName.includes('其他') || sheetName.includes('老客')) {
              category = 'OTHER_OLD';
              custType = 'WON';
            } else if (sheetName.includes('成交') || /won|closed/i.test(sheetName)) {
              category = 'BEN';
              tier = 'WON';
              stage = '已成交';
              custType = 'WON';
            } else if (sheetName.includes('重点') || sheetName.includes('商机') || /key|opportunity|inquiry|询盘|潜力/i.test(sheetName)) {
              category = 'POTENTIAL';
              tier = 'A';
              stage = '商务谈判';
              custType = 'POTENTIAL';
            }

            if (rawType) {
              if (/成交|老客|WON/i.test(rawType)) {
                custType = 'WON';
                tier = 'WON';
                stage = '已成交';
                if (category === 'POTENTIAL') category = 'BEN';
              } else if (/潜力|意向|未成交|POTENTIAL/i.test(rawType)) {
                custType = 'POTENTIAL';
                category = 'POTENTIAL';
              }
            }

            if (rawTier && custType !== 'WON') {
              if (/S|战略/i.test(rawTier)) tier = 'S';
              else if (/A|重点/i.test(rawTier)) tier = 'A';
              else if (/B|推进/i.test(rawTier)) tier = 'B';
              else if (/C|潜在/i.test(rawTier)) tier = 'C';
              else if (/成交|WON/i.test(rawTier)) {
                tier = 'WON';
                custType = 'WON';
                stage = '已成交';
              }
            }

            if (rawStage) {
              stage = rawStage;
              if (rawStage === '已成交') {
                custType = 'WON';
                tier = 'WON';
              }
            }
            if (custType === 'WON') {
              tier = 'WON';
              stage = '已成交';
            }

            // Build detailed combined notes
            const notesArr = [];
            if (country) notesArr.push(`【国家/地区】${country}`);
            if (code) notesArr.push(`【客户编号】${code}`);
            if (wechat && wechat !== phone) notesArr.push(`【微信号】${wechat}`);
            if (followUpLog) notesArr.push(`【历史跟进记录】${followUpLog}`);
            if (reason) notesArr.push(`【成交原因】${reason}`);
            if (rawNotes) notesArr.push(`【业务备注】${rawNotes}`);

            const combinedNotes = notesArr.join('\n');
            const displayCode = code || `${codePrefix}${String(allParsedCustomers.length + 1).padStart(3, '0')}`;

            // Build initial follow-up logs
            const initialLogs = [];
            if (followUpLog) {
              initialLogs.push({
                id: `log-imp-followup-${Date.now()}-${r}`,
                date: new Date().toLocaleString('zh-CN'),
                content: `【Excel导入跟进情况】${followUpLog}`
              });
            }
            initialLogs.push({
              id: `log-imp-${Date.now()}-${r}`,
              date: new Date().toLocaleString('zh-CN'),
              content: tier === 'WON'
                ? `从Excel台账[${sheetName}]导入成交客户档案。已购产品：${productNeeds}${rawAmount ? `，成交金额：${rawAmount}` : ''}${reason ? `。成交原因：${reason}` : ''}`
                : `从Excel台账[${sheetName}]导入未成交重点客户档案。需求产品：${productNeeds}${rawAmount ? `，预估金额：${rawAmount}` : ''}。当前阶段：${stage}`
            });

            allParsedCustomers.push({
              id: `cust-imp-${displayCode}-${Date.now()}-${r}`,
              code: displayCode,
              name: name || company || `客户 ${displayCode}`,
              company: company,
              country: country,
              category: category,
              type: custType,
              tier: tier,
              phone: phone,
              email: email,
              productNeeds: productNeeds,
              estimatedAmount: estimatedAmount,
              stage: stage,
              lastFollowUp: todayKey(),
              nextFollowUp: dateKey(new Date(Date.now() + 7 * 86400000)),
              notes: combinedNotes,
              sourceSheet: sheetName,
              logs: initialLogs
            });
          }
        });

        resolve({
          sheetNames,
          customers: allParsedCustomers
        });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

function findFieldValue(rowObj, candidates) {
  for (const key of Object.keys(rowObj)) {
    const cleanKey = key.trim().toLowerCase();
    for (const cand of candidates) {
      if (cleanKey === cand.toLowerCase() || cleanKey.includes(cand.toLowerCase())) {
        if (rowObj[key] !== undefined && String(rowObj[key]).trim() !== '') {
          return String(rowObj[key]).trim();
        }
      }
    }
  }
  return '';
}

/**
 * Generate Blank Import Template with Customer Code
 */
export function downloadImportTemplate(codePrefix = 'YXL') {
  const templateData = [
    {
      '客户编号': `${codePrefix}001`,
      '客户类型(选填:成交客户/潜力客户)': '成交客户',
      '客户姓名': 'John Smith',
      '公司名称': 'Example Trading Co.',
      '国家/地区': '美国',
      '客户分级(选填:S/A/B/C/已成交)': '已成交',
      '联系电话(含whatsapp/微信)': '+1 555 000 1111',
      '电子邮箱': 'john@example.com',
      '需求产品/采购产品': '示例：产品A 100台',
      '采购金额(元/USD)': '144USD',
      '跟进阶段(选填)': '已成交',
      '业务备注/成交原因': '示例：价格有竞争力，确认交期后下单'
    },
    {
      '客户编号': `${codePrefix}002`,
      '客户类型(选填:成交客户/潜力客户)': '潜力客户',
      '客户姓名': 'Jane Doe',
      '公司名称': 'Sample Imports Ltd.',
      '国家/地区': '德国',
      '客户分级(选填:S/A/B/C/已成交)': 'B',
      '联系电话(含whatsapp/微信)': '+49 151 000 2222',
      '电子邮箱': 'jane@sample.de',
      '需求产品/采购产品': '示例：产品B 50件（测样中）',
      '采购金额(元/USD)': '207USD',
      '跟进阶段(选填)': '需求确认',
      '业务备注/成交原因': '示例：未成交重点客户，已寄样待反馈'
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateData);
  worksheet['!cols'] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
    { wch: 28 },
    { wch: 14 },
    { wch: 22 },
    { wch: 22 },
    { wch: 24 },
    { wch: 32 },
    { wch: 18 },
    { wch: 16 },
    { wch: 40 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '客户导入模板');
  XLSX.writeFile(workbook, 'B2B客户批量导入标准模板(含客户编码).xlsx');
}
