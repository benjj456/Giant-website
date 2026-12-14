import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Package,
  Wrench,
  MessageSquare,
  FileText,
  Image,
  Upload,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Check,
  Search,
  Download,
  FileSpreadsheet,
  HelpCircle,
  Eye,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Layers,
  Filter,
  SlidersHorizontal
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { CATALOG_PRODUCTS } from '../data/productKnowledgeCatalog';

// 初始默认产品知识库（卖点、售后FAQ与排障、营销话术，可随业务随时新增、编辑、导入文件和照片）
const DEFAULT_PRODUCT_KNOWLEDGE = [
  {
    id: 'pk-1',
    model: 'PKM-C022',
    name: '重型双臂平开门机 (全套)',
    category: '平开门机',
    sellingPoints: [
      '双电机强劲动力：单门承重高达 300kg / 扇，门宽可达 2.5 米，强抗风压。',
      '纯铜蜗轮减速箱与不锈钢推杆，经 10 万次无故障寿命耐久测试。',
      '停电应急快开：配置专属机械离合释放钥匙，遇停电可手推门自如。',
      '标配软启动与慢停止缓冲，运行平稳低噪音，保护大门结构免受冲击。'
    ],
    afterSales: [
      {
        question: '门机接通电源后无任何反应，主板指示灯不亮？',
        answer: '先检查变压器初级 220V/110V 交流输入插头及主控板保险丝（通常为 5A/10A）是否烧断，若烧断更换备用保险管；同时排查电源线接触。'
      },
      {
        question: '门关到底后立刻自动反弹开门（防夹触发）？',
        answer: '检查关门行程限位是否调得过紧导致碰到机械硬限位触发过载保护；或检查红外对射安全探头镜面是否有灰尘/落叶遮挡阻断光束。'
      },
      {
        question: '遥控器距离变短或遥控失灵？',
        answer: '更换遥控器电池（27A 12V）；检查控制箱天线引出线是否拉直并远离金属屏蔽体；可重新长按主板配对键 8 秒清码后重新对码。'
      }
    ],
    marketingScripts: [
      {
        title: '海外采购商开场推荐',
        content: 'PKM-C022 is our flagship heavy-duty swing gate opener, certified with CE/EMC. Widely exported to Europe, the Middle East, and Australia. Supports customized branding, OEM controller boxes, and waterproof IP55 rated. Samples ready for quick dispatch.'
      },
      {
        title: '面对价格竞争时的品质说服',
        content: '我们的 PKM-C022 核心电机采用 100% 纯铜线圈与锻造蜗轮，非市面上低价的翻新铝线。售后返修率常年低于 0.3%，能极大节省您在当地的售后上门工程师维护成本。'
      }
    ],
    images: [],
    documents: []
  },
  {
    id: 'pk-2',
    model: 'K508',
    name: '工业级平移门开门机 (800kg承重)',
    category: '平移门机',
    sellingPoints: [
      '强悍承重：适用于 800kg 工业大门/小区移门，油浸/干式电机任选。',
      '全金属齿轮箱，耐高低温（-25℃ ~ +65℃），风雪严寒环境依旧稳定运行。',
      '集成微电脑智能主板，支持外接红外防夹、报警闪灯、地感线圈与刷卡门禁。'
    ],
    afterSales: [
      {
        question: '平移门启动时打滑或伴随异响？',
        answer: '检查齿轮与齿条啮合间隙，标准间隙应保持在 1.5mm - 2mm，避免门体重量直接压在驱动齿轮上；检查门底轨道是否积石子杂物。'
      },
      {
        question: '电机转动但齿轮不带动大门移动？',
        answer: '检查离合器是否处于脱开状态（手动锁紧离合钥匙顺时针拧紧到底即可锁定齿轮连动）。'
      }
    ],
    marketingScripts: [
      {
        title: '工程承包商与集成商话术',
        content: 'K508 is engineered for heavy traffic and commercial environments. Tested under 24/7 continuous duty cycle with magnetic limit switches. Comes with a 2-year warranty and complete accessory kit including 4m gear racks.'
      }
    ],
    images: [],
    documents: []
  },
  {
    id: 'pk-3',
    model: 'B024',
    name: '24V低压直流无刷平开门电机',
    category: '直流电机',
    sellingPoints: [
      '24V 安全直流低电压供电，杜绝漏电触电隐患，支持太阳能板与蓄电池供电系统。',
      '无刷直流变频电机，发热量极低，无碳刷磨损，寿命提升 3 倍。',
      '遇阻反弹力度精准多级可调，高灵敏度防夹保障人车绝对安全。'
    ],
    afterSales: [
      {
        question: '外接太阳能板时电池充不满电？',
        answer: '检查太阳能控制器接线极性（先接蓄电池，再接太阳能板）；确保太阳能板无阴影遮挡并保持 30-45 度倾角正对阳光。'
      }
    ],
    marketingScripts: [
      {
        title: '绿色能源与澳洲/美洲离网农场话术',
        content: 'B024 24V DC brushless system is perfect for ranches and remote properties with no AC grid power. Compatible with 24V solar kit and backup lithium battery. Ultra quiet and high duty cycle.'
      }
    ],
    images: [],
    documents: []
  }
];

