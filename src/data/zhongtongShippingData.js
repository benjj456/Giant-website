// 2025中通快运（巨将）大客户运费标准与计算引擎（含税9个点）
// 来源：中通运费快捷计算器_双币种.xlsx

export const ZHONGTONG_RATES_DEFAULT = [
  { province: '福建', basePrice: 20, under500: 0.50, over500: 0.45, timeframe: '1-2天', note: '' },
  { province: '广东', basePrice: 25, under500: 0.65, over500: 0.58, timeframe: '1-2天', note: '' },
  { province: '浙江', basePrice: 25, under500: 0.65, over500: 0.58, timeframe: '1-2天', note: '' },
  { province: '上海', basePrice: 25, under500: 0.65, over500: 0.58, timeframe: '1-2天', note: '' },
  { province: '江苏', basePrice: 25, under500: 0.70, over500: 0.65, timeframe: '1-2天', note: '' },
  { province: '安徽', basePrice: 25, under500: 0.78, over500: 0.70, timeframe: '1-2天', note: '' },
  { province: '江西', basePrice: 25, under500: 0.78, over500: 0.70, timeframe: '1-2天', note: '' },
  { province: '湖南', basePrice: 28, under500: 0.80, over500: 0.75, timeframe: '1-2天', note: '' },
  { province: '湖北', basePrice: 28, under500: 0.80, over500: 0.75, timeframe: '1-2天', note: '' },
  { province: '河南', basePrice: 28, under500: 0.90, over500: 0.85, timeframe: '2-3天', note: '' },
  { province: '山东', basePrice: 30, under500: 1.00, over500: 0.90, timeframe: '2-3天', note: '' },
  { province: '广西', basePrice: 30, under500: 1.10, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '河北', basePrice: 30, under500: 1.13, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '天津', basePrice: 30, under500: 1.13, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '四川', basePrice: 33, under500: 1.13, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '重庆', basePrice: 33, under500: 1.15, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '北京', basePrice: 33, under500: 1.15, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '陕西', basePrice: 35, under500: 1.15, over500: 1.00, timeframe: '2-3天', note: '' },
  { province: '贵州', basePrice: 35, under500: 1.25, over500: 1.10, timeframe: '2-3天', note: '' },
  { province: '山西', basePrice: 35, under500: 1.25, over500: 1.10, timeframe: '2-3天', note: '' },
  { province: '辽宁', basePrice: 35, under500: 1.35, over500: 1.20, timeframe: '3-4天', note: '' },
  { province: '吉林', basePrice: 37, under500: 1.35, over500: 1.20, timeframe: '3-4天', note: '' },
  { province: '云南', basePrice: 37, under500: 1.35, over500: 1.20, timeframe: '3-4天', note: '' },
  { province: '海南', basePrice: 40, under500: 1.45, over500: 1.40, timeframe: '3-4天', note: '' },
  { province: '内蒙古/甘肃/宁夏', aliases: ['内蒙古', '甘肃', '宁夏', '内蒙'], basePrice: 60, under500: 1.55, over500: 1.40, timeframe: '4-5天', note: '三地共用一档价格' },
  { province: '青海', basePrice: 60, under500: 1.55, over500: 1.40, timeframe: '4-5天', note: '' },
  { province: '黑龙江', basePrice: 60, under500: 1.55, over500: 1.40, timeframe: '4-5天', note: '' },
  { province: '新疆', basePrice: 60, under500: 2.20, over500: 2.00, timeframe: '5-7天', note: '' },
  { province: '西藏', basePrice: 50, under500: null, over500: null, timeframe: '5-7天', note: '500公斤以内及以上单价均需咨询' },
  { province: '香港', basePrice: 50, under500: null, over500: null, timeframe: '5-7天', note: '500公斤以内及以上单价均需咨询' },
];

export const ZHONGTONG_RATES = ZHONGTONG_RATES_DEFAULT;

const STORAGE_KEY = 'yxl_zhongtong_rates_v2';

export function getSavedZhongtongRates() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return ZHONGTONG_RATES_DEFAULT;
}

export function saveZhongtongRates(rates) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rates));
  } catch (e) {}
}

export function resetZhongtongRates() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  return ZHONGTONG_RATES_DEFAULT;
}

// 省份快速选择列表（解构内蒙古、甘肃、宁夏为单独选项，方便业务员直接点选）
export const PROVINCE_OPTIONS = [
  '广东', '浙江', '上海', '江苏', '福建', '山东', '北京', '天津', '河北', '河南',
  '湖北', '湖南', '安徽', '江西', '四川', '重庆', '陕西', '广西', '辽宁', '吉林',
  '黑龙江', '云南', '贵州', '山西', '海南', '内蒙古', '甘肃', '宁夏', '青海', '新疆', '西藏', '香港'
];

export function findProvinceRate(inputName, customRates = null) {
  if (!inputName) return null;
  const clean = String(inputName).trim().replace(/省|市|维吾尔自治区|壮族自治区|回族自治区|自治区|特别行政区/g, '');
  const ratesList = (customRates && Array.isArray(customRates) && customRates.length > 0) 
    ? customRates 
    : getSavedZhongtongRates();
  
  for (const r of ratesList) {
    if (r.province === clean || r.province.includes(clean)) return r;
    if (r.aliases && r.aliases.some(a => a === clean || a.includes(clean))) return r;
  }
  return null;
}

