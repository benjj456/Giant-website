import React, { useState, useMemo } from 'react';
import { 
  Package, 
  DollarSign, 
  Layers, 
  Plus, 
  Trash2, 
  Edit, 
  Upload, 
  FileSpreadsheet, 
  Download, 
  Search, 
  Check, 
  Copy, 
  Truck, 
  Percent, 
  ArrowRight, 
  Sparkles, 
  Calculator, 
  HelpCircle,
  TrendingUp,
  Tag,
  Save,
  X
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { calculateZhongtongShipping, PROVINCE_OPTIONS } from '../data/zhongtongShippingData';

// 初始示例产品库（覆盖典型外贸五金/智能门机/通用机电产品，方便用户开箱即用或导入自己型号覆盖）
const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    model: 'PKM-C022',
    name: '重型双臂平开门机 (全套)',
    category: '平开门机',
    unit: '套',
    weightKg: 18,
    costPrice: 420,
    tiers: [
      { minQty: 1, maxQty: 9, priceRmb: 750, priceUsd: 125.0 },
      { minQty: 10, maxQty: 49, priceRmb: 650, priceUsd: 108.33 },
      { minQty: 50, maxQty: 199, priceRmb: 580, priceUsd: 96.67 },
      { minQty: 200, maxQty: 99999, priceRmb: 520, priceUsd: 86.67 }
    ],
    notes: '含电机2台+主控箱+遥控器2只'
  },
  {
    id: 'prod-2',
    model: 'K508',
    name: '工业级平移门开门机 (800kg承重)',
    category: '平移门机',
    unit: '台',
    weightKg: 14,
    costPrice: 310,
    tiers: [
      { minQty: 1, maxQty: 9, priceRmb: 560, priceUsd: 93.33 },
      { minQty: 10, maxQty: 49, priceRmb: 480, priceUsd: 80.0 },
      { minQty: 50, maxQty: 199, priceRmb: 430, priceUsd: 71.67 },
      { minQty: 200, maxQty: 99999, priceRmb: 390, priceUsd: 65.0 }
    ],
    notes: '含齿条离合扳手及限位配件'
  },
  {
    id: 'prod-3',
    model: 'B024',
    name: '24V低压直流无刷平开门电机',
    category: '直流电机',
    unit: '台',
    weightKg: 8.5,
    costPrice: 220,
    tiers: [
      { minQty: 1, maxQty: 19, priceRmb: 380, priceUsd: 63.33 },
      { minQty: 20, maxQty: 99, priceRmb: 320, priceUsd: 53.33 },
      { minQty: 100, maxQty: 99999, priceRmb: 280, priceUsd: 46.67 }
    ],
    notes: '停电可备用锂电池续航'
  },
  {
    id: 'prod-4',
    model: 'PYM-A6',
    name: '智能平开门开门机套装',
    category: '智能套件',
    unit: '套',
    weightKg: 12,
    costPrice: 260,
    tiers: [
      { minQty: 1, maxQty: 19, priceRmb: 450, priceUsd: 75.0 },
      { minQty: 20, maxQty: 99, priceRmb: 390, priceUsd: 65.0 },
      { minQty: 100, maxQty: 99999, priceRmb: 340, priceUsd: 56.67 }
    ],
    notes: '支持Tuya/WiFi手机App控制'
  },
  {
    id: 'prod-5',
    model: '12DP',
    name: '微波雷达与光电对射防夹安全探头',
    category: '安全配件',
    unit: '对',
    weightKg: 0.6,
    costPrice: 45,
    tiers: [
      { minQty: 1, maxQty: 49, priceRmb: 95, priceUsd: 15.83 },
      { minQty: 50, maxQty: 199, priceRmb: 75, priceUsd: 12.5 },
      { minQty: 200, maxQty: 99999, priceRmb: 60, priceUsd: 10.0 }
    ],
    notes: '防水等级IP65，12米有效感应'
  }
];

