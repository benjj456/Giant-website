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
  Info,
  X,
  Settings,
  Scale,
  Box,
  Sliders,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import * as XLSX from 'xlsx';
import machinePriceCatalog from '../data/machinePriceCatalog.json';
import { calculateZhongtongShipping, PROVINCE_OPTIONS, findProvinceRate } from '../data/zhongtongShippingData';

const STORAGE_CATALOG_KEY = 'b2b_sales_machine_catalog_v2';
const STORAGE_ITEMS_KEY = 'b2b_sales_quote_items_v2';
const STORAGE_SETTINGS_KEY = 'b2b_sales_quote_settings_v2';

// 默认基础汇率：1 USD = 6.5 RMB
const DEFAULT_RATE = 6.5;

// 美金取整函数：按用户明确标注“无论什么产品报价如果换算成美金有小数，省略小数，自动取整”
const roundUsd = (rmb, rate) => {
  const r = parseFloat(rate) || DEFAULT_RATE;
  const num = (parseFloat(rmb) || 0) / r;
  return Math.round(num);
};

// 默认包装尺寸和重量预设辅助
const getProductDimensions = (prod) => {
  const isMach = prod?.type === 'MACHINE' || prod?.unit === '台' || prod?.unit === '套';
  return {
    weightKg: prod?.weightKg !== undefined ? Number(prod.weightKg) : (isMach ? 14 : 1),
    lengthCm: prod?.lengthCm !== undefined ? Number(prod.lengthCm) : (isMach ? 40 : 20),
    widthCm: prod?.widthCm !== undefined ? Number(prod.widthCm) : (isMach ? 30 : 15),
    heightCm: prod?.heightCm !== undefined ? Number(prod.heightCm) : (isMach ? 25 : 10),
  };
};

