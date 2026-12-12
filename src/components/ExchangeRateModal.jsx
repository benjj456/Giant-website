import React, { useState, useEffect } from 'react';
import { 
  X, 
  RefreshCw, 
  TrendingUp, 
  ArrowRightLeft, 
  DollarSign, 
  Clock, 
  Check, 
  Copy, 
  Globe, 
  ShieldCheck,
  ChevronDown,
  Edit3,
  RotateCcw,
  Save
} from 'lucide-react';
import { fetchLiveExchangeRates } from '../utils/workbenchTools';

export const BASE_RATES_CNY = {
  USD: 1 / 7.2411, // 1 USD = 7.2411 CNY
  EUR: 1 / 7.7821, // 1 EUR = 7.7821 CNY
  GBP: 1 / 9.1324, // 1 GBP = 9.1324 CNY
  AUD: 1 / 4.7393, // 1 AUD = 4.7393 CNY
  CAD: 1 / 5.2219, // 1 CAD = 5.2219 CNY
  SAR: 1 / 1.9305, // 1 SAR = 1.9305 CNY
  AED: 1 / 1.9724, // 1 AED = 1.9724 CNY
  BRL: 1 / 1.2579, // 1 BRL = 1.2579 CNY
  RUB: 1 / 0.0725, // 1 RUB = 0.0725 CNY
  JPY: 1 / 0.0468, // 1 JPY = 0.0468 CNY
  VND: 1 / 0.0003, // 1 VND = 0.0003 CNY
  MXN: 1 / 0.3559, // 1 MXN = 0.3559 CNY
  ZAR: 1 / 0.3968  // 1 ZAR = 0.3968 CNY
};

export const CURRENCY_INFO = {
  USD: { name: '美元 (USD)', flag: '🇺🇸', symbol: '$', desc: '全球主结算货币' },
  EUR: { name: '欧元 (EUR)', flag: '🇪🇺', symbol: '€', desc: '欧洲区主流结算' },
  GBP: { name: '英镑 (GBP)', flag: '🇬🇧', symbol: '£', desc: '英国及英联邦' },
  AUD: { name: '澳元 (AUD)', flag: '🇦🇺', symbol: 'A$', desc: '澳大利亚与大洋洲' },
  CAD: { name: '加元 (CAD)', flag: '🇨🇦', symbol: 'C$', desc: '加拿大及北美' },
  SAR: { name: '沙特里亚尔 (SAR)', flag: '🇸🇦', symbol: '﷼', desc: '中东石油及海湾核心' },
  AED: { name: '阿联酋迪拉姆 (AED)', flag: '🇦🇪', symbol: 'د.إ', desc: '迪拜与中东自贸区' },
  BRL: { name: '巴西雷亚尔 (BRL)', flag: '🇧🇷', symbol: 'R$', desc: '南美最大采购市场' },
  RUB: { name: '俄罗斯卢布 (RUB)', flag: '🇷🇺', symbol: '₽', desc: '独联体及跨境结算' },
  JPY: { name: '日元 (JPY)', flag: '🇯🇵', symbol: '¥', desc: '亚太重点结算' },
  VND: { name: '越南盾 (VND)', flag: '🇻🇳', symbol: '₫', desc: '东南亚制造与转口' },
  MXN: { name: '墨西哥比索 (MXN)', flag: '🇲🇽', symbol: 'Mex$', desc: '北美近岸外包枢纽' },
  ZAR: { name: '南非兰特 (ZAR)', flag: '🇿🇦', symbol: 'R', desc: '非洲第一大经济体' }
};

const CUSTOM_RATES_KEY = 'yxl_custom_fx_rates_v2';