export default function ProductQuotationWorkbench({ onNavigateTab }) {
  // Products Library
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('b2b_sales_products_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_PRODUCTS;
  });

  // Calculator State
  const [selectedModel, setSelectedModel] = useState(DEFAULT_PRODUCTS[0].model);
  const [quantity, setQuantity] = useState(100);
  const [customDiscount, setCustomDiscount] = useState(0); // 0%
  const [exchangeRate, setExchangeRate] = useState('6.0'); // 1 USD = 6 RMB
  const [includeShipping, setIncludeShipping] = useState(true);
  const [shippingProvince, setShippingProvince] = useState('广东');
  const [copied, setCopied] = useState(false);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');

  // Modal for Edit/Add Product
  const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const saveProducts = (newList) => {
    setProducts(newList);
    try {
      localStorage.setItem('b2b_sales_products_v1', JSON.stringify(newList));
    } catch (e) {}
  };

  // Find currently selected product
  const activeProduct = useMemo(() => {
    return products.find(p => p.model === selectedModel) || products[0] || null;
  }, [products, selectedModel]);

  // Match pricing tier based on quantity
  const matchedTier = useMemo(() => {
    if (!activeProduct || !activeProduct.tiers || activeProduct.tiers.length === 0) return null;
    const q = Number(quantity) || 1;
    // Find tier where minQty <= q <= maxQty
    const tier = activeProduct.tiers.find(t => q >= t.minQty && q <= t.maxQty);
    if (tier) return tier;
    // Fallback to highest tier if over max, or lowest tier
    if (q > activeProduct.tiers[activeProduct.tiers.length - 1].minQty) {
      return activeProduct.tiers[activeProduct.tiers.length - 1];
    }
    return activeProduct.tiers[0];
  }, [activeProduct, quantity]);

  // Pricing calculations
  const quoteCalculation = useMemo(() => {
    if (!activeProduct || !matchedTier) {
      return { unitPriceRmb: 0, unitPriceUsd: 0, subtotalRmb: 0, subtotalUsd: 0, shippingRmb: 0, totalRmb: 0, totalUsd: 0, grossProfit: 0, marginPercent: 0 };
    }

    const q = Number(quantity) || 0;
    const fx = parseFloat(exchangeRate) > 0 ? parseFloat(exchangeRate) : 6.0;
    const disc = 1 - (Number(customDiscount) || 0) / 100;

    const baseUnitRmb = matchedTier.priceRmb;
    const discountedUnitRmb = baseUnitRmb * disc;
    const subtotalRmb = discountedUnitRmb * q;
    const subtotalUsd = subtotalRmb / fx;

    // Shipping calculation
    let shippingRmb = 0;
    let shippingText = '不含运费';
    let totalWeight = (activeProduct.weightKg || 0) * q;

    if (includeShipping && totalWeight > 0) {
      const shipRes = calculateZhongtongShipping({
        province: shippingProvince,
        weightKg: totalWeight,
        exchangeRate: fx
      });
      shippingRmb = shipRes.rawRmb || 0;
      shippingText = `中通快运发往${shippingProvince} (${totalWeight}kg): ¥${shippingRmb.toFixed(2)}`;
    }

    const totalRmb = subtotalRmb + shippingRmb;
    const totalUsd = totalRmb / fx;

    const totalCost = (activeProduct.costPrice || 0) * q;
    const grossProfit = subtotalRmb - totalCost; // Profit before shipping
    const marginPercent = subtotalRmb > 0 ? (grossProfit / subtotalRmb) * 100 : 0;

    return {
      unitPriceRmb: discountedUnitRmb,
      unitPriceUsd: discountedUnitRmb / fx,
      subtotalRmb,
      subtotalUsd,
      shippingRmb,
      shippingText,
      totalWeight,
      totalRmb,
      totalUsd,
      totalCost,
      grossProfit,
      marginPercent
    };
  }, [activeProduct, matchedTier, quantity, customDiscount, exchangeRate, includeShipping, shippingProvince]);

  // Copy Quotation to Clipboard
  const handleCopyQuote = () => {
    if (!activeProduct || !matchedTier) return;
    const q = Number(quantity) || 0;
    const text = `【B2B产品正式报价单】\n` +
      `产品型号：${activeProduct.model} (${activeProduct.name})\n` +
      `采购数量：${q} ${activeProduct.unit || '件'}\n` +
      `核准单价：¥ ${quoteCalculation.unitPriceRmb.toFixed(2)} 元 / ${activeProduct.unit} (约 $ ${quoteCalculation.unitPriceUsd.toFixed(2)} USD)\n` +
      `适用梯档：${matchedTier.minQty} - ${matchedTier.maxQty >= 9999 ? '以上' : matchedTier.maxQty} ${activeProduct.unit}\n` +
      `产品小计：¥ ${quoteCalculation.subtotalRmb.toFixed(2)} 元 ($ ${quoteCalculation.subtotalUsd.toFixed(2)} USD)\n` +
      (includeShipping ? `国内运费：${quoteCalculation.shippingText} (¥ ${quoteCalculation.shippingRmb.toFixed(2)})\n` : '') +
      `--------------------------------\n` +
      `报价总额：¥ ${quoteCalculation.totalRmb.toFixed(2)} 元 ($ ${quoteCalculation.totalUsd.toFixed(2)} USD)\n` +
      `币种汇率：1 USD = ${exchangeRate} RMB\n` +
      (activeProduct.notes ? `产品规格/配置：${activeProduct.notes}\n` : '') +
      `报价说明：本报价30天内有效，含税含包装。\n` +
      `生成时间：${new Date().toLocaleString('zh-CN', { hour12: false })}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Export Product Table to Excel
  const handleExportExcel = () => {
    const rows = products.map((p, idx) => {
      const tier1 = p.tiers[0] || {};
      const tier2 = p.tiers[1] || {};
      const tier3 = p.tiers[2] || {};
      const tier4 = p.tiers[3] || {};
      return {
        '序号': idx + 1,
        '产品型号': p.model,
        '产品名称/规格': p.name,
        '品类分类': p.category || '',
        '单位': p.unit || '件',
        '单件重量(kg)': p.weightKg || '',
        '单件成本(元)': p.costPrice || '',
        '阶梯1数量': `${tier1.minQty || 1}-${tier1.maxQty || ''}`,
        '阶梯1单价(元)': tier1.priceRmb || '',
        '阶梯2数量': `${tier2.minQty || ''}-${tier2.maxQty || ''}`,
        '阶梯2单价(元)': tier2.priceRmb || '',
        '阶梯3数量': `${tier3.minQty || ''}-${tier3.maxQty || ''}`,
        '阶梯3单价(元)': tier3.priceRmb || '',
        '阶梯4数量': `${tier4.minQty || ''}-${tier4.maxQty || ''}`,
        '阶梯4单价(元)': tier4.priceRmb || '',
        '配置与备注': p.notes || ''
      };
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品梯度价格表');
    XLSX.writeFile(wb, `产品型号与梯度报价表_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Download Template for Importing
  const handleDownloadTemplate = () => {
    const templateRows = [
      {
        '产品型号': 'PKM-C022',
        '产品名称': '双臂平开门机全套',
        '分类': '平开门机',
        '单位': '套',
        '单件重量kg': 18,
        '成本价RMB': 420,
        '阶梯1起订': 1,
        '阶梯1封顶': 9,
        '阶梯1价格RMB': 750,
        '阶梯2起订': 10,
        '阶梯2封顶': 49,
        '阶梯2价格RMB': 650,
        '阶梯3起订': 50,
        '阶梯3封顶': 199,
        '阶梯3价格RMB': 580,
        '阶梯4起订': 200,
        '阶梯4封顶': 99999,
        '阶梯4价格RMB': 520,
        '备注说明': '标配电机2台+主控箱+遥控器2只'
      },
      {
        '产品型号': 'K508',
        '产品名称': '工业平移门开门机',
        '分类': '平移门机',
        '单位': '台',
        '单件重量kg': 14,
        '成本价RMB': 310,
        '阶梯1起订': 1,
        '阶梯1封顶': 9,
        '阶梯1价格RMB': 560,
        '阶梯2起订': 10,
        '阶梯2封顶': 49,
        '阶梯2价格RMB': 480,
        '阶梯3起订': 50,
        '阶梯3封顶': 199,
        '阶梯3价格RMB': 430,
        '阶梯4起订': 200,
        '阶梯4封顶': 99999,
        '阶梯4价格RMB': 390,
        '备注说明': '含齿条离合及限位配件'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品报价导入模板');
    XLSX.writeFile(wb, '产品报价与梯度价格导入模板.xlsx');
  };

  // Import Excel File
  const handleImportExcel = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(firstSheet);

        if (!Array.isArray(json) || json.length === 0) {
          alert('表格内容为空，请检查后重新导入');
          return;
        }

        const parsedProducts = json.map((row, idx) => {
          const model = String(row['产品型号'] || row['型号'] || `MODEL-${idx + 1}`).trim();
          const name = String(row['产品名称'] || row['产品名称/规格'] || row['规格'] || model).trim();
          const category = String(row['分类'] || row['品类分类'] || '默认分类').trim();
          const unit = String(row['单位'] || '件').trim();
          const weightKg = Number(row['单件重量kg'] || row['单件重量(kg)'] || row['重量']) || 1;
          const costPrice = Number(row['成本价RMB'] || row['单件成本(元)'] || row['成本']) || 0;
          const notes = String(row['备注说明'] || row['配置与备注'] || row['备注'] || '').trim();

          // Parse tiers
          const tiers = [];
          if (row['阶梯1起订'] !== undefined && row['阶梯1价格RMB'] !== undefined) {
            tiers.push({
              minQty: Number(row['阶梯1起订']) || 1,
              maxQty: Number(row['阶梯1封顶']) || 9,
              priceRmb: Number(row['阶梯1价格RMB']) || 0,
              priceUsd: Number((Number(row['阶梯1价格RMB']) / 6).toFixed(2)) || 0
            });
          }
          if (row['阶梯2起订'] !== undefined && row['阶梯2价格RMB'] !== undefined) {
            tiers.push({
              minQty: Number(row['阶梯2起订']) || 10,
              maxQty: Number(row['阶梯2封顶']) || 49,
              priceRmb: Number(row['阶梯2价格RMB']) || 0,
              priceUsd: Number((Number(row['阶梯2价格RMB']) / 6).toFixed(2)) || 0
            });
          }
          if (row['阶梯3起订'] !== undefined && row['阶梯3价格RMB'] !== undefined) {
            tiers.push({
              minQty: Number(row['阶梯3起订']) || 50,
              maxQty: Number(row['阶梯3封顶']) || 199,
              priceRmb: Number(row['阶梯3价格RMB']) || 0,
              priceUsd: Number((Number(row['阶梯3价格RMB']) / 6).toFixed(2)) || 0
            });
          }
          if (row['阶梯4起订'] !== undefined && row['阶梯4价格RMB'] !== undefined) {
            tiers.push({
              minQty: Number(row['阶梯4起订']) || 200,
              maxQty: Number(row['阶梯4封顶']) || 99999,
              priceRmb: Number(row['阶梯4价格RMB']) || 0,
              priceUsd: Number((Number(row['阶梯4价格RMB']) / 6).toFixed(2)) || 0
            });
          }

          // Fallback tier if none found
          if (tiers.length === 0) {
            const singlePrice = Number(row['单价'] || row['价格'] || row['单价(元)']) || 100;
            tiers.push({ minQty: 1, maxQty: 99999, priceRmb: singlePrice, priceUsd: Number((singlePrice / 6).toFixed(2)) });
          }

          return {
            id: 'prod-' + Date.now() + '-' + idx,
            model,
            name,
            category,
            unit,
            weightKg,
            costPrice,
            tiers,
            notes
          };
        });

        saveProducts(parsedProducts);
        if (parsedProducts.length > 0) {
          setSelectedModel(parsedProducts[0].model);
        }
        alert(`成功导入 ${parsedProducts.length} 个产品型号与梯度价格！`);
      } catch (err) {
        console.error('Failed to import products excel', err);
        alert('导入失败，请确保使用标准模板格式');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const q = searchQuery.trim().toLowerCase();
    return products.filter(p => 
      p.model.toLowerCase().includes(q) || 
      p.name.toLowerCase().includes(q) || 
      (p.category && p.category.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 rounded-2xl p-6 text-white shadow-md flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-xl">
              <Tag className="w-6 h-6 text-pink-200" />
            </div>
            <h1 className="text-xl font-black tracking-tight">产品报价与阶梯价格工作台</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-pink-400/20 border border-pink-300/30 text-pink-100 text-xs font-semibold">
              支持型号导入 · 阶梯数量自动核价 · 联动中通运费
            </span>
          </div>
          <p className="text-xs text-purple-100/90 leading-relaxed">
            您可以随时通过 Excel 批量导入产品型号、数量起订阶梯与对应价格；输入客户采购数量，系统自动秒级匹配最优阶梯单价，并一键合并中通国内运费生成正规报价单。
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <label className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>批量导入价格表Excel</span>
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportExcel} className="hidden" />
          </label>

          <button
            onClick={handleDownloadTemplate}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
            title="下载Excel导入标准模板"
          >
            <Download className="w-3.5 h-3.5" />
            <span>下载导入模板</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-white text-indigo-800 font-bold text-xs hover:bg-purple-50 shadow-sm transition-all flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
            <span>导出价格库Excel</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Quote Builder (Left) & Product Matrix (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Quotation Calculator Box (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-5 rounded bg-indigo-600" />
                <h2 className="font-bold text-slate-800 text-sm">核价与报价单生成器</h2>
              </div>
              <span className="text-[11px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">
                自动匹配数量阶梯
              </span>
            </div>

            {/* Selector Form */}
            <div className="space-y-3.5 text-xs">
              {/* Product Model Selector */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>选择产品型号 <span className="text-rose-500">*</span></span>
                  <span className="text-[10px] text-slate-400">共 {products.length} 个可用型号</span>
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold text-slate-800 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.model}>
                      {p.model} - {p.name} ({p.category})
                    </option>
                  ))}
                </select>

                {/* Selected Product Quick Meta */}
                {activeProduct && (
                  <div className="mt-1.5 p-2 bg-slate-50 rounded-lg text-[11px] text-slate-600 flex items-center justify-between">
                    <span>规格: <strong>{activeProduct.name}</strong></span>
                    <span>单重: <strong>{activeProduct.weightKg} kg/{activeProduct.unit}</strong></span>
                    <span>底价成本: <strong>¥{activeProduct.costPrice}</strong></span>
                  </div>
                )}
              </div>

              {/* Quantity Input */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>采购数量 ({activeProduct?.unit || '件'}) <span className="text-rose-500">*</span></span>
                  <span className="text-[10px] text-indigo-600 font-medium">
                    自动比对 {activeProduct?.tiers?.length || 0} 档阶梯单价
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="输入采购数量"
                    className="w-full px-3 py-2 text-sm font-black text-slate-900 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all pr-12"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-bold">{activeProduct?.unit || '件'}</span>
                </div>

                {/* Preset Quantity Chips */}
                <div className="flex items-center gap-1 mt-2 flex-wrap">
                  <span className="text-[10px] text-slate-400">数量预设:</span>
                  {[5, 20, 50, 100, 200, 500].map(q => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuantity(q)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-all ${
                        Number(quantity) === q
                          ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {q}{activeProduct?.unit || '件'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Matched Tier Highlight Banner */}
              {matchedTier && (
                <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-950 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>匹配阶梯: <strong>{matchedTier.minQty} - {matchedTier.maxQty >= 9999 ? '以上' : matchedTier.maxQty} {activeProduct.unit}</strong></span>
                    </span>
                    <span className="px-2 py-0.2 rounded text-[10px] bg-indigo-200 text-indigo-900 font-bold">
                      适用单价 ¥{matchedTier.priceRmb}
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-700">
                    折合美元: <strong>${matchedTier.priceUsd} USD</strong> · 单件毛利: <strong>¥{(matchedTier.priceRmb - (activeProduct.costPrice || 0)).toFixed(2)}</strong>
                  </p>
                </div>
              )}

              {/* Combined Zhongtong Shipping Option */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-sky-600" />
                    <span className="font-bold text-slate-800">联动中通快运国内运费</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeShipping}
                    onChange={(e) => setIncludeShipping(e.target.checked)}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                </label>

                {includeShipping && (
                  <div className="grid grid-cols-2 gap-2 pt-1 animate-in fade-in duration-150">
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-1">目的地省份:</span>
                      <select
                        value={shippingProvince}
                        onChange={(e) => setShippingProvince(e.target.value)}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white font-medium"
                      >
                        {PROVINCE_OPTIONS.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block mb-1">总计费重量:</span>
                      <div className="px-2 py-1 text-xs bg-slate-100 rounded text-slate-700 font-bold">
                        {quoteCalculation.totalWeight} kg
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Currency & Discount Controls */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">美元换算汇率</label>
                  <input
                    type="number"
                    step="0.01"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-bold text-slate-800 border border-slate-300 rounded-lg bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">特别商务折扣 (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={customDiscount}
                    onChange={(e) => setCustomDiscount(e.target.value)}
                    placeholder="0"
                    className="w-full px-2.5 py-1.5 text-xs font-bold text-slate-800 border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Quotation Summary Card */}
            <div className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/50 border-2 border-indigo-200 rounded-2xl p-4 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                <span className="font-bold text-slate-800 text-xs">报价核算总计</span>
                <span className="text-xs text-indigo-700 font-semibold">
                  {quantity} {activeProduct?.unit} × ¥{quoteCalculation.unitPriceRmb.toFixed(2)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-xl border border-indigo-200 shadow-2xs">
                  <span className="text-[10px] text-slate-400 block font-semibold">应收总额 (RMB含税)</span>
                  <div className="text-2xl font-black text-indigo-700 tracking-tight">
                    ¥ {quoteCalculation.totalRmb.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-purple-200 shadow-2xs">
                  <span className="text-[10px] text-slate-400 block font-semibold">应收总额 (USD参考)</span>
                  <div className="text-2xl font-black text-purple-700 tracking-tight">
                    $ {quoteCalculation.totalUsd.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              {/* Profitability indicators */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                <div>
                  <span className="text-[10px] text-slate-400 block">预估毛利额</span>
                  <strong className={`font-bold ${quoteCalculation.grossProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    ¥ {quoteCalculation.grossProfit.toFixed(2)} 元
                  </strong>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block">毛利率</span>
                  <strong className={`font-bold ${quoteCalculation.marginPercent >= 20 ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {quoteCalculation.marginPercent.toFixed(1)}%
                  </strong>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleCopyQuote}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-200" />
                    <span>已复制正式客户报价单！</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>生成并一键复制客户报价单</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Products Matrix Catalog (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-5 rounded bg-purple-600" />
                <h2 className="font-bold text-slate-800 text-sm">产品型号与梯度价格库</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const model = prompt('请输入新产品型号（如：PYM-B01）:');
                    if (!model) return;
                    const name = prompt('请输入产品名称/规格:', model);
                    const newProd = {
                      id: 'prod-' + Date.now(),
                      model: model.trim(),
                      name: name || model,
                      category: '自定义产品',
                      unit: '套',
                      weightKg: 10,
                      costPrice: 200,
                      tiers: [
                        { minQty: 1, maxQty: 19, priceRmb: 400, priceUsd: 66.67 },
                        { minQty: 20, maxQty: 99, priceRmb: 350, priceUsd: 58.33 },
                        { minQty: 100, maxQty: 99999, priceRmb: 300, priceUsd: 50.0 }
                      ],
                      notes: '新增产品'
                    };
                    saveProducts([newProd, ...products]);
                    setSelectedModel(newProd.model);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新建型号</span>
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索产品型号、名称或分类..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <span className="text-xs text-slate-400 shrink-0">共 {filteredProducts.length} 款型号</span>
            </div>

            {/* Product Cards List */}
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {filteredProducts.map((p) => {
                const isSelected = selectedModel === p.model;
                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-xl border transition-all space-y-2.5 cursor-pointer ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-50/40 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50/60'
                    }`}
                    onClick={() => setSelectedModel(p.model)}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-black text-xs">
                          {p.model}
                        </span>
                        <span className="font-bold text-slate-900 text-xs">{p.name}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                          {p.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500 text-[11px]">
                          单重: <strong>{p.weightKg}kg/{p.unit}</strong> · 成本: <strong>¥{p.costPrice}</strong>
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`确定删除型号 ${p.model} 吗？`)) {
                              const next = products.filter(x => x.id !== p.id);
                              saveProducts(next);
                            }
                          }}
                          className="p-1 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded"
                          title="删除此型号"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Tiers Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      {p.tiers.map((t, idx) => (
                        <div key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-200/70 text-center">
                          <span className="text-[10px] text-slate-500 block">
                            {t.minQty}-{t.maxQty >= 9999 ? '以上' : t.maxQty} {p.unit}
                          </span>
                          <span className="font-black text-indigo-700 text-xs block">
                            ¥{t.priceRmb}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            ${t.priceUsd}
                          </span>
                        </div>
                      ))}
                    </div>

                    {p.notes && (
                      <p className="text-[11px] text-slate-500 italic bg-white/80 p-1.5 rounded border border-slate-100">
                        {p.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Help Instructions */}
            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-500 space-y-1">
              <p>💡 <strong>关于批量导入价格表</strong>：点击右上角「下载导入模板」获取 Excel 表格，填入型号与不同数量区间的单价后一键导入，系统会自动解析并同步到云端。</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