export default function ProductQuotationWorkbench({ onNavigateTab }) {
  // 1. 价格库（内置《机械价格表X2208》全部30款整机+56款配件，支持用户自主导入或编辑）
  const [catalog, setCatalog] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CATALOG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(p => ({
            ...p,
            ...getProductDimensions(p)
          }));
        }
      }
    } catch (e) {
      console.error('Failed to load local catalog', e);
    }
    return machinePriceCatalog.map(p => ({
      ...p,
      ...getProductDimensions(p)
    }));
  });

  // 2. 汇率设置（默认 1 美金 = 6.5 RMB，支持手动修改并全单实时联动）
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

  // 5. 手动添加新产品型号面板展开状态与表单状态
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    model: '',
    name: '',
    type: 'MACHINE',
    category: '整机系列',
    spec: '',
    unit: '台',
    basePriceRmb: '',
    weightKg: '',
    lengthCm: '',
    widthCm: '',
    heightCm: '',
    remarks: ''
  });

  // 6. 编辑产品参数与尺寸重量弹窗状态
  const [editingProduct, setEditingProduct] = useState(null);

  // 7. 报价商品清单（支持多商品组合计算总价，每一项的型号、单价、数量、包装重量均可单独便捷修改）
  const [quoteItems, setQuoteItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(item => ({
            ...item,
            ...getProductDimensions(item)
          }));
        }
      }
    } catch (e) {}
    // 默认预置 1 个热门型号
    const initProd = machinePriceCatalog[0];
    const dims = getProductDimensions(initProd);
    return [
      {
        id: 'item-1',
        productId: initProd?.id || 'prod-mach-1',
        model: initProd?.model || 'PYM-A2201',
        name: initProd?.name || 'PYM-A2201 (600KGS)',
        spec: initProd?.spec || '600KGS',
        unit: initProd?.unit || '台',
        quantity: 50,
        isCustomPrice: false,
        priceRmb: 468, // 31-100 台匹配阶梯价
        matchedTierLabel: '31-100台',
        notes: '',
        ...dims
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
        (p.model && p.model.toLowerCase().includes(q)) || 
        (p.name && p.name.toLowerCase().includes(q)) || 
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
    const matched = prod.tiers.find(t => q >= t.minQty && q <= t.maxQty);
    if (matched) {
      return { priceRmb: matched.priceRmb, tierLabel: matched.label };
    }
    const lastTier = prod.tiers[prod.tiers.length - 1];
    if (q >= lastTier.minQty) {
      return { priceRmb: lastTier.priceRmb, tierLabel: lastTier.label };
    }
    return { priceRmb: prod.tiers[0].priceRmb, tierLabel: prod.tiers[0].label };
  };

  // 添加商品到报价清单
  const handleAddItemToQuote = (prod) => {
    const targetProd = prod || activeProduct;
    if (!targetProd) return;
    const defaultQty = 10;
    const { priceRmb, tierLabel } = getProductPriceForQty(targetProd, defaultQty);
    const dims = getProductDimensions(targetProd);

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
      notes: targetProd.remarks || '',
      ...dims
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

  // 单独便捷修改人民币价格（会自动换算对应美金，美金自动取整）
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
      const resetList = machinePriceCatalog.map(p => ({
        ...p,
        ...getProductDimensions(p)
      }));
      setCatalog(resetList);
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(resetList));
      alert('已成功恢复《机械价格表X2208》官方价格库！');
    }
  };

  // 手动新增产品型号处理
  const handleCreateNewProduct = (e) => {
    e.preventDefault();
    if (!newProductForm.model.trim()) {
      alert('请输入产品型号名称！');
      return;
    }
    const priceNum = parseFloat(newProductForm.basePriceRmb);
    if (isNaN(priceNum) || priceNum < 0) {
      alert('请输入有效的人民币单价！');
      return;
    }

    const isMachine = newProductForm.type === 'MACHINE';
    const newProd = {
      id: `prod-custom-${Date.now()}`,
      type: newProductForm.type,
      category: isMachine ? '整机-自定义新增' : '配件-自定义新增',
      model: newProductForm.model.trim(),
      name: newProductForm.name.trim() || newProductForm.model.trim(),
      spec: newProductForm.spec.trim(),
      unit: newProductForm.unit || (isMachine ? '台' : '件'),
      basePriceRmb: priceNum,
      weightKg: parseFloat(newProductForm.weightKg) || (isMachine ? 14 : 1),
      lengthCm: parseFloat(newProductForm.lengthCm) || (isMachine ? 40 : 20),
      widthCm: parseFloat(newProductForm.widthCm) || (isMachine ? 30 : 15),
      heightCm: parseFloat(newProductForm.heightCm) || (isMachine ? 25 : 10),
      remarks: newProductForm.remarks.trim() || '手动添加',
      tiers: [
        { label: '统一单价', minQty: 1, maxQty: 99999, priceRmb: priceNum }
      ]
    };

    setCatalog(prev => [newProd, ...prev]);
    setSelectedProductId(newProd.id);
    setIsAddPanelOpen(false);

    // 重置表单
    setNewProductForm({
      model: '',
      name: '',
      type: 'MACHINE',
      category: '整机系列',
      spec: '',
      unit: '台',
      basePriceRmb: '',
      weightKg: '',
      lengthCm: '',
      widthCm: '',
      heightCm: '',
      remarks: ''
    });

    alert(`成功添加新产品型号【${newProd.model}】！RMB单价: ¥${newProd.basePriceRmb}，折算美金: $${roundUsd(newProd.basePriceRmb, fxRate)} USD`);
  };

  // 保存正在编辑的产品详细参数（包括单价、重量、长宽高尺寸）
  const handleSaveProductEdit = (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    const priceNum = parseFloat(editingProduct.basePriceRmb);
    if (isNaN(priceNum) || priceNum < 0) {
      alert('请输入有效的人民币单价！');
      return;
    }

    const updatedProd = {
      ...editingProduct,
      basePriceRmb: priceNum,
      weightKg: parseFloat(editingProduct.weightKg) || 0,
      lengthCm: parseFloat(editingProduct.lengthCm) || 0,
      widthCm: parseFloat(editingProduct.widthCm) || 0,
      heightCm: parseFloat(editingProduct.heightCm) || 0,
    };

    // 同步更新 catalog
    setCatalog(prev => prev.map(p => p.id === updatedProd.id ? updatedProd : p));

    // 同步更新当前报价清单中的同款商品数据
    setQuoteItems(prev => prev.map(item => {
      if (item.productId === updatedProd.id) {
        return {
          ...item,
          model: updatedProd.model,
          name: updatedProd.name,
          unit: updatedProd.unit,
          weightKg: updatedProd.weightKg,
          lengthCm: updatedProd.lengthCm,
          widthCm: updatedProd.widthCm,
          heightCm: updatedProd.heightCm,
          priceRmb: updatedProd.basePriceRmb,
          isCustomPrice: false
        };
      }
      return item;
    }));

    setEditingProduct(null);
  };

  // 计算多商品汇总总额与精准体积重量运费核算
  const quoteSummary = useMemo(() => {
    let totalItemsQty = 0;
    let subtotalRmb = 0;

    // 物流运费精准核算：计算每款产品的实际毛重与长宽高体积重
    let totalActualWeight = 0;
    let totalVolWeight = 0;
    let totalChargeableWeight = 0;

    quoteItems.forEach(item => {
      const q = Number(item.quantity) || 0;
      const p = Number(item.priceRmb) || 0;
      totalItemsQty += q;
      subtotalRmb += q * p;

      // 单件实重与单件长宽高
      const singleActualW = Number(item.weightKg) || (item.unit === '台' ? 14 : 1);
      const singleL = Number(item.lengthCm) || 0;
      const singleW = Number(item.widthCm) || 0;
      const singleH = Number(item.heightCm) || 0;
      
      // 快运标准体积重 (kg) = (长cm × 宽cm × 高cm) / 6000
      const singleVolW = (singleL > 0 && singleW > 0 && singleH > 0) 
        ? ((singleL * singleW * singleH) / 6000) 
        : 0;

      const singleChargeable = Math.max(singleActualW, singleVolW);

      totalActualWeight += singleActualW * q;
      totalVolWeight += singleVolW * q;
      totalChargeableWeight += singleChargeable * q;
    });

    // 折扣计算
    const disc = Math.min(100, Math.max(0, Number(customDiscount) || 0));
    const discountMultiplier = 1 - disc / 100;
    const discountedSubtotalRmb = subtotalRmb * discountMultiplier;
    const subtotalUsd = roundUsd(discountedSubtotalRmb, fxRate);

    // 向上取整公斤数（快运标准）
    const finalBillWeight = Math.ceil(totalChargeableWeight);

    let shippingRmb = 0;
    let shippingText = '不含运费';
    let isHeavyBulk = false;
    if (includeShipping && finalBillWeight > 0) {
      const shipRes = calculateZhongtongShipping({
        province: shippingProvince,
        weightKg: finalBillWeight,
        exchangeRate: fxRate
      });
      if (shipRes.rawRmb !== null && shipRes.rawRmb !== undefined) {
        shippingRmb = shipRes.rawRmb;
        shippingText = `中通快运发往${shippingProvince} (${finalBillWeight}kg计费重): ¥${shippingRmb.toFixed(2)}`;
      } else if (finalBillWeight >= 1000) {
        // 大宗一吨以上按该省 over500 阶梯基准核算参考运费，防止出现 0 元被误读为包邮
        isHeavyBulk = true;
        const rateInfo = findProvinceRate(shippingProvince);
        const unitP = (rateInfo && rateInfo.over500) ? rateInfo.over500 : 0.6;
        const baseP = (rateInfo && rateInfo.basePrice) ? rateInfo.basePrice : 30;
        shippingRmb = Number((baseP + finalBillWeight * unitP).toFixed(2));
        shippingText = `中通快运发往${shippingProvince} (${finalBillWeight}kg计费重): 约¥${shippingRmb.toFixed(2)} (大宗≥1吨参考价，建议联系中通网点获取更优一口价)`;
      } else {
        shippingRmb = 0;
        shippingText = `中通发往${shippingProvince} (${finalBillWeight}kg): 运费需网点人工确认`;
      }
    }

    const grandTotalRmb = discountedSubtotalRmb + shippingRmb;
    const grandTotalUsd = roundUsd(grandTotalRmb, fxRate);

    return {
      totalItemsQty,
      subtotalRmb,
      discountedSubtotalRmb,
      subtotalUsd,
      totalActualWeight: Number(totalActualWeight.toFixed(1)),
      totalVolWeight: Number(totalVolWeight.toFixed(1)),
      finalBillWeight,
      shippingRmb,
      shippingText,
      grandTotalRmb,
      grandTotalUsd,
      disc
    };
  }, [quoteItems, customDiscount, fxRate, includeShipping, shippingProvince]);

  // 一键复制正规中英文双币种客户报价单（美金严格自动取整，省略小数）
  const handleCopyQuoteSheet = () => {
    if (quoteItems.length === 0) {
      alert('报价清单为空，请先添加需要报价的产品！');
      return;
    }

    const itemsText = quoteItems.map((item, idx) => {
      const rmbPrice = Number(item.priceRmb) || 0;
      const usdPrice = roundUsd(rmbPrice, fxRate);
      const totalRmb = rmbPrice * item.quantity;
      const totalUsd = roundUsd(totalRmb, fxRate);
      return `${idx + 1}. 【${item.model}】 ${item.name}\n` +
        `   数量: ${item.quantity} ${item.unit} | 单价: ¥${rmbPrice.toFixed(2)} ($${usdPrice} USD)\n` +
        `   包装尺寸: ${item.lengthCm}×${item.widthCm}×${item.heightCm} cm | 单重: ${item.weightKg} kg\n` +
        `   小计: ¥${totalRmb.toFixed(2)} RMB ($${totalUsd} USD)${item.matchedTierLabel ? ` (${item.matchedTierLabel})` : ''}`;
    }).join('\n\n');

    const fullText = 
      `========================================\n` +
      `       B2B 机械产品正式报价单 (Quotation)\n` +
      `========================================\n` +
      (quoteCustomer ? `客户名称 / 询价人：${quoteCustomer}\n` : '') +
      `报价日期：${new Date().toLocaleDateString('zh-CN')} ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}\n` +
      `币种汇率：1 USD = ${fxRate} RMB (美金报价按规则四舍五入取整)\n` +
      `----------------------------------------\n` +
      `【报价产品明细】：\n\n` +
      `${itemsText}\n` +
      `----------------------------------------\n` +
      `产品项数：${quoteItems.length} 款 | 总采购量：${quoteSummary.totalItemsQty} 件\n` +
      `货物总重：毛重约 ${quoteSummary.totalActualWeight} kg / 体积折算重约 ${quoteSummary.totalVolWeight} kg (计费重 ${quoteSummary.finalBillWeight} kg)\n` +
      (quoteSummary.disc > 0 ? `商务优惠折扣：${quoteSummary.disc}% OFF\n` : '') +
      (includeShipping ? `国内中通运费：${quoteSummary.shippingText}\n` : '') +
      `========================================\n` +
      `【人民币总计】：¥ ${quoteSummary.grandTotalRmb.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} RMB\n` +
      `【美金总计 (USD)】：$ ${quoteSummary.grandTotalUsd.toLocaleString('zh-CN')} USD (已省略小数，自动取整)\n` +
      `========================================\n` +
      `说明与条款：${quoteNotes}\n` +
      `（本报价来源于《机械价格表X2208》标准体系）`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 导出报价单 Excel 文件（美金单价与小计统一取整）
  const handleExportQuoteExcel = () => {
    if (quoteItems.length === 0) {
      alert('报价清单为空，无法导出 Excel！');
      return;
    }

    const excelRows = quoteItems.map((item, idx) => {
      const rmbPrice = Number(item.priceRmb) || 0;
      const usdPrice = roundUsd(rmbPrice, fxRate);
      const totalRmb = Number((rmbPrice * item.quantity).toFixed(2));
      const totalUsd = roundUsd(totalRmb, fxRate);

      return {
        '序号': idx + 1,
        '产品型号': item.model,
        '规格 / 说明': item.name,
        '采购数量': item.quantity,
        '单位': item.unit,
        '单件毛重(kg)': item.weightKg,
        '包装尺寸长宽高(cm)': `${item.lengthCm}×${item.widthCm}×${item.heightCm}`,
        '人民币单价 (RMB)': rmbPrice,
        '美金单价 (USD,取整)': usdPrice,
        '人民币小计 (RMB)': totalRmb,
        '美金小计 (USD,取整)': totalUsd,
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
      '单件毛重(kg)': `计费重${quoteSummary.finalBillWeight}kg`,
      '包装尺寸长宽高(cm)': `实重${quoteSummary.totalActualWeight}kg/材积${quoteSummary.totalVolWeight}kg`,
      '人民币单价 (RMB)': `汇率 1 USD = ${fxRate} RMB`,
      '美金单价 (USD,取整)': includeShipping ? `含运费¥${quoteSummary.shippingRmb}` : '不含运',
      '人民币小计 (RMB)': Number(quoteSummary.grandTotalRmb.toFixed(2)),
      '美金小计 (USD,取整)': quoteSummary.grandTotalUsd,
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
              <span>支持自主添加型号 · 点击编辑尺寸单价 · 美金自动取整</span>
            </span>
          </div>
          <p className="text-xs text-blue-100/90 leading-relaxed">
            内置《机械价格表X2208》全系列型号。点击任何型号均可编辑单价与包装长宽高（自动计算体积重连通中通运费），美金报价无论单价、小计还是总计均自动省略小数取整，汇率支持实时输入调整全单联动。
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
          {/* 美元汇率设置（用户红框标记：这边的汇率可以手动修改，修改后所有美金的价格都要根据这边的调整进行变动） */}
          <div className="flex items-center gap-2 bg-indigo-50 px-3 py-2 rounded-xl border border-indigo-200 shadow-2xs ring-1 ring-indigo-200/50">
            <DollarSign className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-bold text-indigo-900">美金换算汇率:</span>
            <div className="flex items-center gap-1">
              <span className="text-slate-500 font-semibold">1 USD =</span>
              <input
                type="number"
                step="0.01"
                min="0.1"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                className="w-16 px-1.5 py-1 text-center font-black text-indigo-700 bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                title="您可以根据当前银行外汇牌价实时修改，默认 6.5，修改后全单美金价格自动联动重算"
              />
              <span className="text-indigo-900 font-bold">RMB</span>
            </div>
            <span className="text-[10px] text-indigo-600 font-semibold">（改动实时联动全单，美金自动取整）</span>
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

        {/* 运费联动开关与省份选择 */}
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
            <div className="flex items-center gap-1.5 bg-sky-50 px-2 py-1 rounded-lg border border-sky-200 text-sky-900">
              <span className="text-[11px] text-sky-700">目的地:</span>
              <select
                value={shippingProvince}
                onChange={(e) => setShippingProvince(e.target.value)}
                className="px-2 py-0.5 border border-sky-300 rounded bg-white font-medium text-slate-700 text-xs"
              >
                {PROVINCE_OPTIONS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* 主工作区：左侧快速选型与价格库 (5列) + 右侧多商品总报价清单 (7列) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 左侧：产品型号与阶梯底价速选库 */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-3.5">
            
            {/* 顶栏与添加按钮（用户蓝框标记：在型号库上方加上可以手动添加型号和RMB报价，自动转化美金） */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-4 rounded bg-indigo-600" />
                <h2 className="font-bold text-slate-800 text-sm">《机械价格表X2208》型号速选库</h2>
              </div>
              
              <button
                type="button"
                onClick={() => setIsAddPanelOpen(!isAddPanelOpen)}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-xs flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>手动添加型号</span>
                {isAddPanelOpen ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
              </button>
            </div>

            {/* 手动添加新产品型号展开面板 */}
            {isAddPanelOpen && (
              <form onSubmit={handleCreateNewProduct} className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-3 text-xs animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-1 border-b border-indigo-200/60 font-bold text-indigo-900">
                  <span className="flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-indigo-600" />
                    <span>新建产品型号 & RMB报价</span>
                  </span>
                  <span className="text-[10px] text-indigo-600 bg-white px-2 py-0.5 rounded border border-indigo-200">
                    汇率: {fxRate} (自动折算美金取整)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                      型号代码 <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="如: SGC-08 / PKM-C05"
                      required
                      value={newProductForm.model}
                      onChange={(e) => setNewProductForm({ ...newProductForm, model: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                      产品类型
                    </label>
                    <select
                      value={newProductForm.type}
                      onChange={(e) => setNewProductForm({ ...newProductForm, type: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium"
                    >
                      <option value="MACHINE">整机系列 (默认单位: 台)</option>
                      <option value="PART">配件系列 (默认单位: 个/件/套)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    产品名称 / 说明
                  </label>
                  <input
                    type="text"
                    placeholder="如: 智能控制器高配版 (含电源)"
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium"
                  />
                </div>

                {/* 人民币价格与美金实时自动折算展示 */}
                <div className="p-2.5 bg-white rounded-lg border border-indigo-200 grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                      人民币单价 (RMB) <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-slate-400">¥</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="输入RMB金额"
                        value={newProductForm.basePriceRmb}
                        onChange={(e) => setNewProductForm({ ...newProductForm, basePriceRmb: e.target.value })}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-300 rounded text-indigo-700 font-bold"
                      />
                    </div>
                  </div>

                  <div className="bg-emerald-50 p-2 rounded border border-emerald-200">
                    <span className="block text-[10px] text-emerald-700 font-semibold">自动折算美金 (取整)</span>
                    <span className="text-sm font-black text-emerald-800">
                      ${newProductForm.basePriceRmb ? roundUsd(newProductForm.basePriceRmb, fxRate) : 0} <span className="text-[10px] font-normal text-emerald-600">USD</span>
                    </span>
                  </div>
                </div>

                {/* 物流参数：重量与长宽高 */}
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-sky-600" />
                      <span>单件重量与包装尺寸 (连通中通运费)</span>
                    </span>
                    <span className="text-[10px] text-slate-400">后期可随时点进型号修改</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <span className="block text-[10px] text-slate-500 mb-0.5">单重 (kg)</span>
                      <input
                        type="number"
                        step="0.1"
                        placeholder={newProductForm.type === 'MACHINE' ? '14' : '1'}
                        value={newProductForm.weightKg}
                        onChange={(e) => setNewProductForm({ ...newProductForm, weightKg: e.target.value })}
                        className="w-full px-1.5 py-1 text-center bg-slate-50 border border-slate-300 rounded font-bold text-slate-800 text-[11px]"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500 mb-0.5">长 (cm)</span>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="长"
                        value={newProductForm.lengthCm}
                        onChange={(e) => setNewProductForm({ ...newProductForm, lengthCm: e.target.value })}
                        className="w-full px-1.5 py-1 text-center bg-slate-50 border border-slate-300 rounded font-bold text-slate-800 text-[11px]"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500 mb-0.5">宽 (cm)</span>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="宽"
                        value={newProductForm.widthCm}
                        onChange={(e) => setNewProductForm({ ...newProductForm, widthCm: e.target.value })}
                        className="w-full px-1.5 py-1 text-center bg-slate-50 border border-slate-300 rounded font-bold text-slate-800 text-[11px]"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500 mb-0.5">高 (cm)</span>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="高"
                        value={newProductForm.heightCm}
                        onChange={(e) => setNewProductForm({ ...newProductForm, heightCm: e.target.value })}
                        className="w-full px-1.5 py-1 text-center bg-slate-50 border border-slate-300 rounded font-bold text-slate-800 text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddPanelOpen(false)}
                    className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-colors"
                  >
                    保存并加入价格库
                  </button>
                </div>
              </form>
            )}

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
                整机系列 ({catalog.filter(p => p.type === 'MACHINE').length})
              </button>
              <button
                onClick={() => setActiveTabCategory('PART')}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  activeTabCategory === 'PART'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                配件系列 ({catalog.filter(p => p.type === 'PART').length})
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
                // 用户明确指示：无论什么产品报价如果换算成美金有小数，省略小数，自动取整！
                const usdBase = roundUsd(prod.basePriceRmb, fxRate);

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
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                            {prod.model}
                          </span>
                          <span className="font-bold text-slate-900 text-xs truncate max-w-[180px]" title={prod.name}>
                            {prod.name}
                          </span>
                          {/* 点击编辑详细参数按钮（单价/重量/长宽高尺寸） */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingProduct({ ...prod });
                            }}
                            className="px-1.5 py-0.5 bg-slate-100 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 border border-slate-200 hover:border-indigo-300 rounded text-[10px] font-bold flex items-center gap-0.5 transition-colors"
                            title="点击修改此型号的单价、单重及包装长宽高"
                          >
                            <Edit3 className="w-2.5 h-2.5" />
                            <span>编辑参数</span>
                          </button>
                        </div>

                        <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                          <span>{prod.category}</span>
                          {prod.spec && <span>· {prod.spec}</span>}
                          <span className="bg-slate-100 px-1.5 py-0.2 rounded text-[10px] text-slate-600 font-mono">
                            {prod.weightKg}kg | {prod.lengthCm}×{prod.widthCm}×{prod.heightCm}cm
                          </span>
                        </div>
                      </div>

                      {/* 基础价格展示（美金省略小数自动取整） */}
                      <div className="text-right shrink-0">
                        <div className="font-black text-indigo-700 text-sm">
                          ¥{prod.basePriceRmb} <span className="text-[10px] text-slate-400 font-normal">/ {prod.unit}</span>
                        </div>
                        <div className="text-[11px] font-black text-emerald-600">
                          ${usdBase} USD
                        </div>
                      </div>
                    </div>

                    {/* 阶梯价格展开展示（美金全部取整） */}
                    {prod.tiers && prod.tiers.length > 1 && (
                      <div className="bg-slate-50/90 rounded-lg p-2 border border-slate-200/80">
                        <div className="text-[10px] font-semibold text-slate-500 mb-1 flex items-center justify-between">
                          <span>数量区间阶梯单价:</span>
                          <span className="text-indigo-600 font-bold">按量自动打折</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          {prod.tiers.map((t, idx) => {
                            const usdTier = roundUsd(t.priceRmb, fxRate);
                            return (
                              <div key={idx} className="bg-white p-1 rounded border border-slate-200/70 text-[10px]">
                                <span className="text-slate-400 block truncate">{t.label}</span>
                                <span className="font-black text-slate-800 block">¥{t.priceRmb}</span>
                                <span className="text-emerald-700 font-black block">${usdTier} USD</span>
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

        {/* 右侧：多商品组合报价单与总价核算器 (7列) - 容器加粗边框增强层级区分 */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-md p-5 space-y-4">
            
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

            {/* 清单项列表 - 采用浅灰底盘容器，与白色卡片拉开强烈对比，彻底杜绝混在一起 */}
            {quoteItems.length === 0 ? (
              <div className="p-12 text-center text-slate-400 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50/70 space-y-2">
                <ShoppingCart className="w-10 h-10 mx-auto text-slate-300" />
                <p className="font-bold text-slate-600 text-xs">当前报价清单为空</p>
                <p className="text-[11px] text-slate-400">
                  请从左侧型号速选库点击「添加到客户报价清单」，即可自动核算并组合总价
                </p>
              </div>
            ) : (
              <div className="space-y-4 bg-slate-100/90 p-3.5 rounded-2xl border-2 border-slate-300 shadow-inner">
                {quoteItems.map((item, index) => {
                  const rmbPrice = Number(item.priceRmb) || 0;
                  // 用户红框标记：美金单价省略小数，自动取整！
                  const usdPrice = roundUsd(rmbPrice, fxRate);
                  const rowSubtotalRmb = rmbPrice * (Number(item.quantity) || 0);
                  const rowSubtotalUsd = roundUsd(rowSubtotalRmb, fxRate);

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border-2 border-indigo-600 bg-white shadow-md overflow-hidden transition-all hover:shadow-xl ring-2 ring-indigo-500/10"
                    >
                      {/* 最上面：头部型号与规格栏（加厚高对比底色 + 粗分割线，最上面的边界清晰醒目） */}
                      <div className="px-4 py-3 bg-gradient-to-r from-indigo-100/90 via-blue-100/70 to-slate-100 border-b-2 border-indigo-300 flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                          <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-mono text-xs font-black shadow-xs shrink-0">
                            {index + 1}
                          </span>

                          {/* 型号名称便捷输入修改 */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] text-indigo-950 font-bold">型号:</span>
                            <input
                              type="text"
                              value={item.model}
                              onChange={(e) => handleUpdateItemModel(item.id, e.target.value)}
                              className="px-2.5 py-1 text-xs font-black font-mono text-indigo-950 bg-white border-2 border-indigo-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30 w-36 shadow-xs"
                              title="您可以随时直接修改产品型号名称"
                            />
                          </div>

                          <span className="text-xs font-black text-slate-800 truncate" title={item.name}>
                            {item.name}
                          </span>

                          {/* 重量与外箱长宽高标签（支持点击快速编辑） */}
                          <button
                            type="button"
                            onClick={() => {
                              const target = catalog.find(p => p.id === item.productId) || item;
                              setEditingProduct({ ...target });
                            }}
                            className="text-[10px] text-slate-700 hover:text-indigo-700 bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-400 px-2 py-0.5 rounded-md flex items-center gap-1 font-mono font-medium transition-colors shadow-2xs shrink-0"
                            title="修改该型号单重与包装外箱尺寸"
                          >
                            <Box className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{item.weightKg}kg | {item.lengthCm}×{item.widthCm}×{item.heightCm}cm</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.isCustomPrice && (
                            <button
                              onClick={() => handleResetItemTierPrice(item.id)}
                              className="text-[11px] text-indigo-600 hover:underline font-bold flex items-center gap-1"
                              title="重置为官方阶梯底价"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>恢复阶梯价</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="从清单中删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* 最下面：数量、单价与小计核算区域（独立高对比底色 + 粗顶部分割线 + 加粗底部分界，明确封死最下面的边界） */}
                      <div className="p-4 bg-slate-50/90 border-t-2 border-indigo-200 border-b-4 border-b-indigo-600">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs">
                          
                          {/* 数量输入 (3列) */}
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] text-slate-700 font-bold mb-1">
                              采购数量 ({item.unit})
                            </label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => handleUpdateItemQty(item.id, e.target.value)}
                                className="w-full px-2.5 py-1.5 text-xs font-black text-slate-900 bg-white border-2 border-slate-300 focus:border-indigo-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                              />
                              <span className="text-xs text-slate-600 font-bold shrink-0">{item.unit}</span>
                            </div>
                          </div>

                          {/* 人民币单价（4列） */}
                          <div className="sm:col-span-4">
                            <label className="block text-[11px] text-slate-700 font-bold mb-1 flex items-center justify-between">
                              <span>核定单价 (RMB)</span>
                              <span className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200 font-black">{item.matchedTierLabel}</span>
                            </label>
                            <div className="flex items-center gap-1">
                              <span className="text-slate-500 font-black text-sm">¥</span>
                              <input
                                type="number"
                                step="0.01"
                                value={item.priceRmb}
                                onChange={(e) => handleUpdateItemPriceRmb(item.id, e.target.value)}
                                className="w-full px-2.5 py-1.5 text-xs font-black text-indigo-700 bg-white border-2 border-indigo-300 focus:border-indigo-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                                title="单价随时可以手动修改，修改后自动同步换算美金与小计"
                              />
                            </div>
                          </div>

                          {/* 美金单价自动换算 (2列)（省略小数，自动取整） */}
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] text-slate-700 font-bold mb-1">
                              美金单价 (USD)
                            </label>
                            <div className="font-black text-emerald-700 text-sm py-1" title={`精确值: $${(rmbPrice / fxRate).toFixed(2)}`}>
                              ${usdPrice} <span className="text-[10px] font-normal text-emerald-600">USD</span>
                            </div>
                          </div>

                          {/* 该商品小计 (3列)（美金小计自动取整） */}
                          <div className="sm:col-span-3 text-right bg-white p-2.5 rounded-xl border-2 border-indigo-200 shadow-2xs">
                            <label className="block text-[10px] text-slate-400 font-bold mb-0.5">
                              商品小计 (RMB / USD)
                            </label>
                            <div className="font-black text-slate-900 text-sm">
                              ¥{rowSubtotalRmb.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <div className="font-black text-emerald-700 text-xs">
                              ${rowSubtotalUsd} USD
                            </div>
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
              <div className="flex items-center justify-between border-b border-indigo-800/60 pb-3 flex-wrap gap-2">
                <span className="font-bold text-indigo-200 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>最终核算客户总价 (双币种报价 · 美金自动取整)</span>
                </span>
                <span className="text-[11px] text-slate-300 font-medium">
                  采购总数: <strong className="text-white font-black">{quoteSummary.totalItemsQty}</strong> 件
                  {includeShipping && (
                    <span className="ml-2 text-sky-300">
                      (计费重: <strong>{quoteSummary.finalBillWeight} kg</strong> · 实重 {quoteSummary.totalActualWeight}kg / 体积重 {quoteSummary.totalVolWeight}kg)
                    </span>
                  )}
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

                {/* 美元总额（省略小数，自动取整） */}
                <div className="p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/30 backdrop-blur-md space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-200 font-semibold">美金折算总额 (USD)</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-200 font-mono">
                      1 USD = {fxRate} RMB (自动取整)
                    </span>
                  </div>
                  <div className="text-3xl font-black text-emerald-400 tracking-tight">
                    $ {quoteSummary.grandTotalUsd.toLocaleString('zh-CN')}
                  </div>
                  <div className="text-[11px] text-emerald-200/80">
                    已按规则省略小数四舍五入取整 · 适用于离岸外贸与收汇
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

      {/* 点击型号弹出的「编辑产品参数与物流尺寸」Modal（用户红框要求：每个型号可以点击进去，手动修改单价、重量和包装的长宽高，连通中通直接核算运费） */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-indigo-700 to-blue-700 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-200" />
                <div>
                  <h3 className="font-bold text-sm">编辑型号参数与物流尺寸</h3>
                  <p className="text-[11px] text-blue-100">【{editingProduct.model}】详细参数设置</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="p-5 space-y-4 text-xs">
              
              {/* 型号与品名 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">产品型号代码</label>
                  <input
                    type="text"
                    value={editingProduct.model}
                    onChange={(e) => setEditingProduct({ ...editingProduct, model: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">计量单位</label>
                  <input
                    type="text"
                    value={editingProduct.unit}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unit: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">产品品名 / 规格描述</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-slate-800"
                />
              </div>

              {/* 单价修改（含美金自动联动与取整） */}
              <div className="p-3 bg-indigo-50/80 rounded-xl border border-indigo-200 grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-indigo-900 font-bold mb-1">
                    基准单价 (RMB) <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-indigo-400">¥</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={editingProduct.basePriceRmb}
                      onChange={(e) => setEditingProduct({ ...editingProduct, basePriceRmb: e.target.value })}
                      className="w-full px-2 py-1.5 bg-white border border-indigo-300 rounded-lg font-black text-indigo-700 text-sm"
                    />
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-indigo-200/80">
                  <span className="block text-[10px] text-slate-500 font-semibold">折算美金单价 (自动取整)</span>
                  <div className="text-base font-black text-emerald-600">
                    ${roundUsd(editingProduct.basePriceRmb, fxRate)} <span className="text-xs font-normal text-emerald-700">USD</span>
                  </div>
                  <span className="text-[9px] text-slate-400">基于汇率: 1 USD = {fxRate} RMB</span>
                </div>
              </div>

              {/* 物流参数：实际毛重与长宽高包装尺寸 */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-sky-600" />
                    <span>物流核算尺寸与重量 (直连中通快运)</span>
                  </span>
                  {/* 实时体积重换算提示 */}
                  {(() => {
                    const l = Number(editingProduct.lengthCm) || 0;
                    const w = Number(editingProduct.widthCm) || 0;
                    const h = Number(editingProduct.heightCm) || 0;
                    const volKg = (l * w * h) / 6000;
                    const actualKg = Number(editingProduct.weightKg) || 0;
                    const chargeKg = Math.max(actualKg, volKg);
                    return (
                      <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded">
                        体积重: {volKg.toFixed(1)}kg · 计费重: {chargeKg.toFixed(1)}kg
                      </span>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">实际重量 (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={editingProduct.weightKg}
                      onChange={(e) => setEditingProduct({ ...editingProduct, weightKg: e.target.value })}
                      className="w-full px-2 py-1.5 text-center bg-white border border-slate-300 rounded-lg font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">外箱长 (cm)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={editingProduct.lengthCm}
                      onChange={(e) => setEditingProduct({ ...editingProduct, lengthCm: e.target.value })}
                      className="w-full px-2 py-1.5 text-center bg-white border border-slate-300 rounded-lg font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">外箱宽 (cm)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={editingProduct.widthCm}
                      onChange={(e) => setEditingProduct({ ...editingProduct, widthCm: e.target.value })}
                      className="w-full px-2 py-1.5 text-center bg-white border border-slate-300 rounded-lg font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">外箱高 (cm)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={editingProduct.heightCm}
                      onChange={(e) => setEditingProduct({ ...editingProduct, heightCm: e.target.value })}
                      className="w-full px-2 py-1.5 text-center bg-white border border-slate-300 rounded-lg font-bold text-slate-900"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400">
                  * 快递行业体积重量计算公式：(长cm × 宽cm × 高cm) ÷ 6000。核算运费时自动取「实际毛重」与「体积重量」的较大值。
                </p>
              </div>

              {/* 弹窗底部操作 */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>保存修改并同步到报价单</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