const STORAGE_KEY = 'yxl_product_knowledge_hub_v1';

// 预定义品类快速筛选标签
const CATEGORY_TABS = [
  '全部',
  '平移门开门机',
  '平开门开门机',
  '智能自动道闸',
  '电动智能开窗器',
  '智能控制主板',
  '无线接收器与控制器',
  '无线遥控器与复制器',
  '安全传感器与智能配件',
  '大门五金与传动配件'
];

// 智能初始化并融合 2026 官方产品目录 176 个型号与用户本地数据（绝不覆盖用户已上传的照片与文档）
function initializeKnowledgeList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const savedMap = new Map();
        parsed.forEach(p => {
          if (p.model) savedMap.set(p.model.trim().toLowerCase(), p);
        });

        // 以官方 176 个目录型号为骨干，补齐参数与页码，并保留用户的自定义图片与附件
        const merged = CATALOG_PRODUCTS.map(catItem => {
          const key = catItem.model.trim().toLowerCase();
          if (savedMap.has(key)) {
            const userP = savedMap.get(key);
            savedMap.delete(key);
            return {
              ...catItem,
              images: (userP.images && userP.images.length > 0) ? userP.images : (catItem.images || []),
              documents: (userP.documents && userP.documents.length > 0) ? userP.documents : (catItem.documents || []),
              afterSales: (userP.afterSales && userP.afterSales.length > 0) ? userP.afterSales : catItem.afterSales,
              marketingScripts: (userP.marketingScripts && userP.marketingScripts.length > 0) ? userP.marketingScripts : catItem.marketingScripts
            };
          }
          return catItem;
        });

        // 加上用户可能自行新建的非目录自定义型号
        savedMap.forEach(customP => {
          merged.push(customP);
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    }
  } catch (e) {
    console.warn('Initialize knowledge list notice:', e);
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(CATALOG_PRODUCTS));
  } catch (e) {}
  return CATALOG_PRODUCTS;
}