export function calculateZhongtongShipping({
  province,
  weightKg,
  exchangeRate = 6.0,
  address = '',
  customRates = null
}) {
  const w = parseFloat(weightKg);
  if (isNaN(w) || w <= 0) {
    return {
      statusText: '请输入有效重量',
      applicableUnitPrice: '-',
      basePriceText: '-',
      byWeightAmountText: '-',
      totalRmbText: '-',
      totalUsdText: '-',
      timeframe: '-',
      note: '请输入货物重量（kg）进行核算',
      rule: '输入收货省份和重量后自动计算',
      isSpecial: false,
      rawRmb: null,
      rawUsd: null
    };
  }

  const rate = findProvinceRate(province, customRates);
  if (!rate) {
    return {
      statusText: '请选择省份',
      applicableUnitPrice: '-',
      basePriceText: '-',
      byWeightAmountText: '-',
      totalRmbText: '-',
      totalUsdText: '-',
      timeframe: '-',
      note: '未找到匹配的省份计费标准',
      rule: '请从省份列表中选择',
      isSpecial: false,
      rawRmb: null,
      rawUsd: null
    };
  }

  const isConsult = rate.province === '西藏' || rate.province === '香港' || rate.under500 === null;

  // 1. 重量 >= 1000 kg（1吨及以上）
  if (w >= 1000) {
    if (isConsult) {
      return {
        statusText: '需咨询一吨以上一口价',
        applicableUnitPrice: '一口价',
        basePriceText: `${rate.basePrice} 元`,
        byWeightAmountText: '需咨询一口价',
        totalRmbText: '请咨询',
        totalRmbValue: null,
        totalUsdText: '请咨询',
        totalUsdValue: null,
        timeframe: rate.timeframe,
        note: rate.note || '1吨以上请按中通一口价报价',
        rule: '1吨以上按中通一口价；西藏、香港需直接咨询中通网点',
        isSpecial: true,
        rawRmb: null,
        rawUsd: null,
        matchedProvince: rate.province
      };
    }
    return {
      statusText: '一吨以上：请按中通一口价报价',
      applicableUnitPrice: '一口价',
      basePriceText: `${rate.basePrice} 元`,
      byWeightAmountText: '一口价',
      totalRmbText: '请按中通一口价报价',
      totalRmbValue: null,
      totalUsdText: '请按中通一口价报价',
      totalUsdValue: null,
      timeframe: rate.timeframe,
      note: rate.note || '1吨以上不按单价自动计算，需向中通快运询价获取大宗一口价',
      rule: '重量 ≥ 1000 kg，触发大宗货物中通一口价规则',
      isSpecial: true,
      rawRmb: null,
      rawUsd: null,
      matchedProvince: rate.province
    };
  }

  // 2. 西藏 / 香港 (小于1000kg)
  if (isConsult) {
    return {
      statusText: '需咨询单价',
      applicableUnitPrice: '咨询',
      basePriceText: `${rate.basePrice} 元`,
      byWeightAmountText: '咨询',
      totalRmbText: '请咨询',
      totalRmbValue: null,
      totalUsdText: '请咨询',
      totalUsdValue: null,
      timeframe: rate.timeframe,
      note: rate.note || '500公斤以内及以上单价均需咨询',
      rule: '西藏、香港派送成本特殊，需人工向当地中通快运网点咨询报价',
      isSpecial: true,
      rawRmb: null,
      rawUsd: null,
      matchedProvince: rate.province
    };
  }

  // 3. 正常阶梯计费（小于1000kg）
  const unitPrice = w <= 500 ? rate.under500 : rate.over500;
  const byWeight = Number((w * unitPrice).toFixed(2));
  const basePrice = rate.basePrice;
  const finalRmb = Math.max(basePrice, byWeight);
  const isBasePrice = finalRmb === basePrice;
  const statusText = isBasePrice ? '按起步价计费' : '按重量计费';

  const fx = parseFloat(exchangeRate) > 0 ? parseFloat(exchangeRate) : 6.0;
  const finalUsd = Number((finalRmb / fx).toFixed(2));

  return {
    statusText,
    applicableUnitPrice: `${unitPrice} 元/kg`,
    unitPriceValue: unitPrice,
    basePriceText: `${basePrice} 元`,
    basePriceValue: basePrice,
    byWeightAmountText: `${byWeight.toFixed(2)} 元`,
    byWeightAmountValue: byWeight,
    totalRmbText: `${finalRmb.toFixed(2)} 元`,
    totalRmbValue: finalRmb,
    totalUsdText: `${finalUsd.toFixed(2)} USD`,
    totalUsdValue: finalUsd,
    timeframe: rate.timeframe,
    note: rate.note || '',
    rule: isBasePrice 
      ? `按重量计算金额 (${byWeight.toFixed(2)}元) 未超过起步价 (${basePrice}元)，收取起步价`
      : `按重量计算金额 (${byWeight.toFixed(2)}元) 超过起步价 (${basePrice}元)，按重量计算，不额外加起步价`,
    isSpecial: false,
    rawRmb: finalRmb,
    rawUsd: finalUsd,
    matchedProvince: rate.province
  };
}
