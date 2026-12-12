import benCustomers from './benCustomers.json';
import jasCustomers from './jasCustomers.json';

// 三大分类列表定义
export const LIST_CATEGORIES = {
  ALL: { id: 'ALL', label: '全部客户', badge: 'bg-slate-100 text-slate-700 border-slate-300' },
  POTENTIAL: { id: 'POTENTIAL', label: '潜力未成交客户', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  BEN: { id: 'BEN', label: 'Ben的客户', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  OTHER_OLD: { id: 'OTHER_OLD', label: '其他业务的老客户', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
};

// 内置客户名录：88 位 Ben 的客户 + 652 位其他业务老客户 (JAS移交)
const benList = benCustomers.map(c => ({
  ...c,
  type: 'WON',
  category: 'BEN' // 默认归属于 Ben的客户
}));

const jasList = jasCustomers.map(c => ({
  ...c,
  type: 'WON',
  category: 'OTHER_OLD' // 归属于其他业务的老客户
}));

export const INITIAL_CUSTOMERS = [...benList, ...jasList];

// 客户类型：WON=成交客户（已下单交付）/ POTENTIAL=潜力客户（未成交，跟进转化中）
export const CUSTOMER_TYPE_CONFIG = {
  WON: { label: '成交客户', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', desc: '已下单交付的客户，重点做客情维护与复购' },
  POTENTIAL: { label: '潜力客户', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200', desc: '尚未成交的意向客户，按 S/A/B/C 分级推进转化' }
};

// 旧数据迁移与脏数据清洗：无 type 或 category 字段时智能推断归属
export function migrateCustomerType(c) {
  if (!c) return c;
  let estimatedAmount = c.estimatedAmount;
  // 清洗历史遗留的 9 位阿里商机虚假 15 万元预置金额（用户未实际录入金额）
  if (
    typeof c.id === 'string' &&
    c.id.startsWith('cust-key-') &&
    (Number(estimatedAmount) === 150000 || estimatedAmount === '150000')
  ) {
    estimatedAmount = '';
  }
  const isWon = c.type === 'WON' || c.tier === 'WON' || c.stage === '已成交';
  const type = c.type === 'WON' || c.type === 'POTENTIAL' 
    ? c.type 
    : (isWon ? 'WON' : 'POTENTIAL');

  // 三大列表归属推断：POTENTIAL / BEN / OTHER_OLD
  let category = c.category;
  if (!category) {
    if (type === 'POTENTIAL') {
      category = 'POTENTIAL';
    } else {
      // 成交客户默认归属 Ben 的客户
      category = 'BEN';
    }
  }

  return { ...c, estimatedAmount, type, category };
}

// 待办事项改为纯自主新建，默认不预设任何系统自动生成的 mock 数据
export const INITIAL_TASKS = [];

export const SALES_SCRIPTS = [
  {
    id: 's-1',
    category: '初次破冰',
    title: 'B2B 首次电话/微信/WhatsApp触达开场',
    content: 'Hi [Name], this is [Your Name] from [Company Name]. I noticed you are looking for [Product/Category] solutions. We have been a manufacturer/supplier specializing in this field for [X] years, with full certifications and flexible shipping options. Would you be interested in checking our latest product catalog and sample pricing?'
  },
  {
    id: 's-2',
    category: '报价跟进',
    title: '方案/报价单发送后 48 小时回访',
    content: 'Hi [Name], hope you are doing well. Just following up on the quotation and technical datasheet sent previously for [Product Model]. Have you had a chance to review it? Let me know if you need any customization on specs, packaging, or delivery terms.'
  },
  {
    id: 's-3',
    category: '异议处理',
    title: '客户反馈“价格偏高”时的回应策略',
    content: 'Very understandable regarding your budget target. Beyond the unit price, our products stand out in [quality/certification/after-sales], which significantly lowers your total cost of ownership. For a first trial order, I can also offer [sample discount / flexible MOQ] so you can verify the quality before scaling up.'
  },
  {
    id: 's-4',
    category: '催单签约',
    title: '促成合同临门一脚 / 锁单排产',
    content: 'Hi [Name], due to tight production schedules this month, if we can confirm the PI and deposit this week, I will personally guarantee priority allocation and dispatch by [date]. Shall I prepare the final invoice for you today?'
  },
  {
    id: 's-5',
    category: '客情关怀',
    title: '老客户定期问候与复购推荐',
    content: 'Hi [Name], how is the [Product] performing on your side? Hope everything goes smoothly! We recently launched [new model / upgraded version]. Let me know if you need any replacement parts, accessories, or a replenishment quote for your upcoming orders!'
  }
 ];

export const TIER_CONFIG = {
  S: { label: 'S级 · 战略大客户', badge: 'bg-purple-100 text-purple-800 border-purple-200', desc: '百万级以上或行业标杆，极高优先级' },
  A: { label: 'A级 · 重点签约', badge: 'bg-blue-100 text-blue-800 border-blue-200', desc: '意向强烈，30天内有望成交' },
  B: { label: 'B级 · 积极推进', badge: 'bg-amber-100 text-amber-800 border-amber-200', desc: '有明确需求，正在比价或方案确认' },
  C: { label: 'C级 · 潜在培育', badge: 'bg-slate-100 text-slate-700 border-slate-200', desc: '初步接触，需求未明确，需定期触达' },
  WON: { label: '已成交老客户', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', desc: '已交付完成，重点做客情与复购' }
};

export const STAGE_CONFIG = {
  '线索初触达': 'bg-gray-100 text-gray-700',
  '需求确认': 'bg-sky-100 text-sky-800',
  '方案报价': 'bg-amber-100 text-amber-800',
  '商务谈判': 'bg-indigo-100 text-indigo-800',
  '合同签署': 'bg-violet-100 text-violet-800',
  '已成交': 'bg-emerald-100 text-emerald-800',
  '暂时搁置': 'bg-rose-100 text-rose-800'
};
