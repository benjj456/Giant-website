import React, { useState } from 'react';
import { 
  Wrench, 
  Copy, 
  Check, 
  Calculator, 
  MessageSquare, 
  Sparkles, 
  DollarSign, 
  Percent,
  Layers,
  Truck
} from 'lucide-react';
import { SALES_SCRIPTS } from '../data/mockData';

export default function SalesToolkit({ onOpenShippingCalculator }) {
  const [copiedId, setCopiedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('ALL');

  // Calculator State
  const [unitPrice, setUnitPrice] = useState(2400);
  const [quantity, setQuantity] = useState(200);
  const [costPrice, setCostPrice] = useState(1650);
  const [taxRate, setTaxRate] = useState(13); // 13%增值税
  const [discountPercent, setDiscountPercent] = useState(0); // 0%

  // Calculations
  const rawTotal = unitPrice * quantity;
  const discountedTotal = rawTotal * (1 - discountPercent / 100);
  const totalCost = costPrice * quantity;
  const grossProfit = discountedTotal - totalCost;
  const marginPercent = discountedTotal > 0 ? (grossProfit / discountedTotal) * 100 : 0;
  const taxAmount = (discountedTotal * taxRate) / (100 + taxRate);

  const handleCopyScript = (script) => {
    navigator.clipboard.writeText(script.content);
    setCopiedId(script.id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const categories = ['ALL', '初次破冰', '报价跟进', '异议处理', '催单签约', '客情关怀'];

  const filteredScripts = activeCategory === 'ALL' 
    ? SALES_SCRIPTS 
    : SALES_SCRIPTS.filter(s => s.category === activeCategory);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left 2 Cols: Sales Scripts Library */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-800 text-sm">B2B 高转化沟通话术库</h3>
            </div>
            
            {/* Category tabs */}
            <div className="flex items-center gap-1 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'ALL' ? '全部话术' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Script cards */}
          <div className="space-y-3">
            {filteredScripts.map((script) => (
              <div 
                key={script.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-blue-200 transition-all space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{script.title}</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                      {script.category}
                    </span>
                  </div>

                  <button
                    onClick={() => handleCopyScript(script)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-700 shadow-2xs transition-colors"
                  >
                    {copiedId === script.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-600">已复制到剪贴板</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-500" />
                        <span>一键复制</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-slate-600 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200/80 font-normal">
                  {script.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Col: B2B Quote & Profit Calculator */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calculator className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-800 text-sm">B2B 报价与毛利速算器</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">单台/单件报价 (元):</label>
              <input
                type="number"
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">采购数量 (台/套/米):</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value) || 0)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">采购/生产单件成本 (元):</label>
              <input
                type="number"
                value={costPrice}
                onChange={(e) => setCostPrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-600 font-medium mb-1">客户折扣 (%):</label>
                <input
                  type="number"
                  placeholder="0"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">增值税率 (%):</label>
                <select
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                >
                  <option value={13}>13% 专票</option>
                  <option value={9}>9% 专票</option>
                  <option value={6}>6% 服务票</option>
                  <option value={3}>3% 普票</option>
                  <option value={0}>0% 不含税</option>
                </select>
              </div>
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600">最终成交总额:</span>
              <span className="text-base font-bold text-slate-900">
                ¥{discountedTotal.toLocaleString('zh-CN')}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-600">总成本投入:</span>
              <span className="text-slate-800 font-medium">
                ¥{totalCost.toLocaleString('zh-CN')}
              </span>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-emerald-200/60">
              <span className="text-emerald-800 font-semibold">预估毛利额:</span>
              <span className={`text-base font-bold ${grossProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                ¥{grossProfit.toLocaleString('zh-CN')}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-emerald-800 font-semibold">预估毛利率:</span>
              <span className={`font-bold px-2 py-0.5 rounded text-xs ${marginPercent >= 20 ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'}`}>
                {marginPercent.toFixed(1)}%
              </span>
            </div>
          </div>

        </div>

        {/* Domestic Zhongtong Shipping Fee Calculator Card */}
        <div className="bg-gradient-to-br from-sky-50 via-white to-blue-50 rounded-xl border border-sky-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-sky-600" />
              <h3 className="font-bold text-slate-800 text-sm">中通快运国内运费核算</h3>
            </div>
            <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold border border-blue-200">
              双币种 RMB/USD
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            内置《2025中通快运大客户价格标准》，自动比对起步价门槛、≤500kg / &gt;500kg 分段单价与一吨一口价规则，一键换算美元报价。
          </p>

          <button
            onClick={onOpenShippingCalculator}
            className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>打开中通运费快捷计算器</span>
          </button>
        </div>
      </div>

    </div>
  );
}
