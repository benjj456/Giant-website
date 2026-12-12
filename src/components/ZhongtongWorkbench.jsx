import React, { useState, useMemo, useRef } from 'react';
import { 
  Truck, 
  MapPin, 
  Scale, 
  Clock, 
  DollarSign, 
  Copy, 
  Check, 
  Info, 
  Table, 
  Search, 
  ShieldCheck, 
  RefreshCw, 
  History, 
  ArrowRight,
  PackageCheck,
  Building2,
  FileSpreadsheet,
  Edit3,
  Save,
  RotateCcw,
  Upload,
  Download,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { 
  ZHONGTONG_RATES_DEFAULT, 
  PROVINCE_OPTIONS, 
  calculateZhongtongShipping,
  findProvinceRate,
  getSavedZhongtongRates,
  saveZhongtongRates,
  resetZhongtongRates
} from '../data/zhongtongShippingData';

export default function ZhongtongWorkbench({ onNavigateTab }) {
  const [province, setProvince] = useState('广东');
  const [weight, setWeight] = useState('');
  const [address, setAddress] = useState('');
  const [exchangeRate, setExchangeRate] = useState('6.0');
  const [copied, setCopied] = useState(false);
  const [tableSearch, setTableSearch] = useState('');
  const [activeRegion, setActiveRegion] = useState('ALL');

  // Rates Management (Editable + Persistence + Excel Import/Export)
  const [ratesList, setRatesList] = useState(() => getSavedZhongtongRates());
  const [isEditingRates, setIsEditingRates] = useState(false);
  const [editingRows, setEditingRows] = useState([]);
  const [hasCustomRates, setHasCustomRates] = useState(() => {
    try {
      return !!localStorage.getItem('yxl_zhongtong_rates_v2');
    } catch (e) {
      return false;
    }
  });

  const fileInputRef = useRef(null);

  // History of recent calculations
  const [calcHistory, setCalcHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('b2b_zhongtong_history_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: 'h-1', time: '刚刚', province: '广东', weight: 200, rmb: 130, usd: 21.67, status: '按重量计费', rate: '0.65元/kg' },
      { id: 'h-2', time: '今天', province: '浙江', weight: 50, rmb: 32.5, usd: 5.42, status: '按重量计费', rate: '0.65元/kg' },
      { id: 'h-3', time: '昨天', province: '山东', weight: 25, rmb: 30, usd: 5.0, status: '按起步价计费', rate: '起步30元' }
    ];
  });

  const result = useMemo(() => {
    return calculateZhongtongShipping({
      province,
      weightKg: weight,
      exchangeRate: parseFloat(exchangeRate) || 6.0,
      address,
      customRates: ratesList
    });
  }, [province, weight, exchangeRate, address, ratesList]);

  // Start Editing Rates
  const handleStartEditRates = () => {
    setEditingRows(JSON.parse(JSON.stringify(ratesList)));
    setIsEditingRates(true);
  };

  // Handle Input change for a specific province row
  const handleRateFieldChange = (index, field, value) => {
    setEditingRows(prev => {
      const copy = [...prev];
      if (field === 'basePrice' || field === 'under500' || field === 'over500') {
        const num = parseFloat(value);
        copy[index][field] = isNaN(num) ? (value === '' ? null : copy[index][field]) : num;
      } else {
        copy[index][field] = value;
      }
      return copy;
    });
  };

  // Save Modified Rates
  const handleSaveRates = () => {
    saveZhongtongRates(editingRows);
    setRatesList(editingRows);
    setHasCustomRates(true);
    setIsEditingRates(false);
  };

  // Reset to default 2025 standard
  const handleResetRates = () => {
    if (window.confirm('确认重置为中通快运2025官方默认大客户资费标准吗？')) {
      const def = resetZhongtongRates();
      setRatesList(def);
      setHasCustomRates(false);
      setIsEditingRates(false);
    }
  };

  // Export current rates matrix to Excel
  const handleExportRatesExcel = () => {
    const exportData = ratesList.map(r => ({
      '省份/地区': r.province,
      '起步价(元)': r.basePrice,
      '500kg以内单价(元/kg)': r.under500 !== null ? r.under500 : '咨询',
      '500kg以上单价(元/kg)': r.over500 !== null ? r.over500 : '咨询',
      '参考时效': r.timeframe || '',
      '计费说明/备注': r.note || ''
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '中通运费标准');
    XLSX.writeFile(wb, `中通快运国内运费资费标准_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Import rates from Excel
  const handleImportExcel = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (!data || data.length === 0) {
          alert('Excel 内容为空或格式不正确！');
          return;
        }

        const newRates = [...ratesList];
        let updatedCount = 0;

        data.forEach(row => {
          const provName = row['省份/地区'] || row['省份'] || row['地区'] || row['到达省份'];
          if (!provName) return;

          const clean = String(provName).trim().replace(/省|市|自治区/g, '');
          const targetIndex = newRates.findIndex(r => r.province === clean || r.province.includes(clean));

          const base = parseFloat(row['起步价(元)'] ?? row['起步价']);
          const u500 = parseFloat(row['500kg以内单价(元/kg)'] ?? row['500kg以内单价'] ?? row['≤500kg单价']);
          const o500 = parseFloat(row['500kg以上单价(元/kg)'] ?? row['500kg以上单价'] ?? row['>500kg单价']);
          const tf = row['参考时效'] || row['时效'];
          const nt = row['计费说明/备注'] || row['备注'];

          if (targetIndex >= 0) {
            if (!isNaN(base)) newRates[targetIndex].basePrice = base;
            if (!isNaN(u500)) newRates[targetIndex].under500 = u500;
            if (!isNaN(o500)) newRates[targetIndex].over500 = o500;
            if (tf) newRates[targetIndex].timeframe = String(tf);
            if (nt !== undefined) newRates[targetIndex].note = String(nt);
            updatedCount++;
          }
        });

        saveZhongtongRates(newRates);
        setRatesList(newRates);
        setHasCustomRates(true);
        alert(`成功导入并更新了 ${updatedCount} 个省份的最新运费资费标准！`);
      } catch (err) {
        alert('解析 Excel 失败，请检查文件格式是否为标准 .xlsx 表格');
      }
    };
    reader.readAsBinaryString(file);
    if (e.target) e.target.value = '';
  };

  const handleCopyQuotation = () => {
    const text = `【中通快运国内运费核算单】\n` +
      `收货省份/地区：${province}${address ? ` (${address})` : ''}\n` +
      `计费货物重量：${weight} kg\n` +
      `预计运输时效：${result.timeframe}\n` +
      `适用单价标准：${result.applicableUnitPrice}（起步价门槛：${result.basePriceText}）\n` +
      `按重核算金额：${result.byWeightAmountText}\n` +
      `系统计费状态：${result.statusText}\n` +
      `--------------------------------\n` +
      `应收运费（RMB含税9%）：${result.totalRmbText}\n` +
      `应收运费（USD外币参考）：${result.totalUsdText}（汇率 1 USD = ${exchangeRate} RMB）\n` +
      `计费规则说明：${result.rule}\n` +
      (result.note ? `特殊地区备注：${result.note}\n` : '') +
      `核算日期：${new Date().toLocaleString('zh-CN', { hour12: false })}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);

    // Save to history
    if (result.rawRmb !== null) {
      const newEntry = {
        id: 'h-' + Date.now(),
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        province,
        weight: Number(weight) || 0,
        rmb: result.rawRmb,
        usd: result.rawUsd,
        status: result.statusText,
        rate: result.applicableUnitPrice
      };
      setCalcHistory(prev => {
        const next = [newEntry, ...prev.slice(0, 9)];
        try { localStorage.setItem('b2b_zhongtong_history_v1', JSON.stringify(next)); } catch (e) {}
        return next;
      });
    }
  };

  const currentDisplayRates = isEditingRates ? editingRows : ratesList;

  const filteredRates = useMemo(() => {
    return currentDisplayRates.filter(r => {
      if (tableSearch) {
        const q = tableSearch.trim().toLowerCase();
        if (!r.province.toLowerCase().includes(q) && !(r.note && r.note.toLowerCase().includes(q))) {
          return false;
        }
      }
      return true;
    });
  }, [currentDisplayRates, tableSearch]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-xl">
              <Truck className="w-6 h-6 text-sky-200" />
            </div>
            <h1 className="text-xl font-black tracking-tight">中通运费核算工作台</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-400/20 border border-sky-300/30 text-sky-100 text-xs font-semibold">
              双币种极速换算 · 含税9%专票
            </span>
          </div>
          <p className="text-xs text-sky-100/90 leading-relaxed">
            内置《2025中通快运大客户价格表》，支持全国 30 档省份起步价与分段重量（≤500kg / &gt;500kg / 1吨一口价）自动比对核算，直接生成人民币与美元报价文本。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab && onNavigateTab('quotation')}
            className="px-4 py-2 rounded-xl bg-white text-blue-700 font-bold text-xs hover:bg-sky-50 shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>进入产品报价工作台</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid: Calculator on Left, Reference Table on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Calculator Card (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-5 rounded bg-sky-500" />
                <h2 className="font-bold text-slate-800 text-sm">运费快速测算</h2>
              </div>
              <span className="text-[11px] text-slate-400">实时联动计费规则</span>
            </div>

            {/* Input Form */}
            <div className="space-y-3.5 text-xs">
              {/* Province Picker */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-sky-600" />
                  <span>收货省份 / 地区 <span className="text-rose-500">*</span></span>
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3 py-2 font-medium border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                >
                  {PROVINCE_OPTIONS.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>

                {/* Popular Province Buttons */}
                <div className="flex items-center gap-1 mt-2 flex-wrap">
                  <span className="text-[10px] text-slate-400">常用:</span>
                  {['广东', '浙江', '江苏', '山东', '福建', '上海', '北京', '河南', '四川'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProvince(p)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-all ${
                        province === p
                          ? 'bg-sky-600 text-white border-sky-600 font-bold shadow-2xs'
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
                <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-sky-600" />
                    <span>货物计费重量 (kg) <span className="text-rose-500">*</span></span>
                  </div>
                  <span className="text-[10px] text-slate-400">≤500kg / &gt;500kg 自动分段</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weight}
                    onKeyDown={(e) => {
                      // 阻止某些浏览器在 Backspace 时触发页面历史回退
                      if (e.key === 'Backspace') {
                        e.stopPropagation();
                      }
                    }}
                    onChange={(e) => {
                      // 允许空字符串、纯数字及小数点，支持完全删空输入框而不会被系统重置
                      const val = e.target.value;
                      if (val === '' || /^\d*\.?\d*$/.test(val)) {
                        setWeight(val);
                      }
                    }}
                    placeholder="输入重量（公斤），如 200"
                    className="w-full px-3 py-2 text-sm font-bold text-slate-800 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all pr-12"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-bold">kg</span>
                </div>

                {/* Preset Chips */}
                <div className="flex items-center gap-1 mt-2 flex-wrap">
                  <span className="text-[10px] text-slate-400">快速设置:</span>
                  {[30, 100, 200, 300, 500, 800, 1200].map(w => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeight(String(w))}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-all ${
                        weight === String(w)
                          ? 'bg-sky-600 text-white border-sky-600 font-bold shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      {w >= 1000 ? `${w/1000}吨` : `${w}kg`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Address and Exchange Rate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    详细地址 (可选，带入报价文本)
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="如：佛山市顺德区乐从镇"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    美元换算汇率 (1 USD = RMB)
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.01"
                      value={exchangeRate}
                      onChange={(e) => setExchangeRate(e.target.value)}
                      placeholder="6.0"
                      className="w-full px-2.5 py-1.5 text-xs font-bold text-slate-800 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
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

            {/* Live Result Box */}
            <div className="bg-gradient-to-br from-sky-50/60 via-white to-blue-50/40 border-2 border-sky-200 rounded-2xl p-4 space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-sky-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">计费状态:</span>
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

                <div className="flex items-center gap-1 text-xs text-slate-600 font-medium">
                  <Clock className="w-3.5 h-3.5 text-sky-500" />
                  <span>预计时效: <strong className="text-slate-800 font-bold">{result.timeframe}</strong></span>
                </div>
              </div>

              {/* Dual Currency Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-xl border border-sky-200 shadow-2xs">
                  <div className="text-[10px] text-slate-400 font-semibold mb-0.5 flex justify-between items-center">
                    <span>应收运费 (人民币)</span>
                    <span className="text-sky-600">含税9%</span>
                  </div>
                  <div className="text-2xl font-black text-sky-700 tracking-tight">
                    {typeof result.totalRmbValue === 'number' && !isNaN(result.totalRmbValue) ? `¥ ${result.totalRmbValue.toFixed(2)}` : (result.totalRmbText || '—')}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-emerald-200 shadow-2xs">
                  <div className="text-[10px] text-slate-400 font-semibold mb-0.5 flex justify-between items-center">
                    <span>应收运费 (美元参考)</span>
                    <span className="text-emerald-600">汇率 {exchangeRate}</span>
                  </div>
                  <div className="text-2xl font-black text-emerald-700 tracking-tight">
                    {typeof result.totalUsdValue === 'number' && !isNaN(result.totalUsdValue) ? `$ ${result.totalUsdValue.toFixed(2)}` : (result.totalUsdText || '—')}
                  </div>
                </div>
              </div>

              {/* Factors Grid */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-400 block">适用单价</span>
                  <strong className="text-slate-800 font-bold">{result.applicableUnitPrice}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">起步价</span>
                  <strong className="text-slate-800 font-bold">{result.basePriceText}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">按重累计金额</span>
                  <strong className="text-slate-800 font-bold">{result.byWeightAmountText}</strong>
                </div>
              </div>

              {/* Rule Note */}
              <div className="p-2.5 bg-blue-50/70 border border-blue-100 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
                <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-800">{result.rule}</p>
                  <p className="text-[10px] text-slate-400">
                    计费公式：最终运费 = MAX(起步价, 重量 × 对应单价)。起步价非额外加价项；1吨以上按中通一口价。
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleCopyQuotation}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-200" />
                    <span>已复制标准运费报价文本！</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>一键复制客户运费报价单</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Recent Calculations History Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <History className="w-3.5 h-3.5 text-slate-400" />
                <span>最近测算记录</span>
              </div>
              <span className="text-[10px] text-slate-400">自动留存</span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {calcHistory.map(item => (
                <div 
                  key={item.id} 
                  className="py-2 flex items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer rounded px-1.5 transition-colors"
                  onClick={() => {
                    setProvince(item.province);
                    setWeight(String(item.weight));
                  }}
                  title="点击再次以该条件测算"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{item.province}</span>
                    <span className="text-slate-500">{item.weight} kg</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">{item.status}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sky-700">¥ {item.rmb}</span>
                    <span className="text-[10px] text-slate-400 ml-1.5">${item.usd}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Rate Standard Table (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-5 rounded bg-blue-600" />
                <h2 className="font-bold text-slate-800 text-sm">全国各省中通快运资费标准大盘</h2>
                {hasCustomRates && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                    已启用自定义运费标准
                  </span>
                )}
              </div>

              {/* Action Buttons: Edit, Import, Export, Reset */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportExcel}
                  accept=".xlsx, .xls"
                  className="hidden"
                />

                {!isEditingRates ? (
                  <>
                    <button
                      type="button"
                      onClick={handleStartEditRates}
                      className="px-2.5 py-1 text-xs font-semibold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg flex items-center gap-1 transition-all"
                      title="手动直接修改各省份起步价和单价"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>手动调整价格</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center gap-1 transition-all"
                      title="导入最新运费表格快速更新各省价格"
                    >
                      <Upload className="w-3.5 h-3.5 text-blue-600" />
                      <span>导入Excel更新</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportRatesExcel}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg flex items-center gap-1 transition-all"
                      title="导出标准资费模板/当前价格"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>导出表格</span>
                    </button>

                    {hasCustomRates && (
                      <button
                        type="button"
                        onClick={handleResetRates}
                        className="px-2 py-1 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent transition-all"
                        title="恢复2025默认资费标准"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveRates}
                      className="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1 shadow-xs transition-all"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>保存价格标准</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingRates(false)}
                      className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg transition-all"
                    >
                      取消
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Editable Mode Hint */}
            {isEditingRates && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between">
                <span>✍️ <strong>表格可编辑模式</strong>：您可直接在下方表格中修改任意省份的起步价、≤500kg单价、&gt;500kg单价或时效，修改后点击“保存价格标准”即可立即永久生效。</span>
              </div>
            )}

            {/* Search Bar */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="快速查找省份（如：广东、浙江、新疆、西藏...）"
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
              <span className="text-xs text-slate-400 shrink-0">共 {filteredRates.length} 档资费</span>
            </div>

            {/* Standard Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">省份/地区</th>
                    <th className="py-2.5 px-3 text-right">起步价 (元)</th>
                    <th className="py-2.5 px-3 text-right">≤500kg 单价</th>
                    <th className="py-2.5 px-3 text-right">&gt;500kg 单价</th>
                    <th className="py-2.5 px-3 text-center">参考时效</th>
                    <th className="py-2.5 px-3">计费说明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRates.map((r, idx) => {
                    const isSelected = province === r.province || r.province.includes(province);
                    const originalIndex = currentDisplayRates.findIndex(item => item.province === r.province);
                    const rowKey = r.province;

                    if (isEditingRates && originalIndex >= 0) {
                      return (
                        <tr key={rowKey} className="bg-amber-50/20 hover:bg-amber-50/40">
                          <td className="py-2 px-3 font-semibold text-slate-800">
                            {r.province}
                          </td>
                          <td className="py-1.5 px-2 text-right">
                            <input
                              type="number"
                              step="1"
                              value={r.basePrice ?? ''}
                              onChange={(e) => handleRateFieldChange(originalIndex, 'basePrice', e.target.value)}
                              className="w-16 px-1.5 py-1 text-right text-xs font-bold border border-amber-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                            />
                          </td>
                          <td className="py-1.5 px-2 text-right">
                            <input
                              type="number"
                              step="0.01"
                              placeholder="咨询"
                              value={r.under500 !== null ? r.under500 : ''}
                              onChange={(e) => handleRateFieldChange(originalIndex, 'under500', e.target.value)}
                              className="w-16 px-1.5 py-1 text-right text-xs font-bold text-sky-700 border border-sky-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                            />
                          </td>
                          <td className="py-1.5 px-2 text-right">
                            <input
                              type="number"
                              step="0.01"
                              placeholder="咨询"
                              value={r.over500 !== null ? r.over500 : ''}
                              onChange={(e) => handleRateFieldChange(originalIndex, 'over500', e.target.value)}
                              className="w-16 px-1.5 py-1 text-right text-xs font-bold text-indigo-700 border border-indigo-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </td>
                          <td className="py-1.5 px-2 text-center">
                            <input
                              type="text"
                              value={r.timeframe || ''}
                              onChange={(e) => handleRateFieldChange(originalIndex, 'timeframe', e.target.value)}
                              className="w-16 px-1.5 py-1 text-center text-xs border border-slate-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className="py-1.5 px-2">
                            <input
                              type="text"
                              value={r.note || ''}
                              onChange={(e) => handleRateFieldChange(originalIndex, 'note', e.target.value)}
                              placeholder="备注说明"
                              className="w-full px-1.5 py-1 text-xs border border-slate-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr 
                        key={rowKey} 
                        className={`hover:bg-sky-50/60 cursor-pointer transition-colors ${
                          isSelected ? 'bg-sky-50 font-bold' : ''
                        }`}
                        onClick={() => setProvince(r.province.split('/')[0])}
                        title="点击直接切换此省份测算"
                      >
                        <td className="py-2.5 px-3 font-semibold text-slate-800 flex items-center gap-1.5">
                          <span>{r.province}</span>
                          {isSelected && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-200 text-sky-800 font-normal">
                              当前测算中
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium text-slate-700">
                          {r.basePrice} 元
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-sky-700">
                          {r.under500 !== null ? `${r.under500} 元/kg` : <span className="text-amber-600 font-bold">咨询</span>}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-indigo-700">
                          {r.over500 !== null ? `${r.over500} 元/kg` : <span className="text-amber-600 font-bold">咨询</span>}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[11px]">{r.timeframe}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                          {r.note || '正常阶梯计费'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Note callout */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>2025中通快运（巨将）大客户计费核心准则</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-500">
                <li>起步价规则：按重量计算金额不超过起步价，则收取起步价；超过起步价则按重量实收，绝不额外加收起步价。</li>
                <li>分段规则：重量 ≤ 500kg 适用“500kg以内单价”；重量 &gt; 500kg 适用“500kg以上单价”。</li>
                <li>大宗一口价：货物总重达到 1 吨（1000kg）及以上，不按单价累加，需向中通网点申请大宗一口价报价。</li>
                <li>特殊专线：西藏、香港地区因长途及特殊派送成本，单价显示“咨询”。</li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
