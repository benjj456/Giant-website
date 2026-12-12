import * as XLSX from 'xlsx';
import { TIER_CONFIG } from '../data/mockData';

export function exportCustomersToExcel(customers, codePrefix = 'YXL', filename = 'B2B客户名录与跟进台账.xlsx') {
  if (!customers || customers.length === 0) {
    alert('暂无客户数据可导出！');
    return;
  }

  // Format data for Excel worksheet
  const excelData = customers.map((c, index) => {
    const tierLabel = TIER_CONFIG[c.tier]?.label || c.tier;
    const latestLog = c.logs && c.logs.length > 0 ? `[${c.logs[0].date}] ${c.logs[0].content}` : '暂无跟进记录';

    const typeLabel = c.type === 'WON' ? '成交客户' : (c.type === 'POTENTIAL' ? '潜力客户' : (c.tier === 'WON' || c.stage === '已成交' ? '成交客户' : '潜力客户'));

    return {
      '序号': index + 1,
      '客户编号': c.code || `${codePrefix}${String(index + 1).padStart(3, '0')}`,
      '客户类型': typeLabel,
      '客户姓名': c.name,
      '企业/公司名称': c.company,
      '国家/地区': c.country || '',
      '客户分级': tierLabel,
      '采购/需求产品': c.productNeeds,
      '金额(元/USD)': c.estimatedAmount ? c.estimatedAmount : '面议',
      '当前跟进阶段': c.stage,
      '联系电话/WhatsApp': c.phone,
      '电子邮箱': c.email,
      '上次跟进日期': c.lastFollowUp || '未记录',
      '下次计划跟进': c.nextFollowUp || '未设置',
      '最新沟通纪要': latestLog,
      '核心备注/成交原因': c.notes || ''
    };
  });

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(excelData);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 6 },  // 序号
    { wch: 12 }, // 客户编号
    { wch: 10 }, // 客户类型
    { wch: 16 }, // 客户姓名
    { wch: 28 }, // 企业名称
    { wch: 12 }, // 国家
    { wch: 16 }, // 客户分级
    { wch: 35 }, // 采购产品
    { wch: 14 }, // 金额
    { wch: 14 }, // 跟进阶段
    { wch: 18 }, // 联系电话
    { wch: 25 }, // 电子邮箱
    { wch: 14 }, // 上次跟进
    { wch: 14 }, // 下次计划
    { wch: 45 }, // 最新沟通纪要
    { wch: 35 }  // 核心备注
  ];

  // Create workbook and append worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '客户台账');

  // Trigger file download
  XLSX.writeFile(workbook, filename);
}

export function exportTasksToExcel(tasks, filename = 'B2B日常待办与日程提醒.xlsx') {
  if (!tasks || tasks.length === 0) {
    alert('暂无待办数据可导出！');
    return;
  }

  const priorityMap = {
    urgent: '🔴 紧急必办',
    high: '🟡 重要推进',
    normal: '🟢 常规跟进',
    low: '⚪ 备忘琐事'
  };

  const excelData = tasks.map((t, index) => ({
    '序号': index + 1,
    '待办事项': t.title,
    '优先级': priorityMap[t.priority] || t.priority,
    '分类': t.category || '综合',
    '关联客户': t.customerName || '内部事项',
    '截止日期': t.dueDate,
    '截止时间': t.dueTime,
    '完成状态': t.completed ? '已完成' : '待处理'
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 40 },
    { wch: 14 },
    { wch: 12 },
    { wch: 22 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '待办清单');
  XLSX.writeFile(workbook, filename);
}

/**
 * Full JSON Backup Export for cross-browser synchronization
 */
export function exportDataBackup(customers, tasks) {
  const backup = {
    version: '1.0',
    exportTime: new Date().toISOString(),
    customers,
    tasks
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `B2B销售工作台_完整数据备份_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
