import React, { useState, useMemo } from 'react';
import { 
  X, 
  Truck, 
  DollarSign, 
  Copy, 
  Check, 
  Info, 
  ArrowRight, 
  Calculator, 
  Table, 
  Search, 
  Clock, 
  MapPin, 
  Scale, 
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { 
  ZHONGTONG_RATES, 
  PROVINCE_OPTIONS, 
  calculateZhongtongShipping 
} from '../data/zhongtongShippingData';

export default function ShippingCalculatorModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('CALCULATOR'); // 'CALCULATOR' | 'RATES'
  const [province, setProvince] = useState('广东');
  const [weight, setWeight] = useState('');
  const [address, setAddress] = useState('');
  const [exchangeRate, setExchangeRate] = useState('6.0');
  const [copied, setCopied] = useState(false);
  const [tableSearch, setTableSearch] = useState('');

  const result = useMemo(() => {
    return calculateZhongtongShipping({
      province,
      weightKg: weight,
      exchangeRate: parseFloat(exchangeRate) || 6.0,
      address
    });
  }, [province, weight, exchangeRate, address]);

  if (!isOpen) return null;

  const handleQuickWeight = (val) => {
    setWeight(String(val));
  };

  const handleCopyQuotation = () => {
    let text = `【中通快运运费核算结果】\n` +
      `收货省份/地区：${province}${address ? ` (${address})` : ''}\n` +
      `计费重量：${weight} kg\n` +
      `预计时效：${result.timeframe}\n` +
      `适用单价：${result.applicableUnitPrice}（起步价：${result.basePriceText}）\n` +
      `按重金额：${result.byWeightAmountText}\n` +
      `计费状态：${result.statusText}\n` +
      `------------------------\n` +
      `应收运费(RMB)：${result.totalRmbText}\n` +
      `应收运费(USD)：${result.totalUsdText} (汇率 1 USD = ${exchangeRate} RMB)\n` +
      `计费规则：${result.rule}\n` +
      (result.note ? `特殊备注：${result.note}\n` : '') +
      `报价核算时间：${new Date().toLocaleString('zh-CN', { hour12: false })}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredRates = ZHONGTONG_RATES.filter(r => {
    if (!tableSearch) return true;
    const q = tableSearch.trim().toLowerCase();
    return r.province.toLowerCase().includes(q) || (r.note && r.note.toLowerCase().includes(q));
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-md">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">中通运费快捷计算器</h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  双币种核算 (RMB / USD)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                基于中通快运大客户计费标准（含税9个点），自动比对起步价与阶梯重量
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('CALCULATOR')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'CALCULATOR'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>运费快捷测算</span>
            </button>
            <button
              onClick={() => setActiveTab('RATES')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'RATES'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>各省资费标准表 ({ZHONGTONG_RATES.length}档)</span>
            </button>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
            <span>汇率:</span>
            <span className="font-bold text-slate-700">1 USD = {exchangeRate} RMB</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'CALCULATOR' ? (
            <div className="space-y-4">
              {/* Input Form Grid */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Province Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-sky-600" />
                      <span>收货省份 / 地区 <span className="text-rose-500">*</span></span>
                    </label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    >
                      {PROVINCE_OPTIONS.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>

                    {/* Quick Province Chips */}
                    <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400">常用:</span>
                      {['广东', '浙江', '江苏', '山东', '福建', '上海', '北京'].map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setProvince(p)}
                          className={`text-[10px] px-1.5 py-0.5 rounded border transition-all ${
                            province === p
                              ? 'bg-sky-500 text-white border-sky-500 font-bold'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Weight Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Scale className="w-3.5 h-3.5 text-sky-600" />
                        <span>货物重量 (kg) <span className="text-rose-500">*</span></span>
                      </div>
                      <span className="text-[10px] text-slate-400">≤500kg / &gt;500kg 自动分段</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={weight}
                        onKeyDown={(e) => {
                          if (e.key === 'Backspace') {
                            e.stopPropagation();
                          }
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '' || /^\d*\.?\d*$/.test(val)) {
                            setWeight(val);
                          }
                        }}
                        placeholder="输入重量，如 200"
                        className="w-full px-3 py-2 text-xs font-bold text-slate-800 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 pr-10"
                      />
                      <span className="absolute right-3 top-2 text-xs text-slate-400 font-medium">kg</span>
                    </div>

                    {/* Quick Weight Chips */}
                    <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400">预设:</span>
                      {[30, 100, 200, 500, 800, 1200].map(w => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => handleQuickWeight(w)}
                          className={`text-[10px] px-1.5 py-0.5 rounded border transition-all ${
                            weight === String(w)
                              ? 'bg-sky-500 text-white border-sky-500 font-bold'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                          }`}
                        >
                          {w >= 1000 ? `${w/1000}吨` : `${w}kg`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-200/80">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      详细地址（可选，不参与计费，便于复制到报价单）
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="如：深圳市宝安区西乡街道创智科技园B栋"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      美元换算汇率 (1 USD = RMB)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="0.01"
                        value={exchangeRate}
                        onChange={(e) => setExchangeRate(e.target.value)}
                        placeholder="6.0"
                        className="w-full px-2.5 py-1.5 text-xs font-bold text-slate-700 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setExchangeRate('6.0')}
                        className="text-[10px] text-sky-600 hover:underline shrink-0"
                        title="重置为表格默认 6.00"
                      >
                        默认6.0
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calculation Result Card */}
              <div className="rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-sky-50/50 via-white to-blue-50/40 p-4 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-sky-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-xs">核算状态：</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
                      result.statusText.includes('一口价') || result.statusText.includes('咨询')
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : result.statusText.includes('起步价')
                        ? 'bg-purple-100 text-purple-800 border-purple-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}>
                      {result.statusText}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>预计时效：<strong className="text-slate-800">{result.timeframe}</strong></span>
                  </div>
                </div>

                {/* Main Figures: Dual Currency */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white rounded-xl p-3.5 border border-sky-200/80 shadow-xs">
                    <div className="text-[11px] font-semibold text-slate-500 mb-0.5 flex items-center justify-between">
                      <span>应收运费（人民币）</span>
                      <span className="text-[10px] text-sky-600 font-normal">含税 9%</span>
                    </div>
                    <div className="text-2xl font-black text-sky-700 tracking-tight">
                      {typeof result.totalRmbValue === 'number' && !isNaN(result.totalRmbValue) ? `¥ ${result.totalRmbValue.toFixed(2)}` : (result.totalRmbText || '—')}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3.5 border border-emerald-200/80 shadow-xs">
                    <div className="text-[11px] font-semibold text-slate-500 mb-0.5 flex items-center justify-between">
                      <span>应收运费（美元参考）</span>
                      <span className="text-[10px] text-emerald-600 font-normal">汇率: {exchangeRate}</span>
                    </div>
                    <div className="text-2xl font-black text-emerald-700 tracking-tight">
                      {typeof result.totalUsdValue === 'number' && !isNaN(result.totalUsdValue) ? `$ ${result.totalUsdValue.toFixed(2)}` : (result.totalUsdText || '—')}
                    </div>
                  </div>
                </div>

                {/* Sub Factors Breakdown */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/70">
                  <div>
                    <span className="text-[10px] text-slate-400 block">适用单价</span>
                    <strong className="text-slate-800 font-bold">{result.applicableUnitPrice}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">起步价门槛</span>
                    <strong className="text-slate-800 font-bold">{result.basePriceText}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">按重量累计金额</span>
                    <strong className="text-slate-800 font-bold">{result.byWeightAmountText}</strong>
                  </div>
                </div>

                {/* Rule explanation note */}
                <div className="text-[11px] text-slate-600 bg-blue-50/60 p-2.5 rounded-lg border border-blue-100 flex items-start gap-2">
                  <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-800">{result.rule}</p>
                    <p className="text-[10px] text-slate-500">
                      公式规则：最终运费 = MAX(起步价, 重量 × 对应单价)。起步价不是额外加收项；1吨以上按一口价。
                    </p>
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={handleCopyQuotation}
                  className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-200" />
                      <span>已复制完整运费报价文本到剪贴板！</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>复制标准运费报价信息（微信 / 邮件 / 阿里商机）</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Table Tab */
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="按省份或备注搜索标准（如：广东、西藏、新疆...）"
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
                <span className="text-xs text-slate-400">共 {filteredRates.length} 条</span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">省份/地区</th>
                      <th className="py-2.5 px-3 text-right">起步价(元)</th>
                      <th className="py-2.5 px-3 text-right">500kg以内(元/kg)</th>
                      <th className="py-2.5 px-3 text-right">500kg以上(元/kg)</th>
                      <th className="py-2.5 px-3 text-center">时效</th>
                      <th className="py-2.5 px-3">备注</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRates.map((r, idx) => (
                      <tr 
                        key={r.province} 
                        className={`hover:bg-sky-50/40 cursor-pointer ${province === r.province ? 'bg-sky-50 font-bold' : ''}`}
                        onClick={() => {
                          setProvince(r.province.split('/')[0]);
                          setActiveTab('CALCULATOR');
                        }}
                        title="点击以此省份进行测算"
                      >
                        <td className="py-2 px-3 font-semibold text-slate-800 flex items-center gap-1.5">
                          <span>{r.province}</span>
                          {province === r.province && (
                            <span className="text-[10px] px-1 rounded bg-sky-200 text-sky-800 font-normal">当前选中</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right font-medium text-slate-700">{r.basePrice}</td>
                        <td className="py-2 px-3 text-right font-medium text-sky-700">
                          {r.under500 !== null ? r.under500 : <span className="text-amber-600 font-bold">咨询</span>}
                        </td>
                        <td className="py-2 px-3 text-right font-medium text-indigo-700">
                          {r.over500 !== null ? r.over500 : <span className="text-amber-600 font-bold">咨询</span>}
                        </td>
                        <td className="py-2 px-3 text-center text-slate-600">{r.timeframe}</td>
                        <td className="py-2 px-3 text-slate-500 text-[11px]">{r.note || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 space-y-1">
                <p>💡 <strong>大客户资费说明</strong>：本表依据《2025中通快运大客户价格表（含税9个点）》。</p>
                <p>• 1 吨以上按中通一口价；西藏、香港地区需向中通网点人工咨询一口价与单价。</p>
                <p>• 点击表格任一行即可自动跳转并填入该省份进行快速测算。</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            中通快运（巨将）大客户专标 · 自动核算系统
          </span>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold"
          >
            关闭窗口
          </button>
        </div>
      </div>
    </div>
  );
}