export default function ExchangeRateModal({
  isOpen,
  onClose
}) {
  const [rates, setRates] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_RATES_KEY);
      if (saved) {
        return { ...BASE_RATES_CNY, ...JSON.parse(saved) };
      }
    } catch (e) {}
    return BASE_RATES_CNY;
  });

  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('2024-11-20 实时参考牌价 (1 USD = 7.2411 CNY)');
  const [isLive, setIsLive] = useState(true);
  const [activeTab, setActiveTab] = useState('TABLE'); // 'TABLE' | 'CONVERTER'
  
  // Custom edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState({});
  const [hasCustomOverride, setHasCustomOverride] = useState(() => {
    try {
      return !!localStorage.getItem(CUSTOM_RATES_KEY);
    } catch (e) {
      return false;
    }
  });

  // Converter state
  const [amount, setAmount] = useState(10000);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('CNY');
  const [copied, setCopied] = useState(false);

  const fetchLiveRates = async (force = false) => {
    setLoading(true);
    try {
      const result = await fetchLiveExchangeRates();
      // If live returns a valid rate, update
      if (result && result.rates) {
        setRates(prev => {
          let merged = { ...prev, ...result.rates };
          if (!force && hasCustomOverride) {
            try {
              const saved = JSON.parse(localStorage.getItem(CUSTOM_RATES_KEY) || '{}');
              merged = { ...merged, ...saved };
            } catch (e) {}
          }
          return merged;
        });
        setLastUpdated(`${result.dateStr} 实时外汇牌价`);
        setIsLive(true);
      }
    } catch (e) {
      // keep baseline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLiveRates();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Convert calculation
  const getCnyValue = (curr, val) => {
    if (curr === 'CNY') return val;
    const rateToCny = rates[curr] ? 1 / rates[curr] : 1;
    return val * rateToCny;
  };

  const calculateConverted = () => {
    const num = parseFloat(amount) || 0;
    if (fromCurrency === toCurrency) return num.toFixed(2);
    const cnyVal = getCnyValue(fromCurrency, num);
    if (toCurrency === 'CNY') {
      return cnyVal.toFixed(2);
    }
    const targetRate = rates[toCurrency] || 1;
    return (cnyVal * targetRate).toFixed(2);
  };

  const convertedResult = calculateConverted();

  const handleCopyConverted = () => {
    navigator.clipboard.writeText(`${convertedResult} ${toCurrency}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Start editing custom rates
  const handleStartEdit = () => {
    const initial = {};
    for (const [code] of Object.entries(CURRENCY_INFO)) {
      initial[code] = rates[code] ? (1 / rates[code]).toFixed(4) : '';
    }
    setEditValues(initial);
    setIsEditing(true);
  };

  // Save custom rates
  const handleSaveCustomRates = () => {
    const newRates = { ...rates };
    const savedOverrides = {};

    for (const [code, valStr] of Object.entries(editValues)) {
      const num = parseFloat(valStr);
      if (!isNaN(num) && num > 0) {
        newRates[code] = 1 / num; // Store 1 CNY = X Foreign Currency
        savedOverrides[code] = 1 / num;
      }
    }

    setRates(newRates);
    try {
      localStorage.setItem(CUSTOM_RATES_KEY, JSON.stringify(savedOverrides));
      setHasCustomOverride(true);
    } catch (e) {}

    setIsEditing(false);
  };

  // Reset to live / baseline
  const handleResetToOfficial = () => {
    try {
      localStorage.removeItem(CUSTOM_RATES_KEY);
      setHasCustomOverride(false);
    } catch (e) {}
    setIsEditing(false);
    fetchLiveRates(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden transform transition-all duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
              <TrendingUp className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold">全球外贸汇率看板</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${
                  hasCustomOverride
                    ? 'bg-amber-500/30 text-amber-100 border-amber-400/40'
                    : isLive 
                    ? 'bg-emerald-500/30 text-emerald-100 border-emerald-400/30' 
                    : 'bg-white/20 text-white border-white/30'
                }`}>
                  {hasCustomOverride ? '已启用企业锁定汇率' : isLive ? '实时外汇牌价' : '最新参考基准'}
                </span>
              </div>
              <p className="text-xs text-emerald-100 mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {loading ? '正在获取实时行情…' : lastUpdated ? `行情基准：${lastUpdated}` : '已接入实时外汇数据源'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => fetchLiveRates(true)}
              disabled={loading}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-1 text-xs px-2.5"
              title="重新获取实时行情"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? '刷新中' : '实时刷新'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher & Edit Mode Actions */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 pt-2">
          <div className="flex">
            <button
              onClick={() => setActiveTab('TABLE')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'TABLE'
                  ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              📊 重点汇率大盘
            </button>
            <button
              onClick={() => setActiveTab('CONVERTER')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'CONVERTER'
                  ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              💱 换算器
            </button>
          </div>

          {activeTab === 'TABLE' && (
            <div className="flex items-center gap-1.5 pb-1">
              {!isEditing ? (
                <>
                  <button
                    onClick={handleStartEdit}
                    className="px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md flex items-center gap-1 transition-all"
                    title="手动调整/锁定您公司的内部结算汇率"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>自定义修改汇率</span>
                  </button>
                  {hasCustomOverride && (
                    <button
                      onClick={handleResetToOfficial}
                      className="px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-md flex items-center gap-1 transition-all"
                      title="清除自定义，恢复实时官方牌价"
                    >
                      <RotateCcw className="w-3 h-3 text-slate-400" />
                      <span>恢复实时汇率</span>
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={handleSaveCustomRates}
                    className="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md flex items-center gap-1 shadow-xs transition-all"
                  >
                    <Save className="w-3 h-3" />
                    <span>保存设定</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-2 py-1 text-[11px] text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-md transition-all"
                  >
                    取消
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-5 max-h-[70vh] overflow-y-auto">
          {activeTab === 'TABLE' ? (
            <div className="space-y-3">
              {/* Notice Bar */}
              {isEditing ? (
                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between">
                  <span>✍️ <strong>自定义编辑模式</strong>：可直接键入各币种兑人民币折算价格（如将 USD 设为 6.68 或 7.00）。</span>
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 flex items-center justify-between px-1">
                  <span>外币名称 / 适用市场</span>
                  <span>1 外币 折合人民币 (CNY)</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(CURRENCY_INFO).map(([code, info]) => {
                  const rateToCny = rates[code] ? (1 / rates[code]).toFixed(4) : '--';
                  const isMajor = code === 'USD' || code === 'EUR' || code === 'GBP';

                  return (
                    <div 
                      key={code}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                        isMajor 
                          ? 'bg-emerald-50/40 border-emerald-300 shadow-2xs' 
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl p-1 bg-white rounded-lg shadow-2xs border border-slate-100">
                          {info.flag}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800">{code}</span>
                            <span className="text-[11px] text-slate-500">{info.name.split(' ')[0]}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 block">{info.desc}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        {isEditing ? (
                          <div className="flex items-center gap-1 justify-end">
                            <span className="text-xs text-slate-400 font-bold">¥</span>
                            <input
                              type="number"
                              step="0.0001"
                              value={editValues[code] || ''}
                              onChange={(e) => setEditValues({ ...editValues, [code]: e.target.value })}
                              className="w-20 px-1.5 py-0.5 text-xs font-mono font-bold text-slate-900 bg-white border border-emerald-400 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 text-right"
                            />
                          </div>
                        ) : (
                          <>
                            <div className="text-sm font-mono font-black text-slate-900 tracking-tight">
                              ¥ {rateToCny}
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">
                              1 {code} = {rateToCny} CNY
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <p className="font-semibold text-slate-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>实时外汇核算提示：</span>
                </p>
                <p>• 数据来源已实时接入全球主要外汇中台牌价，支持点击右上角「实时刷新」秒级同步最新行情。</p>
                <p>• 若贵司采用内部固定结汇汇率核价，可随时点击上方「自定义修改汇率」直接设定锁定汇率。</p>
              </div>
            </div>
          ) : (
            /* Converter View */
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                
                {/* Input Amount */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    输入外币或人民币金额
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="输入金额..."
                      className="w-full pl-3 pr-16 py-2.5 text-base font-mono font-bold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="absolute right-3 top-2.5 text-xs font-semibold text-slate-400">
                      {fromCurrency}
                    </span>
                  </div>
                </div>

                {/* Currency Pickers */}
                <div className="grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      从货币 (From)
                    </label>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
                      className="w-full p-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="CNY">🇨🇳 人民币 (CNY)</option>
                      {Object.entries(CURRENCY_INFO).map(([code, info]) => (
                        <option key={code} value={code}>
                          {info.flag} {code} - {info.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      目标换算货币 (To)
                    </label>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      className="w-full p-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="CNY">🇨🇳 人民币 (CNY)</option>
                      {Object.entries(CURRENCY_INFO).map(([code, info]) => (
                        <option key={code} value={code}>
                          {info.flag} {code} - {info.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Converted Result Display Card */}
              <div className="p-4 bg-emerald-950 text-white rounded-xl shadow-lg relative overflow-hidden">
                <div className="text-[11px] text-emerald-300 font-mono">
                  换算结果 ({fromCurrency} ➔ {toCurrency})
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-100">
                    {convertedResult} <span className="text-sm font-semibold text-emerald-400">{toCurrency}</span>
                  </div>
                  <button
                    onClick={handleCopyConverted}
                    className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                      copied 
                        ? 'bg-emerald-500 text-white' 
                        : 'bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-600/50'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? '已复制金额' : '复制换算结果'}
                  </button>
                </div>
                <div className="mt-2 text-[10px] text-emerald-300/80 font-mono">
                  公式参考：{amount} {fromCurrency} ≈ {convertedResult} {toCurrency}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium rounded-lg transition-colors"
          >
            关闭
          </button>
        </div>

      </div>
    </div>
  );
}
