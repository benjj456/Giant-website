const xlsx = require('xlsx');
const wb = xlsx.readFile('C:/Users/admin/AccioWork/2026-12-12-11-31-58-855-4faf79cd/product-catalog/2026产品目录参数表.xlsx');

const indexWs = wb.Sheets['目录索引'];
const indexData = xlsx.utils.sheet_to_json(indexWs, { header: 1 });
console.log('目录索引记录数:', indexData.length - 1);
indexData.slice(1).forEach((row) => {
  if (!row || !row[1]) return;
  console.log(row[0] + '. [' + row[1] + '] 型号: ' + row[2] + ' (页码: ' + row[3] + ')');
});
