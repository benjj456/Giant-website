export const FX_URL = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/cny.json';
export const FX_FALLBACK_URL = 'https://latest.currency-api.pages.dev/v1/currencies/cny.json';
export const FX_SOURCE = 'https://github.com/fawazahmed0/currency-api';
export const HOLIDAY_SOURCE = 'https://nagerholidays.com/api';
export const FX_CACHE = 'yxl_reference_rates_v1';

export async function fetchLiveExchangeRates() {
  const sources = [
    FX_URL,
    FX_FALLBACK_URL,
    'https://open.er-api.com/v6/latest/CNY'
  ];

  for (const url of sources) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      
      // jsdelivr / pages.dev format
      if (data && data.cny && typeof data.cny === 'object') {
        const rates = {};
        for (const [k, v] of Object.entries(data.cny)) {
          if (typeof v === 'number' && v > 0) {
            rates[k.toUpperCase()] = v;
          }
        }
        if (rates.USD) {
          return {
            rates,
            updatedAt: data.date ? new Date(data.date).getTime() : Date.now(),
            dateStr: data.date || new Date().toISOString().slice(0, 10),
            source: '实时全球外汇牌价 CDN 节点'
          };
        }
      }

      // open.er-api format
      if (data && data.result === 'success' && data.rates && data.rates.USD) {
        return {
          rates: data.rates,
          updatedAt: data.time_last_update_unix ? data.time_last_update_unix * 1000 : Date.now(),
          dateStr: new Date(data.time_last_update_unix * 1000).toISOString().slice(0, 10),
          source: 'Open Exchange API'
        };
      }
    } catch (e) {
      // try next source
    }
  }
  return null;
}

export function validateRates(data) {
  if (data?.result !== 'success' || data.base_code !== 'CNY' || !Number.isFinite(data.time_last_update_unix) || !Number.isFinite(data.time_next_update_unix) || data.time_next_update_unix <= data.time_last_update_unix || !data.rates || data.rates.CNY !== 1) throw new Error('汇率来源返回的数据不完整');
  const rates = Object.fromEntries(Object.entries(data.rates).filter(([k,v]) => /^[A-Z]{3}$/.test(k) && Number.isFinite(v) && v > 0));
  if (!rates.USD) throw new Error('来源缺少美元汇率');
  return { rates, updatedAt: data.time_last_update_unix * 1000, nextUpdateAt: data.time_next_update_unix * 1000 };
}
export function convertCurrency(amount, from, to, rates) {
  if (amount === '' || !Number.isFinite(Number(amount)) || Number(amount) < 0 || !rates?.[from] || !rates?.[to]) return null;
  return Number(amount) / rates[from] * rates[to];
}
export function calculate(a, operator, b) {
  if (![a,b].every(Number.isFinite)) throw new Error('请输入有效数字');
  if (operator === '÷' && b === 0) throw new Error('不能除以零');
  const value = operator === '+' ? a+b : operator === '−' ? a-b : operator === '×' ? a*b : operator === '÷' ? a/b : NaN;
  if (!Number.isFinite(value)) throw new Error('计算结果超出范围');
  return Number(value.toPrecision(12));
}
// 安全四则运算求值：仅接受数字与 + - * /（含 × ÷ − 符号），支持一元负号，不使用 eval/Function
export function evaluateExpression(raw) {
  const expr = String(raw).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
  if (!expr) throw new Error('请输入算式');
  if (!/^[\d+\-*/.\s]+$/.test(expr)) throw new Error('表达式包含不支持的字符');
  const tokens = expr.match(/\d+(?:\.\d+)?|\.\d+|[+\-*/]/g) || [];
  if (tokens.length === 0) throw new Error('请输入有效数字');
  // 一元负号归一化：在开头或运算符后的 "-" 前面补 0，变成 0 - x
  const flat = [];
  for (const t of tokens) {
    const prev = flat[flat.length - 1];
    const isUnaryMinus = t === '-' && (flat.length === 0 || ['+', '-', '*', '/'].includes(prev));
    if (isUnaryMinus) flat.push('0');
    flat.push(t);
  }
  if (flat.length % 2 === 0) throw new Error('算式不完整');
  // 第一遍：先乘除
  const pass1 = [Number(flat[0])];
  for (let k = 1; k < flat.length; k += 2) {
    const op = flat[k];
    const b = Number(flat[k + 1]);
    if (op === '*') pass1[pass1.length - 1] *= b;
    else if (op === '/') {
      if (b === 0) throw new Error('不能除以零');
      pass1[pass1.length - 1] /= b;
    } else pass1.push(op, b);
  }
  // 第二遍：后加减
  let result = pass1[0];
  for (let k = 1; k < pass1.length; k += 2) {
    const op = pass1[k];
    const b = pass1[k + 1];
    result = op === '+' ? result + b : result - b;
  }
  if (!Number.isFinite(result)) throw new Error('计算结果超出范围');
  return Number(result.toPrecision(12));
}
export function dateKey(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
export function todayKey() { return dateKey(new Date()); }
export function getHolidayUrl(country, year) {
  if (!/^[A-Z]{2}$/.test(country) || !Number.isInteger(year) || year < 1900 || year > 2200) throw new Error('国家或年份无效');
  return `https://nagerholidays.com/api/v4/Holidays/${country}/${year}`;
}
export function normalizeHolidays(data, country, year, sourceUrl) {
  if (!Array.isArray(data)) throw new Error('假日来源格式异常');
  return data.filter(h => typeof h.date === 'string' && h.date.startsWith(`${year}-`) && typeof h.name === 'string' && h.countryCode === country).map((h,i) => ({
    id:`${country}-${h.date}-${i}`, date:h.date.slice(0,10), name:h.name, country,
    national:h.nationalHoliday === true, subdivisions:Array.isArray(h.subdivisionCodes)?h.subdivisionCodes:[],
    types:Array.isArray(h.holidayTypes)?h.holidayTypes:[], sourceUrl,
    tentative:!!(h.isTentative || h.tentativeDate || h.isRoughlyDate || h.roughlyDate),
    verifiedAt:dateKey(new Date())
  }));
}
export async function fetchJson(url) {
  const controller = new AbortController(); const timer = setTimeout(()=>controller.abort(),12000);
  try { const r=await fetch(url,{signal:controller.signal,cache:'no-store'}); if(!r.ok) throw new Error(`数据请求失败（${r.status}）`); return await r.json(); }
  finally { clearTimeout(timer); }
}
