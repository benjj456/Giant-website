import fs from 'fs';
import path from 'path';
import xlsx from 'xlsx';

const EXCEL_PATH = 'C:/Users/admin/AccioWork/2026-12-12-11-31-58-855-4faf79cd/product-catalog/2026产品目录参数表.xlsx';
const OUTPUT_PATH = 'C:/Users/admin/AccioWork/2026-11-13-15-24-42-534-12817f75/b2b-sales-workbench/src/data/allProductKnowledge.json';

const wb = xlsx.readFile(EXCEL_PATH);

// 根据英文系列名称映射易于分类和筛选的中文品类
function getCategoryChinese(sheetName, title) {
  const s = (sheetName + ' ' + title).toLowerCase();
  if (s.includes('sliding gate opener') || s.includes('sliding gate motor')) return '平移门开门机';
  if (s.includes('swing gate opener') || s.includes('articulated arm')) return '平开门开门机';
  if (s.includes('boom barrier')) return '智能自动道闸';
  if (s.includes('window opener')) return '电动智能开窗器';
  if (s.includes('control board')) return '智能控制主板';
  if (s.includes('receiver') || s.includes('smart gate receiver') || s.includes('gsm')) return '无线接收器与控制器';
  if (s.includes('remote control') || s.includes('keypad') || s.includes('duplicator')) return '无线遥控器与复制器';
  if (s.includes('photocell') || s.includes('flash lamp') || s.includes('lock') || s.includes('detector') || s.includes('camera') || s.includes('push button') || s.includes('battery') || s.includes('solar')) return '安全传感器与智能配件';
  if (s.includes('hardware') || s.includes('gear rack') || s.includes('wheel') || s.includes('hinge') || s.includes('track') || s.includes('stop') || s.includes('carriage') || s.includes('bracket')) return '大门五金与传动配件';
  if (s.includes('gate') || s.includes('fence')) return '庭院门与护栏套件';
  if (s.includes('parking') || s.includes('anpr')) return '智慧停车管理系统';
  return '门控自动化配件';
}

const productMap = new Map();

wb.SheetNames.forEach(sheetName => {
  if (sheetName === '目录索引') return;
  const ws = wb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(ws, { header: 1 });
  if (!rows || rows.length === 0) return;

  let currentTableTitle = rows[0] && rows[0][0] ? String(rows[0][0]).trim() : sheetName;
  let pageNumber = '';
  if (rows[1] && rows[1][0] && String(rows[1][0]).startsWith('目录页码')) {
    pageNumber = String(rows[1][0]).replace('目录页码:', '').trim();
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    if (row.length === 1 && typeof row[0] === 'string' && !row[0].startsWith('目录页码') && !row[0].startsWith('原目录')) {
      currentTableTitle = row[0].trim();
    }

    if (row[0] && String(row[0]).trim() === '参数') {
      const modelCols = [];
      for (let colIdx = 1; colIdx < row.length; colIdx++) {
        const m = row[colIdx];
        if (m && String(m).trim()) {
          modelCols.push({ colIdx, model: String(m).trim() });
        }
      }

      const paramRows = [];
      for (let j = i + 1; j < rows.length; j++) {
        const pRow = rows[j];
        if (!pRow || pRow.length === 0) break;
        if (pRow[0] && String(pRow[0]).trim() === '参数') break;
        if (pRow.length === 1 && typeof pRow[0] === 'string') break;
        paramRows.push(pRow);
      }

      modelCols.forEach(({ colIdx, model }) => {
        let cleanModel = model.trim();
        // 清理特殊无具体型号但有通用的情况
        if (cleanModel === '(通用)') {
          cleanModel = currentTableTitle + ' (通用)';
        }

        const specs = [];
        paramRows.forEach(pRow => {
          const k = String(pRow[0]).trim();
          const v = pRow[colIdx] !== undefined && pRow[colIdx] !== null ? String(pRow[colIdx]).trim() : '';
          if (k && v) {
            specs.push({ key: k, value: v });
          }
        });

        const category = getCategoryChinese(sheetName, currentTableTitle);

        if (!productMap.has(cleanModel)) {
          productMap.set(cleanModel, {
            model: cleanModel,
            name: currentTableTitle,
            category,
            page: pageNumber,
            specs
          });
        } else {
          // 合并参数
          const exist = productMap.get(cleanModel);
          const existKeys = new Set(exist.specs.map(s => s.key));
          specs.forEach(s => {
            if (!existKeys.has(s.key)) {
              exist.specs.push(s);
            }
          });
        }
      });
    }
  }
});

// 构建最终的产品知识库结构
const finalProductList = [];
let idCounter = 1;

productMap.forEach((item, model) => {
  // 生成卖点列表：将主要参数转化为清晰条目
  const sellingPoints = [];
  item.specs.slice(0, 6).forEach(s => {
    sellingPoints.push(`【${s.key}】: ${s.value}`);
  });
  if (sellingPoints.length === 0) {
    sellingPoints.push(`适用标准工程安装，目录推荐参考型号：${model}`);
  }

  // 生成售后FAQ
  const afterSales = [
    {
      question: `${model} 安装与接线注意事项？`,
      answer: `接线前请核对额定供电电压要求（${item.specs.find(s => s.key.toLowerCase().includes('voltage') || s.key.toLowerCase().includes('power supply'))?.value || '请参考铭牌与技术手册'}），务必在断电状态下接线，接地线需可靠连接防雷击浪涌。`
    },
    {
      question: `${model} 运行异常或行程限位如何排查？`,
      answer: `检查限位开关接线是否牢固，机械硬限位间隙是否正常（建议保留 1.5-2mm 缓冲），主控板指示灯状态正常方可开机对码调试。`
    }
  ];

  // 生成营销话术
  const marketingScripts = [
    {
      title: '外贸客户推荐开场话术',
      content: `Model ${model} is from our flagship ${item.name}. Engineered for durability, high reliability, and certified compliance. Widely exported to European and global markets, supports custom OEM/ODM packaging and branding.`
    },
    {
      title: '规格与参数对比优势说明',
      content: `关于 ${model} 的核心配置：${item.specs.slice(0, 4).map(s => `${s.key}: ${s.value}`).join('; ')}。品质经过严格出厂测试，故障率低，安装维护便捷。`
    }
  ];

  finalProductList.push({
    id: `pk-catalog-${idCounter++}`,
    model: item.model,
    name: `${item.name} (${item.model})`,
    category: item.category,
    catalogPage: item.page,
    specifications: item.specs,
    sellingPoints,
    afterSales,
    marketingScripts,
    images: [],
    documents: []
  });
});

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(finalProductList, null, 2), 'utf-8');
console.log(`✅ 成功生成全量产品目录知识库数据，包含型号数量: ${finalProductList.length}`);
