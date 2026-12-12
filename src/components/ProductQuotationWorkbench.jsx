import React, { useState, useMemo, useEffect } from 'react';
import { 
  Package, 
  DollarSign, 
  Layers, 
  Plus, 
  Trash2, 
  Edit3, 
  Upload, 
  FileSpreadsheet, 
  Download, 
  Search, 
  Check, 
  Copy, 
  Truck, 
  Sparkles, 
  Calculator, 
  Tag, 
  ArrowRight,
  RefreshCw,
  ShoppingCart,
  Percent,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Info
} from 'lucide-react';
import * as XLSX from 'xlsx';
import machinePriceCatalog from '../data/machinePriceCatalog.json';
import { calculateZhongtongShipping, PROVINCE_OPTIONS } from '../data/zhongtongShippingData';

const STORAGE_CATALOG_KEY = 'b2b_sales_machine_catalog_v2';
const STORAGE_ITEMS_KEY = 'b2b_sales_quote_items_v2';
const STORAGE_SETTINGS_KEY = 'b2b_sales_quote_settings_v2';

// 默认基础汇率：1 USD = 6.5 RMB
const DEFAULT_RATE = 6.5;

export default function ProductQuotationWorkbench({ onNavigateTab }) {
  // 1. 价格库（内置《机械价格表X2208》全部30款整机+56款配件，支持用户自主导入或编辑）
  const [catalog, setCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CATALOG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load local catalog', e);
    }
    return machinePriceCatalog;
  });

  // 2. 汇率设置（默认 1 美金 = 6.5 RMB）
  const [exchangeRate, setExchangeRate] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.exchangeRate) return String(parsed.exchangeRate);
      }
    } catch (e) {}
    return '6.5';
  });

  // 3. 客户名称 / 询价主题
  const [quoteCustomer, setQuoteCustomer] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('含包装、出厂含税价，30天内有效。');
  const [customDiscount, setCustomDiscount] = useState(0); // 折扣率 0%
  const [includeShipping, setIncludeShipping] = useState(false);
  const [shippingProvince, setShippingProvince] = useState('广东');
  const [copied, setCopied] = useState(false);

  // 4. 当前选中的待添加商品或快速核价商品
  const [selectedProductId, setSelectedProductId] = useState(() => {
    return machinePriceCatalog[0]?.id || 'prod-mach-1';
  });
  const [activeTabCategory, setActiveTabCategory] = useState('ALL'); // ALL | MACHINE | PART
  const [searchCatalogQuery, setSearchCatalogQuery] = useState('');

  // 5. 报价商品清单（支持多商品组合计算总价，每一项的型号、单价、数量均可单独便捷修改！）
  const [quoteItems, setQuoteItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    // 默认预置 1 个热门型号
    const initProd = machinePriceCatalog[0];
    return [
      {
        id: 'item-1',
        productId: initProd?.id || 'prod-mach-1',
        model: initProd?.model || 'PYM-A2201',
        name: initProd?.name || 'PYM-A2201 (600KGS)',
        spec: initProd?.spec || '600KGS',
        unit: initProd?.unit || '台',
        quantity: 50,
        // 是否手动重写单价
        isCustomPrice: false,
        priceRmb: 468, // 31-100 台匹配阶梯价
        matchedTierLabel: '31-100台',
        notes: ''
      }
    ];
  });

  // 持久化 catalog
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(catalog));
    } catch (e) {}
  }, [catalog]);

  // 持久化 quoteItems
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(quoteItems));
    } catch (e) {}
  }, [quoteItems]);

  // 持久化 settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify({ exchangeRate }));
    } catch (e) {}
  }, [exchangeRate]);

  // 数值转换汇率
  const fxRate = useMemo(() => {
    const rate = parseFloat(exchangeRate);
    return rate > 0 ? rate : DEFAULT_RATE;
  }, [exchangeRate]);

  // 过滤后的价格库产品列表
  const filteredCatalog = useMemo(() => {
    return catalog.filter(p => {
      const matchCat = activeTabCategory === 'ALL' || p.type === activeTabCategory;
      const q = searchCatalogQuery.trim().toLowerCase();
      const matchQuery = !q || 
        p.model.toLowerCase().includes(q) || 
        p.name.toLowerCase().includes(q) || 
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.spec && p.spec.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [catalog, activeTabCategory, searchCatalogQuery]);

  // 当前选中的产品对象
  const activeProduct = useMemo(() => {
    return catalog.find(p => p.id === selectedProductId) || catalog[0] || null;
  }, [catalog, selectedProductId]);

  // 根据数量查找商品匹配的阶梯价
  const getProductPriceForQty = (prod, qty) => {
    if (!prod) return { priceRmb: 0, tierLabel: '无单价' };
    const q = Number(qty) || 1;
    if (!prod.tiers || prod.tiers.length === 0) {
      return { priceRmb: prod.basePriceRmb || 0, tierLabel: '统一价' };
    }
    // 匹配在区间的档位
    const matched = prod.tiers.find(t => q >= t.minQty && q <= t.maxQty);
    if (matched) {
      return { priceRmb: matched.priceRmb, tierLabel: matched.label };
    }
    // 超出最大区间时使用最后一档（最优惠档）
    const lastTier = prod.tiers[prod.tiers.length - 1];
    if (q >= lastTier.minQty) {
      return { priceRmb: lastTier.priceRmb, tierLabel: lastTier.label };
    }
    // 否则取首档
    return { priceRmb: prod.tiers[0].priceRmb, tierLabel: prod.tiers[0].label };
  };

  // 添加商品到报价清单
  const handleAddItemToQuote = (prod) => {
    const targetProd = prod || activeProduct;
    if (!targetProd) return;
    const defaultQty = 10;
    const { priceRmb, tierLabel } = getProductPriceForQty(targetProd, defaultQty);

    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: targetProd.id,
      model: targetProd.model,
      name: targetProd.name,
      spec: targetProd.spec || '',
      unit: targetProd.unit || '台',
      quantity: defaultQty,
      isCustomPrice: false,
      priceRmb: priceRmb,
      matchedTierLabel: tierLabel,
      notes: targetProd.remarks || ''
    };

    setQuoteItems(prev => [...prev, newItem]);
  };

  // 修改清单项的数量（如果不处于手动自定义价格状态，自动重新匹配阶梯价）
  const handleUpdateItemQty = (itemId, newQty) => {
    const qty = Math.max(1, parseInt(newQty, 10) || 1);
    setQuoteItems(prev => prev.map(item => {
      if (item.id === itemId) {
        let updatedPrice = item.priceRmb;
        let tierLabel = item.matchedTierLabel;
        if (!item.isCustomPrice) {
          const originalProd = catalog.find(p => p.id === item.productId);
          if (originalProd) {
            const matched = getProductPriceForQty(originalProd, qty);
            updatedPrice = matched.priceRmb;
            tierLabel = matched.tierLabel;
          }
        }
        return {
          ...item,
          quantity: qty,
          priceRmb: updatedPrice,
          matchedTierLabel: tierLabel
        };
      }
      return item;
    }));
  };

  // 单独便捷修改型号名称
  const handleUpdateItemModel = (itemId, newModel) => {
    setQuoteItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return { ...item, model: newModel };
      }
      return item;
    }));
  };

  // 单独便捷修改人民币价格（会自动换算对应美金）
  const handleUpdateItemPriceRmb = (itemId, newPrice) => {
    const val = parseFloat(newPrice) || 0;
    setQuoteItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          priceRmb: val,
          isCustomPrice: true,
          matchedTierLabel: '自定义单价'
        };
      }
      return item;
    }));
  };

  // 恢复为原阶梯价格
  const handleResetItemTierPrice = (itemId) => {
    setQuoteItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const originalProd = catalog.find(p => p.id === item.productId);
        if (originalProd) {
          const matched = getProductPriceForQty(originalProd, item.quantity);
          return {
            ...item,
            isCustomPrice: false,
            priceRmb: matched.priceRmb,
            matchedTierLabel: matched.tierLabel
          };
        }
      }
      return item;
    }));
  };

  // 删除清单项
  const handleRemoveItem = (itemId) => {
    setQuoteItems(prev => prev.filter(i => i.id !== itemId));
  };

  // 清空清单
  const handleClearAllItems = () => {
    if (window.confirm('确定要清空当前的全部报价清单吗？')) {
      setQuoteItems([]);
    }
  };

  // 重置价格库为《机械价格表X2208》标准官方底价
  const handleResetCatalog = () => {
    if (window.confirm('确定要恢复为《机械价格表X2208》原始官方价格表吗？（共30款整机+56款配件）')) {
      setCatalog(machinePriceCatalog);
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(machinePriceCatalog));
      alert('已成功恢复《机械价格表X2208》官方价格库！');
    }
  };

  // 计算多商品汇总总额
  const quoteSummary = useMemo(() => {
    let totalItemsQty = 0;
    let subtotalRmb = 0;

    quoteItems.forEach(item => {
      const q = Number(item.quantity) || 0;
      const p = Number(item.priceRmb) || 0;
      totalItemsQty += q;
      subtotalRmb += q * p;
    });

    // 折扣计算
    const disc = Math.min(100, Math.max(0, Number(customDiscount) || 0));
    const discountMultiplier = 1 - disc / 100;
    const discountedSubtotalRmb = subtotalRmb * discountMultiplier;
    const subtotalUsd = discountedSubtotalRmb / fxRate;

    // 国内物流计算（估算整机按15kg/台，配件按1kg/件）
    let estWeight = 0;
    quoteItems.forEach(item => {
      const isMach = item.unit === '台' || item.unit === '套';
      estWeight += (isMach ? 14 : 1) * (Number(item.quantity) || 0);
    });

    let shippingRmb = 0;
    let shippingText = '不含运费';
    if (includeShipping && estWeight > 0) {
      const shipRes = calculateZhongtongShipping({
        province: shippingProvince,
        weightKg: estWeight,
        exchangeRate: fxRate
      });
      shippingRmb = shipRes.rawRmb || 0;
      shippingText = `中通快运发往${shippingProvince} (${estWeight}kg): ¥${shippingRmb.toFixed(2)}`;
    }

    const grandTotalRmb = discountedSubtotalRmb + shippingRmb;
    const grandTotalUsd = grandTotalRmb / fxRate;

    return {
      totalItemsQty,
      subtotalRmb,
      discountedSubtotalRmb,
      subtotalUsd,
      estWeight,
      shippingRmb,
      shippingText,
      grandTotalRmb,
      grandTotalUsd,
      disc
    };
  }, [quoteItems, customDiscount, fxRate, includeShipping, shippingProvince]);

  // 一键复制正规中英文双币种客户报价单
  const handleCopyQuoteSheet = () => {
    if (quoteItems.length === 0) {
      alert('报价清单为空，请先添加需要报价的产品！');
      return;
    }

    const itemsText = quoteItems.map((item, idx) => {
      const rmbPrice = Number(item.priceRmb) || 0;
      const usdPrice = rmbPrice / fxRate;
      const totalRmb = rmbPrice * item.quantity;
      const totalUsd = totalRmb / fxRate;
      return `${idx + 1}. 【${item.model}】 ${item.name}\n` +
        `   数量: ${item.quantity} ${item.unit} | 单价: ¥${rmbPrice.toFixed(2)} ($${usdPrice.toFixed(2)} USD)\n` +
        `   小计: ¥${totalRmb.toFixed(2)} RMB ($${totalUsd.toFixed(2)} USD)${item.matchedTierLabel ? ` (${item.matchedTierLabel})` : ''}`;
    }).join('\n\n');

    const fullText = 
      `========================================\n` +
      `       B2B 机械产品正式报价单 (Quotation)\n` +
      `========================================\n` +
      (quoteCustomer ? `客户名称 / 询价人：${quoteCustomer}\n` : '') +
      `报价日期：${new Date().toLocaleDateString('zh-CN')} ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}\n` +
      `币种汇率：1 USD = ${fxRate} RMB\n` +
      `----------------------------------------\n` +
      `【报价产品明细】：\n\n` +
      `${itemsText}\n` +
      `----------------------------------------\n` +
      `产品项数：${quoteItems.length} 款 | 总采购量：${quoteSummary.totalItemsQty} 件\n` +
      (quoteSummary.disc > 0 ? `商务优惠折扣：${quoteSummary.disc}% OFF\n` : '') +
      (includeShipping ? `国内中通运费：${quoteSummary.shippingText}\n` : '') +
      `========================================\n` +
      `【人民币总计】：¥ ${quoteSummary.grandTotalRmb.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} RMB\n` +
      `【美金总计 (USD)】：$ ${quoteSummary.grandTotalUsd.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD\n` +
      `========================================\n` +
      `说明与条款：${quoteNotes}\n` +
      `（本报价来源于《机械价格表X2208》标准体系）`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 导出报价单 Excel 文件
  const handleExportQuoteExcel = () => {
    if (quoteItems.length === 0) {
      alert('报价清单为空，无法导出 Excel！');
      return;
    }

    const excelRows = quoteItems.map((item, idx) => {
      const rmbPrice = Number(item.priceRmb) || 0;
      const usdPrice = Number((rmbPrice / fxRate).toFixed(2));
      const totalRmb = Number((rmbPrice * item.quantity).toFixed(2));
      const totalUsd = Number((totalRmb / fxRate).toFixed(2));

      return {
        '序号': idx + 1,
        '产品型号': item.model,
        '规格 / 说明': item.name,
        '采购数量': item.quantity,
        '单位': item.unit,
        '人民币单价 (RMB)': rmbPrice,
        '美金单价 (USD)': usdPrice,
        '人民币小计 (RMB)': totalRmb,
        '美金小计 (USD)': totalUsd,
        '匹配档位 / 定价说明': item.matchedTierLabel || '',
        '备注': item.notes || ''
      };
    });

    // 尾部增加汇总行
    excelRows.push({
      '序号': '总计',
      '产品型号': `共 ${quoteItems.length} 款产品`,
      '规格 / 说明': quoteCustomer ? `客户: ${quoteCustomer}` : '',
      '采购数量': quoteSummary.totalItemsQty,
      '单位': '件',
      '人民币单价 (RMB)': `汇率 1 USD = ${fxRate} RMB`,
      '美金单价 (USD)': includeShipping ? `含运费¥${quoteSummary.shippingRmb}` : '不含运',
      '人民币小计 (RMB)': Number(quoteSummary.grandTotalRmb.toFixed(2)),
      '美金小计 (USD)': Number(quoteSummary.grandTotalUsd.toFixed(2)),
      '匹配档位 / 定价说明': quoteSummary.disc > 0 ? `已享折扣 ${quoteSummary.disc}%` : '全价',
      '备注': quoteNotes
    });

    const ws = XLSX.utils.json_to_sheet(excelRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品正式报价单');
    XLSX.writeFile(wb, `B2B机械产品报价单_${quoteCustomer || '客户'}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* 顶部醒目标题 Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 rounded-2xl p-6 text-white shadow-md flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-xl">
              <Calculator className="w-6 h-6 text-indigo-200" />
            </div>
            <h1 className="text-xl font-black tracking-tight">机械产品报价工作台 (X2208体系)</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-100 text-xs font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>已导入《机械价格表X2208》全部型号与阶梯底价</span>
            </span>
          </div>
          <p className="text-xs text-blue-100/90 leading-relaxed">
            支持选择型号自动匹配数量阶梯单价，型号与单价随时可单独便捷编辑。内置双币种实时自动换算（默认 1 美金 = {exchangeRate} RMB），可输入客户数量一键核算总价格，并支持联动中通运费与一键复制正规中英双币报价单。
          </p>
        </div>

        {/* 顶部操作快捷按钮 */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleResetCatalog}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
            title="恢复《机械价格表X2208》30款整机+56款配件标准底价"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>恢复官方价格表底价</span>
          </button>

          <button
            onClick={handleExportQuoteExcel}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            title="导出当前报价单到 Excel 表格"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>导出报价单 Excel</span>
          </button>
        </div>
      </div>

      {/* 汇率与客户基础参数栏 */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          {/* 美元汇率设置 */}
          <div className="flex items-center gap-2 bg-indigo-50/70 px-3 py-2 rounded-xl border border-indigo-200">
            <DollarSign className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-bold text-indigo-900">美金换算汇率:</span>
            <div className="flex items-center gap-1">
              <span className="text-slate-500">1 USD =</span>
              <input
                type="number"
                step="0.01"
                min="0.1"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                className="w-16 px-1.5 py-1 text-center font-black text-indigo-700 bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                title="您可以根据当前银行外汇牌价实时修改，默认 6.5"
              />
              <span className="text-indigo-900 font-bold">RMB</span>
            </div>
            <span className="text-[10px] text-indigo-500 font-normal">（修改后全单自动重算美金）</span>
          </div>

          {/* 客户名称 */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">询价客户/项目:</span>
            <input
              type="text"
              placeholder="如：土耳其 MUSTAFA / 外贸采购单"
              value={quoteCustomer}
              onChange={(e) => setQuoteCustomer(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-800 font-medium w-56"
            />
          </div>

          {/* 商务折扣 */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">整单特别折扣:</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="99"
                value={customDiscount}
                onChange={(e) => setCustomDiscount(e.target.value)}
                className="w-14 px-2 py-1 text-center font-bold text-slate-800 border border-slate-300 rounded-lg bg-white"
              />
              <span className="text-slate-500 font-bold">% OFF</span>
            </div>
          </div>
        </div>

        {/* 运费联动开关 */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-700">
            <input
              type="checkbox"
              checked={includeShipping}
              onChange={(e) => setIncludeShipping(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
            />
            <Truck className="w-4 h-4 text-sky-600" />
            <span>联动中通运费</span>
          </label>

          {includeShipping && (
            <select
              value={shippingProvince}
              onChange={(e) => setShippingProvince(e.target.value)}
              className="px-2 py-1 border border-slate-300 rounded-lg bg-white font-medium text-slate-700"
            >
              {PROVINCE_OPTIONS.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* 主工作区：左侧快速选型与价格库 (5列) + 右侧多商品总报价清单 (7列) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 左侧：产品型号与阶梯底价速选库 */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-4 rounded bg-indigo-600" />
                <h2 className="font-bold text-slate-800 text-sm">《机械价格表X2208》型号速选库</h2>
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                共 {catalog.length} 款产品 (30整机+56配件)
              </span>
            </div>

            {/* 大类切换 Tab */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setActiveTabCategory('ALL')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTabCategory === 'ALL'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                全部 ({catalog.length})
              </button>
              <button
                onClick={() => setActiveTabCategory('MACHINE')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTabCategory === 'MACHINE'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                整机系列 (30款)
              </button>
              <button
                onClick={() => setActiveTabCategory('PART')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTabCategory === 'PART'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                配件系列 (56款)
              </button>
            </div>

            {/* 搜索框 */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="搜索型号，如 PYM-A2201, PKM-C01, 齿条..."
                value={searchCatalogQuery}
                onChange={(e) => setSearchCatalogQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
              />
            </div>

            {/* 型号列表滚动区 */}
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {filteredCatalog.map(prod => {
                const isSelected = activeProduct?.id === prod.id;
                const usdBase = (prod.basePriceRmb / fxRate).toFixed(2);

                return (
                  <div
                    key={prod.id}
                    onClick={() => setSelectedProductId(prod.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-400 shadow-2xs ring-1 ring-indigo-400/40'
                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                            {prod.model}
                          </span>
                          <span className="font-bold text-slate-900 text-xs">
                            {prod.name}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          <span>{prod.category}</span>
                          {prod.spec && <span> · 规格: {prod.spec}</span>}
                          {prod.remarks && <span className="text-amber-700 ml-1">({prod.remarks})</span>}
                        </div>
                      </div>

                      {/* 基础价格与快捷添加按钮 */}
                      <div className="text-right shrink-0">
                        <div className="font-black text-indigo-700 text-sm">
                          ¥{prod.basePriceRmb} <span className="text-[10px] text-slate-400 font-normal">/ {prod.unit}</span>
                        </div>
                        <div className="text-[10px] font-bold text-emerald-600">
                          ${usdBase} USD
                        </div>
                      </div>
                    </div>

                    {/* 阶梯价格展开展示 */}
                    {prod.tiers && prod.tiers.length > 1 && (
                      <div className="bg-slate-50/90 rounded-lg p-2 border border-slate-200/80">
                        <div className="text-[10px] font-semibold text-slate-500 mb-1 flex items-center justify-between">
                          <span>数量区间阶梯单价:</span>
                          <span className="text-indigo-600 font-bold">按量自动打折</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          {prod.tiers.map((t, idx) => {
                            const usdTier = (t.priceRmb / fxRate).toFixed(2);
                            return (
                              <div key={idx} className="bg-white p-1 rounded border border-slate-200/70 text-[10px]">
                                <span className="text-slate-400 block truncate">{t.label}</span>
                                <span className="font-black text-slate-800 block">¥{t.priceRmb}</span>
                                <span className="text-emerald-700 font-medium block">${usdTier}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 加入报价单按钮 */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddItemToQuote(prod);
                      }}
                      className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>添加到客户报价清单</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右侧：多商品组合报价单与总价核算器 (7列) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 space-y-4">
            
            {/* 顶栏控制 */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-4 rounded bg-emerald-600" />
                <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <span>客户需求产品报价清单</span>
                  <span className="px-2 py-0.2 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                    已选 {quoteItems.length} 款
                  </span>
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearAllItems}
                  className="text-xs text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors"
                  title="清空当前清单"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空清单</span>
                </button>
              </div>
            </div>

            {/* 清单项列表 */}
            {quoteItems.length === 0 ? (
              <div className="p-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl space-y-2">
                <ShoppingCart className="w-10 h-10 mx-auto text-slate-300" />
                <p className="font-bold text-slate-600 text-xs">当前报价清单为空</p>
                <p className="text-[11px] text-slate-400">
                  请从左侧型号速选库点击「添加到客户报价清单」，即可自动核算并组合总价
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {quoteItems.map((item, index) => {
                  const rmbPrice = Number(item.priceRmb) || 0;
                  const usdPrice = rmbPrice / fxRate;
                  const rowSubtotalRmb = rmbPrice * (Number(item.quantity) || 0);
                  const rowSubtotalUsd = rowSubtotalRmb / fxRate;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200 space-y-2.5 transition-all hover:border-slate-300 hover:bg-slate-50"
                    >
                      {/* 第一行：序号、型号输入修改、产品规格、移除按钮 */}
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                          <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-mono text-[10px] font-bold">
                            {index + 1}
                          </span>

                          {/* 型号名称便捷输入修改 */}
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-medium">型号:</span>
                            <input
                              type="text"
                              value={item.model}
                              onChange={(e) => handleUpdateItemModel(item.id, e.target.value)}
                              className="px-2 py-1 text-xs font-black font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-32"
                              title="您可以随时直接修改产品型号名称"
                            />
                          </div>

                          <span className="text-xs font-bold text-slate-800 truncate" title={item.name}>
                            {item.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.isCustomPrice && (
                            <button
                              onClick={() => handleResetItemTierPrice(item.id)}
                              className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5"
                              title="重置为官方阶梯底价"
                            >
                              <RefreshCw className="w-2.5 h-2.5" />
                              <span>恢复阶梯价</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="从清单中删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* 第二行：数量输入、单价（RMB/USD）编辑修改、小计计算 */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-white p-2.5 rounded-lg border border-slate-200/80 text-xs">
                        
                        {/* 数量输入 (3列) */}
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            采购数量 ({item.unit})
                          </label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleUpdateItemQty(item.id, e.target.value)}
                              className="w-full px-2 py-1 text-xs font-black text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                            <span className="text-[11px] text-slate-400 font-bold shrink-0">{item.unit}</span>
                          </div>
                        </div>

                        {/* 人民币单价（可便捷直接编辑！）(4列) */}
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5 flex items-center justify-between">
                            <span>核定单价 (RMB)</span>
                            <span className="text-[9px] text-indigo-600 font-bold">{item.matchedTierLabel}</span>
                          </label>
                          <div className="flex items-center gap-1">
                            <span className="text-slate-400 font-bold">¥</span>
                            <input
                              type="number"
                              step="0.01"
                              value={item.priceRmb}
                              onChange={(e) => handleUpdateItemPriceRmb(item.id, e.target.value)}
                              className="w-full px-2 py-1 text-xs font-black text-indigo-700 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                              title="单价随时可以手动修改，修改后自动同步换算美金与小计"
                            />
                          </div>
                        </div>

                        {/* 美金单价自动换算 (2列) */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            美金单价 (USD)
                          </label>
                          <div className="font-black text-emerald-700 text-xs py-1">
                            ${usdPrice.toFixed(2)}
                          </div>
                        </div>

                        {/* 该商品小计 (3列) */}
                        <div className="sm:col-span-3 text-right">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            商品小计 (RMB / USD)
                          </label>
                          <div className="font-black text-slate-900 text-xs">
                            ¥{rowSubtotalRmb.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-600">
                            ${rowSubtotalUsd.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 报价单核算汇总卡片 */}
            <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 rounded-2xl p-5 text-white space-y-4 shadow-lg">
              <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3">
                <span className="font-bold text-indigo-200 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>最终核算客户总价 (双币种报价)</span>
                </span>
                <span className="text-[11px] text-slate-300 font-medium">
                  采购总数: <strong className="text-white font-black">{quoteSummary.totalItemsQty}</strong> 件
                  {includeShipping && ` · 预估毛重约 ${quoteSummary.estWeight} kg`}
                </span>
              </div>

              {/* 双币种总价大卡片 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* 人民币总额 */}
                <div className="p-4 bg-white/10 rounded-xl border border-white/15 backdrop-blur-md space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-indigo-200 font-semibold">人民币报价总额 (RMB)</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/30 text-indigo-200 font-mono">
                      含税含包装
                    </span>
                  </div>
                  <div className="text-3xl font-black text-white tracking-tight">
                    ¥ {quoteSummary.grandTotalRmb.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  {quoteSummary.disc > 0 && (
                    <div className="text-[11px] text-pink-300">
                      已享受 {quoteSummary.disc}% 折扣优惠 (原价: ¥{quoteSummary.subtotalRmb.toFixed(2)})
                    </div>
                  )}
                  {includeShipping && (
                    <div className="text-[11px] text-sky-300">
                      含中通国内运费：¥{quoteSummary.shippingRmb.toFixed(2)} ({shippingProvince})
                    </div>
                  )}
                </div>

                {/* 美元总额 */}
                <div className="p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/30 backdrop-blur-md space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-200 font-semibold">美金折算总额 (USD)</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-200 font-mono">
                      1 USD = {fxRate} RMB
                    </span>
                  </div>
                  <div className="text-3xl font-black text-emerald-400 tracking-tight">
                    $ {quoteSummary.grandTotalUsd.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-[11px] text-emerald-200/80">
                    适用于外贸离岸美金收汇 / 信用证结汇
                  </div>
                </div>
              </div>

              {/* 报价单备忘条款 */}
              <div>
                <label className="block text-[11px] text-indigo-200 font-medium mb-1">
                  报价单商务条款 / 备忘说明:
                </label>
                <input
                  type="text"
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-xs focus:bg-white/20 focus:outline-none"
                />
              </div>

              {/* 快捷操作按钮 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopyQuoteSheet}
                  className="py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>已复制正规中英双币报价单文本！</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>一键复制客户正规报价单文本</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleExportQuoteExcel}
                  className="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>导出正式报价单 Excel 文档</span>
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