export default function ProductKnowledgeWorkbench({ onNavigateTab }) {
  const [knowledgeList, setKnowledgeList] = useState(initializeKnowledgeList);

  const [selectedId, setSelectedId] = useState(() => {
    const s6 = CATALOG_PRODUCTS.find(p => p.model === 'XH-S6-Pro');
    return s6 ? s6.id : CATALOG_PRODUCTS[0].id;
  });
  const [activeSection, setActiveSection] = useState('ALL'); // 'ALL' | 'SPECS' | 'POINTS' | 'AFTER_SALES' | 'SCRIPTS' | 'MEDIA'
  const [selectedCategoryTab, setSelectedCategoryTab] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);

  // Modal for adding / editing product knowledge
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // 型号信息编辑弹窗状态（可修改型号名称、编号、分类）
  const [isProductModelModalOpen, setIsProductModelModalOpen] = useState(false);
  const [editingProductModel, setEditingProductModel] = useState({
    id: null,
    model: '',
    name: '',
    category: '通用配件'
  });

  // 照片全屏画廊查看与下载弹窗状态
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(null);

  // 文件/说明书在线预览弹窗状态
  const [activePreviewDoc, setActivePreviewDoc] = useState(null);

  // Quick Add Item Modals inside active product
  const [newPointText, setNewPointText] = useState('');
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newScriptTitle, setNewScriptTitle] = useState('');
  const [newScriptContent, setNewScriptContent] = useState('');

  // Save to localStorage
  const saveList = (newList) => {
    setKnowledgeList(newList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    } catch (e) {}
  };

  const activeProduct = useMemo(() => {
    return knowledgeList.find(p => p.id === selectedId) || knowledgeList[0] || null;
  }, [knowledgeList, selectedId]);

  const filteredProducts = useMemo(() => {
    let list = knowledgeList;
    if (selectedCategoryTab && selectedCategoryTab !== '全部') {
      list = list.filter(p => p.category === selectedCategoryTab);
    }
    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase().trim();
    return list.filter(p => 
      (p.model && p.model.toLowerCase().includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q)) ||
      (p.catalogPage && String(p.catalogPage).includes(q)) ||
      (p.specifications && p.specifications.some(sp => 
        (sp.key && sp.key.toLowerCase().includes(q)) || 
        (sp.value && sp.value.toLowerCase().includes(q))
      )) ||
      (p.sellingPoints && p.sellingPoints.some(pt => pt.toLowerCase().includes(q))) ||
      (p.afterSales && p.afterSales.some(f => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))) ||
      (p.marketingScripts && p.marketingScripts.some(s => s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)))
    );
  }, [knowledgeList, selectedCategoryTab, searchQuery]);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Handle Image Upload - 采用 Promise.all 完美支持一次并发批量上传多张照片
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !activeProduct) return;

    const validFiles = files.filter(f => f.type.startsWith('image/'));
    if (!validFiles.length) {
      alert('仅支持上传图片格式（JPG / PNG / WEBP）！');
      return;
    }

    const readAsBase64 = (file) => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (evt) => resolve({
        id: 'img-' + Date.now() + Math.random().toString(36).substring(2, 6),
        name: file.name,
        url: evt.target.result,
        uploadedAt: new Date().toLocaleDateString('zh-CN')
      });
      reader.readAsDataURL(file);
    });

    const newImages = await Promise.all(validFiles.map(readAsBase64));

    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          images: [...(p.images || []), ...newImages]
        };
      }
      return p;
    });
    saveList(updated);
    e.target.value = '';
  };

  // Handle Document Upload - 采用 Promise.all 完美支持一次并发批量上传多个说明书文件
  const handleDocumentUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !activeProduct) return;

    const readAsBase64 = (file) => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (evt) => resolve({
        id: 'doc-' + Date.now() + Math.random().toString(36).substring(2, 6),
        name: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB',
        url: evt.target.result,
        uploadedAt: new Date().toLocaleDateString('zh-CN')
      });
      reader.readAsDataURL(file);
    });

    const newDocs = await Promise.all(files.map(readAsBase64));

    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          documents: [...(p.documents || []), ...newDocs]
        };
      }
      return p;
    });
    saveList(updated);
    e.target.value = '';
  };

  // Add new selling point
  const handleAddSellingPoint = () => {
    if (!newPointText.trim() || !activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          sellingPoints: [...(p.sellingPoints || []), newPointText.trim()]
        };
      }
      return p;
    });
    saveList(updated);
    setNewPointText('');
  };

  // Delete selling point
  const handleDeleteSellingPoint = (idx) => {
    if (!activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          sellingPoints: p.sellingPoints.filter((_, i) => i !== idx)
        };
      }
      return p;
    });
    saveList(updated);
  };

  // Add FAQ
  const handleAddFaq = () => {
    if (!newFaqQ.trim() || !newFaqA.trim() || !activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          afterSales: [...(p.afterSales || []), { question: newFaqQ.trim(), answer: newFaqA.trim() }]
        };
      }
      return p;
    });
    saveList(updated);
    setNewFaqQ('');
    setNewFaqA('');
  };

  // Delete FAQ
  const handleDeleteFaq = (idx) => {
    if (!activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          afterSales: p.afterSales.filter((_, i) => i !== idx)
        };
      }
      return p;
    });
    saveList(updated);
  };

  // Add Marketing Script
  const handleAddScript = () => {
    if (!newScriptTitle.trim() || !newScriptContent.trim() || !activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          marketingScripts: [...(p.marketingScripts || []), { title: newScriptTitle.trim(), content: newScriptContent.trim() }]
        };
      }
      return p;
    });
    saveList(updated);
    setNewScriptTitle('');
    setNewScriptContent('');
  };

  // Delete Script
  const handleDeleteScript = (idx) => {
    if (!activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          marketingScripts: p.marketingScripts.filter((_, i) => i !== idx)
        };
      }
      return p;
    });
    saveList(updated);
  };

  // Delete Media
  const handleDeleteImage = (imgId) => {
    if (!activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          images: (p.images || []).filter(img => img.id !== imgId)
        };
      }
      return p;
    });
    saveList(updated);
  };

  const handleDeleteDocument = (docId) => {
    if (!activeProduct) return;
    const updated = knowledgeList.map(p => {
      if (p.id === activeProduct.id) {
        return {
          ...p,
          documents: (p.documents || []).filter(d => d.id !== docId)
        };
      }
      return p;
    });
    saveList(updated);
  };

  // 打开“新建产品型号”专属模态框
  const handleCreateNewProduct = () => {
    setEditingProductModel({
      id: null,
      model: '',
      name: '',
      category: '平开门机'
    });
    setIsProductModelModalOpen(true);
  };

  // 打开“编辑产品型号”专属模态框（可改型号、全名、品类分类）
  const handleOpenEditProductModel = (product, e) => {
    if (e) e.stopPropagation();
    setEditingProductModel({
      id: product.id,
      model: product.model,
      name: product.name,
      category: product.category || '通用配件'
    });
    setIsProductModelModalOpen(true);
  };

  // 保存型号编辑或新建
  const handleSaveProductModel = () => {
    const modelTrim = editingProductModel.model.trim();
    if (!modelTrim) {
      alert('产品型号不能为空！');
      return;
    }
    const nameTrim = editingProductModel.name.trim() || modelTrim;
    const catTrim = editingProductModel.category.trim() || '通用配件';

    if (editingProductModel.id) {
      // 更新已有型号
      const updated = knowledgeList.map(p => {
        if (p.id === editingProductModel.id) {
          return {
            ...p,
            model: modelTrim,
            name: nameTrim,
            category: catTrim
          };
        }
        return p;
      });
      saveList(updated);
    } else {
      // 新建型号
      const newItem = {
        id: 'pk-' + Date.now(),
        model: modelTrim,
        name: nameTrim,
        category: catTrim,
        sellingPoints: ['请在此处添加本型号的核心竞争卖点与参数亮点'],
        afterSales: [{ question: '常见问题与排障说明', answer: '指导客户自查步骤及售后零部件支持方案' }],
        marketingScripts: [{ title: '推荐开场话术', content: '向海外客户推荐此型号产品的标准中英文外贸话术。' }],
        images: [],
        documents: []
      };
      const updated = [newItem, ...knowledgeList];
      saveList(updated);
      setSelectedId(newItem.id);
    }

    setIsProductModelModalOpen(false);
  };

  // Export Knowledge to Excel
  const handleExportKnowledge = () => {
    const rows = [];
    knowledgeList.forEach(p => {
      const specText = (p.specifications || []).map(s => `${s.key}: ${s.value}`).join('\n');
      const spText = (p.sellingPoints || []).join('\n• ');
      const faqText = (p.afterSales || []).map(f => `问：${f.question}\n答：${f.answer}`).join('\n\n');
      const scriptText = (p.marketingScripts || []).map(s => `【${s.title}】\n${s.content}`).join('\n\n');

      rows.push({
        '产品型号': p.model,
        '产品名称': p.name,
        '所属品类': p.category,
        '2026目录页码': p.catalogPage ? `P${p.catalogPage}` : '-',
        '官方技术规格参数': specText,
        '产品核心卖点': spText ? '• ' + spText : '',
        '售后常见问题与排障FAQ': faqText,
        '营销与沟通转化话术': scriptText,
        '照片/说明书附件数': `${(p.images || []).length}张图片 / ${(p.documents || []).length}份文档`
      });
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品卖点与售后话术');
    XLSX.writeFile(wb, `2026产品目录全量型号与参数知识库_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 rounded-2xl p-6 text-white shadow-md flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-2 bg-white/10 backdrop-blur-md rounded-xl">
              <Sparkles className="w-6 h-6 text-pink-200" />
            </div>
            <h1 className="text-xl font-black tracking-tight">产品卖点 · 售后排障 · 营销话术工作台</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 border border-white/30 text-pink-100 text-xs font-semibold">
              支持上传照片、图纸与说明书文件
            </span>
          </div>
          <p className="text-xs text-purple-100/90 leading-relaxed">
            集中管理各型号产品的**核心优势卖点**、**售后排查FAQ指引**与**高转化销售话术**，支持直接上传产品实拍照片和技术手册附件，跟进客户一键复制调用。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportKnowledge}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 shadow-sm transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出话术文档Excel</span>
          </button>

          <button
            onClick={() => onNavigateTab && onNavigateTab('quotation')}
            className="px-4 py-2 rounded-xl bg-white text-indigo-800 font-bold text-xs hover:bg-pink-50 shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>进入产品报价工作台</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Products Nav, Right Content Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Product Selector (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-sm">产品知识库型号</h3>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-mono font-bold text-[11px]">
                  共 {knowledgeList.length} 款
                </span>
              </div>
              <button
                onClick={handleCreateNewProduct}
                className="px-2.5 py-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ 新建型号</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索型号、名称或参数 (如 220V, 600KGS, WiFi)..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] no-scrollbar">
              {CATEGORY_TABS.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategoryTab(cat)}
                  className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors ${
                    selectedCategoryTab === cat
                      ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Product List */}
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto space-y-1">
              {filteredProducts.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  未找到匹配产品，请尝试其他型号或参数关键词
                </div>
              ) : (
                filteredProducts.map(p => {
                  const isSelected = p.id === selectedId;
                  const keySpecs = (p.specifications || []).slice(0, 2);
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      className={`p-3 rounded-xl cursor-pointer transition-all relative group ${
                        isSelected
                          ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 font-bold shadow-2xs'
                          : 'hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-mono font-bold text-indigo-900 bg-white px-2 py-0.5 rounded border border-indigo-100 shadow-2xs">
                            {p.model}
                          </span>
                          <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {p.category}
                          </span>
                          {p.catalogPage && (
                            <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200/60 px-1 py-0.2 rounded font-mono">
                              P{p.catalogPage}
                            </span>
                          )}
                        </div>
                        
                        {/* 点击去编辑型号按钮 */}
                        <button
                          onClick={(e) => handleOpenEditProductModel(p, e)}
                          className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-100/70 transition-all flex items-center gap-0.5 text-[10px] font-semibold"
                          title="点击编辑此型号基本信息"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity">编辑</span>
                        </button>
                      </div>

                      <div className="text-xs text-slate-800 font-medium truncate">
                        {p.name}
                      </div>

                      {/* 关键技术参数速览 */}
                      {keySpecs.length > 0 && (
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap text-[10px] text-slate-500 font-mono">
                          {keySpecs.map((s, sIdx) => (
                            <span key={sIdx} className="bg-slate-100/80 px-1.5 py-0.2 rounded text-slate-600 truncate max-w-[140px]">
                              {s.key}: {s.value}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400">
                        <span>{(p.specifications || []).length} 项技术参数</span>
                        <span>{(p.images || []).length} 张照片</span>
                        <span>{(p.documents || []).length} 份文档</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Knowledge Panel (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          {activeProduct ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
              
              {/* Product Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white font-mono font-black text-sm shadow-xs">
                      {activeProduct.model}
                    </span>
                    <h2 className="text-base font-bold text-slate-900">
                      {activeProduct.name}
                    </h2>
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {activeProduct.category}
                    </span>
                    <button
                      onClick={(e) => handleOpenEditProductModel(activeProduct, e)}
                      className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs rounded-lg font-semibold flex items-center gap-1 transition-all"
                      title="编辑当前型号名称与所属品类"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>编辑型号信息</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    随手查看核心卖点、售后排障指导、外贸跟进话术，随时上传产品照片与技术文档。
                  </p>
                </div>

                {/* Sub Tab Switcher */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1 text-xs font-semibold overflow-x-auto no-scrollbar">
                  {[
                    { id: 'ALL', label: '全部' },
                    { id: 'SPECS', label: '📊 技术规格参数' },
                    { id: 'POINTS', label: '💎 核心卖点' },
                    { id: 'AFTER_SALES', label: '🔧 售后排障' },
                    { id: 'SCRIPTS', label: '💬 营销话术' },
                    { id: 'MEDIA', label: '📷 照片与文件' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveSection(tab.id)}
                      className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${
                        activeSection === tab.id
                          ? 'bg-white text-indigo-700 shadow-xs font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 0. Technical Specifications Section (全量技术规格参数表) */}
              {(activeSection === 'ALL' || activeSection === 'SPECS') && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-indigo-600 rounded" />
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <span>官方技术规格参数表</span>
                        <span className="text-xs font-normal text-slate-400">
                          ({(activeProduct.specifications || []).length} 项完整参数)
                        </span>
                      </h3>
                      {activeProduct.catalogPage && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-mono font-bold">
                          📖 2026产品目录 P{activeProduct.catalogPage}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        const specText = (activeProduct.specifications || [])
                          .map(s => `${s.key}: ${s.value}`)
                          .join('\n');
                        const fullCopy = `【${activeProduct.model} 产品技术参数】\n品类: ${activeProduct.category}\n${specText}`;
                        copyToClipboard(fullCopy, 'all-specs');
                      }}
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                      title="复制完整参数规格用于外贸客户沟通"
                    >
                      {copiedKey === 'all-specs' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">已复制全套参数</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>一键复制全套技术参数</span>
                        </>
                      )}
                    </button>
                  </div>

                  {(activeProduct.specifications || []).length === 0 ? (
                    <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400 bg-slate-50/50">
                      该型号暂未录入单独参数表格，可点击右上角「编辑型号信息」补充技术参数。
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                            <th className="py-2.5 px-4 w-1/3">技术参数项目 (Specification Item)</th>
                            <th className="py-2.5 px-4 w-2/3">标准规格值 (Parameter Value)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {activeProduct.specifications.map((spec, sIdx) => (
                            <tr
                              key={sIdx}
                              onClick={() => copyToClipboard(`${spec.key}: ${spec.value}`, `sp-${sIdx}`)}
                              className="hover:bg-indigo-50/50 cursor-pointer transition-colors group"
                              title="点击单行即可快捷复制此项参数"
                            >
                              <td className="py-2 px-4 font-semibold text-slate-700 font-mono text-[11px] bg-slate-50/30">
                                {spec.key}
                              </td>
                              <td className="py-2 px-4 text-slate-900 font-medium flex items-center justify-between gap-2">
                                <span className="font-mono">{spec.value}</span>
                                <span className="opacity-0 group-hover:opacity-100 text-[10px] text-indigo-600 flex items-center gap-0.5 shrink-0 transition-opacity">
                                  {copiedKey === `sp-${sIdx}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                  <span>{copiedKey === `sp-${sIdx}` ? '已复制' : '复制'}</span>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 1. Selling Points Section */}
              {(activeSection === 'ALL' || activeSection === 'POINTS') && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-amber-500 rounded" />
                      <h3 className="text-sm font-bold text-slate-800">
                        产品核心卖点与亮点 ({(activeProduct.sellingPoints || []).length})
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(activeProduct.sellingPoints || []).map((point, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-amber-50/40 border border-amber-200/80 rounded-xl flex items-start justify-between gap-3 text-xs group hover:bg-amber-50 transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="text-slate-800 font-medium leading-relaxed">
                            {point}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 shrink-0">
                          <button
                            onClick={() => copyToClipboard(point, `pt-${idx}`)}
                            className="p-1 rounded text-slate-500 hover:text-amber-700 hover:bg-white transition-colors"
                            title="复制卖点"
                          >
                            {copiedKey === `pt-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDeleteSellingPoint(idx)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-white transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Selling Point Input */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newPointText}
                      onChange={(e) => setNewPointText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddSellingPoint()}
                      placeholder="新增一条核心技术优势/卖点（按 Enter 快捷添加）..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                    <button
                      onClick={handleAddSellingPoint}
                      className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      添加卖点
                    </button>
                  </div>
                </div>
              )}

              {/* 2. After-Sales Troubleshooting & FAQ */}
              {(activeSection === 'ALL' || activeSection === 'AFTER_SALES') && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-sky-500 rounded" />
                      <h3 className="text-sm font-bold text-slate-800">
                        售后技术排障与常见问题 FAQ ({(activeProduct.afterSales || []).length})
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {(activeProduct.afterSales || []).map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-sky-50/30 border border-sky-200/80 rounded-xl space-y-2 text-xs group hover:bg-sky-50/60 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-sky-600 shrink-0" />
                            <span>{faq.question}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => copyToClipboard(`【故障问题】${faq.question}\n【排查指引】${faq.answer}`, `faq-${idx}`)}
                              className="p-1 rounded text-slate-500 hover:text-sky-700 hover:bg-white transition-colors"
                              title="复制问题与解答"
                            >
                              {copiedKey === `faq-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => handleDeleteFaq(idx)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-white transition-colors"
                              title="删除"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-slate-600 leading-relaxed bg-white p-2.5 rounded-lg border border-sky-100 font-normal">
                          {faq.answer}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add FAQ Form */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <input
                      type="text"
                      value={newFaqQ}
                      onChange={(e) => setNewFaqQ(e.target.value)}
                      placeholder="输入售后常见故障/问题（如：电机启动异响打滑怎么办？）"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                    <textarea
                      rows={2}
                      value={newFaqA}
                      onChange={(e) => setNewFaqA(e.target.value)}
                      placeholder="输入详细的售后排查步骤与解决方案..."
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={handleAddFaq}
                        className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                      >
                        + 保存售后FAQ
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Marketing & Sales Scripts */}
              {(activeSection === 'ALL' || activeSection === 'SCRIPTS') && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-purple-500 rounded" />
                      <h3 className="text-sm font-bold text-slate-800">
                        该型号专属营销与沟通话术 ({(activeProduct.marketingScripts || []).length})
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {(activeProduct.marketingScripts || []).map((script, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-purple-50/30 border border-purple-200/80 rounded-xl space-y-2 text-xs group hover:bg-purple-50/60 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-purple-950">
                            【{script.title}】
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => copyToClipboard(script.content, `sc-${idx}`)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-purple-100 text-purple-700 font-semibold border border-purple-200 shadow-2xs transition-all"
                            >
                              {copiedKey === `sc-${idx}` ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>已复制</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>一键复制话术</span>
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteScript(idx)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-white transition-colors"
                              title="删除"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-purple-100 font-mono text-[11px]">
                          {script.content}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Script Form */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <input
                      type="text"
                      value={newScriptTitle}
                      onChange={(e) => setNewScriptTitle(e.target.value)}
                      placeholder="话术标题（如：展会获客跟进话术、WhatsApp 催单样单等）"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                    />
                    <textarea
                      rows={2}
                      value={newScriptContent}
                      onChange={(e) => setNewScriptContent(e.target.value)}
                      placeholder="话术具体中英文沟通正文..."
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={handleAddScript}
                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                      >
                        + 保存营销话术
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Media & Document Attachments (Photos, Specs, Manuals) */}
              {(activeSection === 'ALL' || activeSection === 'MEDIA') && (
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-emerald-500 rounded" />
                      <h3 className="text-sm font-bold text-slate-800">
                        产品照片实拍与说明书附件
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-all">
                        <Image className="w-3.5 h-3.5" />
                        <span>上传照片</span>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      <label className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-all">
                        <FileText className="w-3.5 h-3.5" />
                        <span>上传文件/说明书</span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.xlsx,.xls,.txt"
                          onChange={handleDocumentUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Image Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700">
                        📷 产品实拍与结构图 ({(activeProduct.images || []).length})
                      </span>
                      {(activeProduct.images || []).length > 0 && (
                        <span className="text-[11px] text-indigo-600 font-medium">
                          💡 点击任意照片可全屏翻页查看与保存下载
                        </span>
                      )}
                    </div>

                    {(activeProduct.images || []).length === 0 ? (
                      <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400 bg-slate-50/50">
                        暂未上传照片，可点击右上角「上传照片」多选批量添加实拍图、尺寸图或结构照片
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {activeProduct.images.map((img, imgIdx) => (
                          <div 
                            key={img.id} 
                            onClick={() => setActiveGalleryIndex(imgIdx)}
                            className="relative group rounded-xl border border-slate-200 overflow-hidden bg-slate-50 cursor-pointer shadow-xs hover:border-indigo-400 hover:shadow-md transition-all"
                          >
                            <img
                              src={img.url}
                              alt={img.name}
                              className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                            
                            {/* Hover Overlay with View Tip */}
                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1 pointer-events-none">
                              <Eye className="w-4 h-4" />
                              <span>点击查看与下载</span>
                            </div>

                            <div className="p-1.5 text-[10px] text-slate-600 truncate bg-white font-medium flex items-center justify-between">
                              <span className="truncate">{img.name}</span>
                            </div>

                            {/* Delete Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteImage(img.id);
                              }}
                              className="absolute top-1.5 right-1.5 p-1 rounded-full bg-slate-900/70 hover:bg-rose-600 text-white transition-all opacity-0 group-hover:opacity-100 shadow-sm z-10"
                              title="删除图片"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Document List */}
                  <div>
                    <span className="text-xs font-bold text-slate-700 mb-2 block">
                      📄 技术手册、规格书与安装说明文档 ({(activeProduct.documents || []).length})
                    </span>
                    {(activeProduct.documents || []).length === 0 ? (
                      <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400 bg-slate-50/50">
                        暂无说明书文件，可点击右上角「上传文件/说明书」多选批量添加 PDF、Word 或参数表格
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {activeProduct.documents.map(doc => (
                          <div key={doc.id} className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 bg-slate-50/70 hover:bg-white flex items-center justify-between text-xs transition-all shadow-2xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="truncate">
                                <p className="font-bold text-slate-800 truncate">{doc.name}</p>
                                <span className="text-[10px] text-slate-400">{doc.size} · 上传于 {doc.uploadedAt}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              {/* 预览按钮 */}
                              <button
                                onClick={() => setActivePreviewDoc(doc)}
                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                                title="在线预览此文件"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>预览</span>
                              </button>

                              {/* 下载按钮 */}
                              <a
                                href={doc.url}
                                download={doc.name}
                                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="下载保存此文件"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>

                              {/* 删除按钮 */}
                              <button
                                onClick={() => handleDeleteDocument(doc.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="删除"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
              请从左侧选择一个产品型号查看
            </div>
          )}
        </div>

      </div>

      {/* ================= 弹窗组件 1: 产品型号编辑 / 新建模态框 ================= */}
      {isProductModelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {editingProductModel.id ? '编辑产品型号基本信息' : '新建产品知识库型号'}
                </h3>
              </div>
              <button
                onClick={() => setIsProductModelModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  产品型号代码 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingProductModel.model}
                  onChange={(e) => setEditingProductModel(prev => ({ ...prev, model: e.target.value }))}
                  placeholder="例如：XH-S6-Pro 或 PKM-C022"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  产品名称 / 规格说明
                </label>
                <input
                  type="text"
                  value={editingProductModel.name}
                  onChange={(e) => setEditingProductModel(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="例如：重型双臂平开门机 (全套) / 智能主板"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  所属品类分类
                </label>
                <input
                  type="text"
                  value={editingProductModel.category}
                  onChange={(e) => setEditingProductModel(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="例如：平开门机 / 平移门机 / 直流电机 / 通用配件"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <span className="text-[10px] text-slate-400">快速填入：</span>
                  {['平开门机', '平移门机', '直流电机', '通用配件', '智能控制箱', '遥控与传感器'].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setEditingProductModel(prev => ({ ...prev, category: cat }))}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-[10px] transition-colors"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50">
              <button
                type="button"
                onClick={() => setIsProductModelModalOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveProductModel}
                className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
              >
                保存型号信息
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 弹窗组件 2: 高清照片画廊查看与下载模态框 ================= */}
      {activeGalleryIndex !== null && activeProduct && (activeProduct.images || [])[activeGalleryIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-white">
            {/* Gallery Header */}
            <div className="px-6 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2 min-w-0">
                <Image className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-bold text-sm truncate">
                  {activeProduct.images[activeGalleryIndex].name}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-xs shrink-0 font-mono">
                  {activeGalleryIndex + 1} / {activeProduct.images.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={activeProduct.images[activeGalleryIndex].url}
                  download={activeProduct.images[activeGalleryIndex].name}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                  title="保存下载原图到本地"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>保存下载原图</span>
                </a>

                <button
                  onClick={() => setActiveGalleryIndex(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Gallery Image Main Area */}
            <div className="relative flex-1 flex items-center justify-center p-4 bg-black/40 overflow-hidden min-h-[420px]">
              <img
                src={activeProduct.images[activeGalleryIndex].url}
                alt={activeProduct.images[activeGalleryIndex].name}
                className="max-h-[68vh] max-w-full object-contain rounded-lg shadow-2xl"
              />

              {/* Prev Button */}
              {activeProduct.images.length > 1 && (
                <button
                  onClick={() => setActiveGalleryIndex((activeGalleryIndex - 1 + activeProduct.images.length) % activeProduct.images.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white transition-all shadow-lg"
                  title="上一张照片"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              {/* Next Button */}
              {activeProduct.images.length > 1 && (
                <button
                  onClick={() => setActiveGalleryIndex((activeGalleryIndex + 1) % activeProduct.images.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white transition-all shadow-lg"
                  title="下一张照片"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Gallery Bottom Bar */}
            <div className="px-6 py-2.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
              <span>型号关联：{activeProduct.model} · {activeProduct.name}</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    handleDeleteImage(activeProduct.images[activeGalleryIndex].id);
                    if (activeProduct.images.length <= 1) {
                      setActiveGalleryIndex(null);
                    } else {
                      setActiveGalleryIndex(prev => Math.max(0, prev - 1));
                    }
                  }}
                  className="text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>删除此照片</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 弹窗组件 3: 技术文件/说明书在线预览模态框 ================= */}
      {activePreviewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <h3 className="font-bold text-slate-900 text-sm truncate">
                    {activePreviewDoc.name}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    大小：{activePreviewDoc.size} · 上传时间：{activePreviewDoc.uploadedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activePreviewDoc.url}
                  download={activePreviewDoc.name}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下载文件到本地</span>
                </a>
                <button
                  onClick={() => setActivePreviewDoc(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Preview Content Area */}
            <div className="p-4 flex-1 overflow-y-auto bg-slate-100/70 flex items-center justify-center min-h-[480px]">
              {activePreviewDoc.name.toLowerCase().endsWith('.pdf') || (activePreviewDoc.url && activePreviewDoc.url.startsWith('data:application/pdf')) ? (
                <iframe
                  src={activePreviewDoc.url}
                  title={activePreviewDoc.name}
                  className="w-full h-[72vh] rounded-xl border border-slate-300 bg-white shadow-inner"
                />
              ) : activePreviewDoc.name.toLowerCase().match(/\.(jpg|jpeg|png|webp|gif|svg)$/) || (activePreviewDoc.url && activePreviewDoc.url.startsWith('data:image/')) ? (
                <div className="text-center">
                  <img
                    src={activePreviewDoc.url}
                    alt={activePreviewDoc.name}
                    className="max-h-[65vh] max-w-full object-contain rounded-xl shadow-md border border-slate-200"
                  />
                </div>
              ) : (
                <div className="max-w-md p-8 bg-white rounded-2xl border border-slate-200 shadow-md text-center space-y-4">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                    <FileSpreadsheet className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1">{activePreviewDoc.name}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      该文档格式已完整保存在工作台中。点击下方按钮可立即保存到电脑并在本地 Office / WPS 软件中直接打开查看。
                    </p>
                  </div>
                  <a
                    href={activePreviewDoc.url}
                    download={activePreviewDoc.name}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all w-full"
                  >
                    <Download className="w-4 h-4" />
                    <span>立即下载并打开</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
