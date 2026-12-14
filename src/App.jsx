import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import StatsOverview from './components/StatsOverview';
import CustomerTable from './components/CustomerTable';
import CustomerModal from './components/CustomerModal';
import CustomerDrawer from './components/CustomerDrawer';
import TaskBoard from './components/TaskBoard';
import DormantAlerts from './components/DormantAlerts';
import SalesToolkit from './components/SalesToolkit';
import ImportExcelModal from './components/ImportExcelModal';
import DataSyncModal from './components/DataSyncModal';
import SettingsModal from './components/SettingsModal';
import LeftSidebarCalendar from './components/LeftSidebarCalendar';
import HolidayModal from './components/HolidayModal';
import CalculatorModal from './components/CalculatorModal';
import ExchangeRateModal from './components/ExchangeRateModal';
import ShippingCalculatorModal from './components/ShippingCalculatorModal';

// 大型独立功能组件与模态框采用动态按需懒加载，大幅减轻首屏体积并防止白屏
const GoogleTranslateModal = lazy(() => import('./components/GoogleTranslateModal'));
const WorldMapModal = lazy(() => import('./components/WorldMapModal'));
const ZhongtongWorkbench = lazy(() => import('./components/ZhongtongWorkbench'));
const ProductQuotationWorkbench = lazy(() => import('./components/ProductQuotationWorkbench'));
const ProductKnowledgeWorkbench = lazy(() => import('./components/ProductKnowledgeWorkbench'));

const TabLoadingFallback = () => (
  <div className="p-16 text-center text-slate-400 space-y-3 bg-white rounded-2xl border border-slate-200 shadow-2xs">
    <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
    <p className="text-xs font-bold text-slate-600">正在按需加载工作台模块...</p>
  </div>
);

import { INITIAL_CUSTOMERS, INITIAL_TASKS, migrateCustomerType } from './data/mockData';
import { exportCustomersToExcel, exportTasksToExcel } from './utils/excelExport';
import { fetchCloudData, pushCloudDataDebounced } from './utils/cloudSync';
import { todayKey } from './utils/workbenchTools';

const STORAGE_CUSTOMERS_KEY = 'b2b_sales_customers_v4';
const STORAGE_TASKS_KEY = 'b2b_sales_tasks_v4';
const STORAGE_SETTINGS_KEY = 'b2b_sales_settings_v1';

const DEFAULT_SETTINGS = {
  workbenchName: 'B2B销售协同工作台',
  codePrefix: 'YXL',
  signName: 'Ben',
  productCategories: ''
};

// 过滤掉历史遗留的系统自动生成 mock 待办，并严格清洗任务标题防止对象传入导致 React #31 崩溃
const MOCK_TASK_TITLES = new Set([
  '回访重点客户，跟进测样反馈与批量采购计划',
  '向意向客户推送最新产品目录与报价',
  '跟进测样客户，确认批量下单意向',
  '与重点客户确认定制方案细节',
  '整理本周客户回访清单与跟进记录'
]);
const MOCK_TASK_IDS = new Set(['task-1', 'task-2', 'task-3', 'task-4', 'task-5']);

function cleanAndSanitizeTasks(list) {
  if (!Array.isArray(list)) return [];
  return list.map(t => {
    if (!t || typeof t !== 'object') return null;
    let title = t.title;
    let customerId = t.customerId;
    let customerName = t.customerName;

    // 自我修复：如果历史坏数据将客户对象误存为 title，自动提取还原为合法字符串
    if (typeof title === 'object' && title !== null) {
      customerId = customerId || title.id;
      customerName = customerName || title.name || title.company;
      title = `跟进客户【${customerName || '重点客户'}】：推进商机与采购需求`;
    } else if (typeof title !== 'string') {
      title = String(title || '推进客户跟进');
    }

    // 过滤遗留 mock 示例
    if (MOCK_TASK_TITLES.has(title) || MOCK_TASK_IDS.has(t.id)) {
      return null;
    }

    return {
      ...t,
      title,
      customerId: customerId || null,
      customerName: customerName || null
    };
  }).filter(Boolean);
}

export default function App() {
  // Navigation & Filtering State
  const [activeTab, setActiveTab] = useState('overview'); // overview, customers, tasks, dormant, toolkit
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState('ALL');
  const [filterStage, setFilterStage] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL'); // ALL | WON | POTENTIAL
  const [activeListCategory, setActiveListCategory] = useState('ALL'); // ALL | POTENTIAL | BEN | OTHER_OLD

  // Customer Data State (88 built-in authentic clients by default)
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOMERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(migrateCustomerType);
      }
    } catch (e) {
      console.error('Failed to load local customers', e);
    }
    return INITIAL_CUSTOMERS;
  });

  // Tasks State（加载时自动进行深度数据清洗与自我修复）
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TASKS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = cleanAndSanitizeTasks(parsed);
          localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(cleaned));
          return cleaned;
        }
      }
    } catch (e) {
      console.error('Failed to load local tasks', e);
    }
    return INITIAL_TASKS;
  });

  // Workbench Settings (generic: any product category / brand / market)
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      console.error('Failed to load settings', e);
    }
    return DEFAULT_SETTINGS;
  });

  // Cloud Sync State
  const [cloudSyncStatus, setCloudSyncStatus] = useState('synced'); // 'synced' | 'syncing' | 'error'

  // Modals & Drawers State
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [selectedDrawerCustomer, setSelectedDrawerCustomer] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDataSyncOpen, setIsDataSyncOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // New Global Feature Modals (Calendar Holiday, Calculator, Exchange Rates, Zhongtong Shipping, Translator, World Map)
  const [selectedHoliday, setSelectedHoliday] = useState(null);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isExchangeRateOpen, setIsExchangeRateOpen] = useState(false);
  const [isShippingCalculatorOpen, setIsShippingCalculatorOpen] = useState(false);
  const [isGoogleTranslateOpen, setIsGoogleTranslateOpen] = useState(false);
  const [isWorldMapOpen, setIsWorldMapOpen] = useState(false);

  // Notification Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Initial Cloud Sync on Mount
  useEffect(() => {
    let isMounted = true;
    const initCloud = async () => {
      setCloudSyncStatus('syncing');
      try {
        const cloudData = await fetchCloudData();
        if (isMounted && cloudData && cloudData.customers && cloudData.customers.length > 0) {
          // If cloud has valid customer data, merge with new initial customers (e.g. newly imported other old customers)
          const cloudCodes = new Set(cloudData.customers.map(c => c.code).filter(Boolean));
          const missingInitials = INITIAL_CUSTOMERS.filter(ic => ic.code && !cloudCodes.has(ic.code));
          const merged = [...cloudData.customers.map(migrateCustomerType), ...missingInitials];
          
          setCustomers(merged);
          localStorage.setItem(STORAGE_CUSTOMERS_KEY, JSON.stringify(merged));
          if (missingInitials.length > 0) {
            pushCloudDataDebounced(merged, cloudData.tasks || tasks, cloudData.settings || settings, setCloudSyncStatus);
          }
          if (cloudData.tasks && Array.isArray(cloudData.tasks)) {
            const cleanedTasks = cleanAndSanitizeTasks(cloudData.tasks);
            setTasks(cleanedTasks);
            localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(cleanedTasks));
            if (cleanedTasks.length !== cloudData.tasks.length || JSON.stringify(cleanedTasks) !== JSON.stringify(cloudData.tasks)) {
              pushCloudDataDebounced(merged, cleanedTasks, cloudData.settings || settings, setCloudSyncStatus);
            }
          }
          if (cloudData.settings && typeof cloudData.settings === 'object') {
            setSettings(prev => ({ ...prev, ...cloudData.settings }));
          }
          setCloudSyncStatus('synced');
        } else {
          // Push initial local 88 customers to cloud if empty
          pushCloudDataDebounced(customers, tasks, settings, setCloudSyncStatus);
        }
      } catch (err) {
        console.error('Cloud sync mount error:', err);
        setCloudSyncStatus('error');
      }
    };

    initCloud();
    return () => { isMounted = false; };
  }, []);

  // Save changes to localStorage & auto-sync to cloud
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOMERS_KEY, JSON.stringify(customers));
      pushCloudDataDebounced(customers, tasks, settings, setCloudSyncStatus);
    } catch (e) {
      console.error('Error saving customers', e);
    }
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
      pushCloudDataDebounced(customers, tasks, settings, setCloudSyncStatus);
    } catch (e) {
      console.error('Error saving tasks', e);
    }
  }, [tasks]);

  // 工作台设置持久化 + 同步云端
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
      pushCloudDataDebounced(customers, tasks, settings, setCloudSyncStatus);
    } catch (e) {
      console.error('Error saving settings', e);
    }
  }, [settings]);

  // Keep drawer customer synchronized
  useEffect(() => {
    if (selectedDrawerCustomer) {
      const updated = customers.find(c => c.id === selectedDrawerCustomer.id);
      if (updated) {
        setSelectedDrawerCustomer(updated);
      }
    }
  }, [customers]);

  // Manual Trigger for Cloud Sync
  const handleManualCloudSync = async () => {
    setCloudSyncStatus('syncing');
    showToast('正在双向同步云端数据...');
    try {
      const cloudData = await fetchCloudData();
      if (cloudData && cloudData.customers && cloudData.customers.length > 0) {
        setCustomers(cloudData.customers.map(migrateCustomerType));
        if (cloudData.tasks && Array.isArray(cloudData.tasks)) {
          const cleaned = cleanAndSanitizeTasks(cloudData.tasks);
          setTasks(cleaned);
          localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(cleaned));
        }
        if (cloudData.settings && typeof cloudData.settings === 'object') {
          setSettings(prev => ({ ...prev, ...cloudData.settings }));
        }
        setCloudSyncStatus('synced');
        showToast('✅ 云端双向同步完成！');
      } else {
        await pushCloudDataDebounced(customers, tasks, settings, setCloudSyncStatus);
        setCloudSyncStatus('synced');
        showToast('✅ 本地数据已同步至云端！');
      }
    } catch (e) {
      setCloudSyncStatus('error');
      showToast('❌ 同步遇到问题，已保留本地缓存');
    }
  };

  // Dormant customers calculation (>7 days without contact)
  const dormantCustomers = customers.filter(c => {
    if (!c.lastFollowUp) return false;
    const last = new Date(c.lastFollowUp);
    const today = new Date();
    const diffDays = Math.floor((today - last) / (1000 * 60 * 60 * 24));
    return diffDays >= 7 && c.stage !== '已成交' && c.stage !== '暂时搁置';
  });

  const todayTasksCount = tasks.filter(t => !t.completed).length;

  // Filtered customers based on search query, tier, and stage
  const filteredCustomers = customers.filter(c => {
    const q = searchQuery.toLowerCase().trim();
    const matchQuery = !q || 
      (c.code && c.code.toLowerCase().includes(q)) ||
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.company && c.company.toLowerCase().includes(q)) ||
      (c.country && c.country.toLowerCase().includes(q)) ||
      (c.phone && c.phone.toLowerCase().includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.productNeeds && c.productNeeds.toLowerCase().includes(q)) ||
      (c.notes && c.notes.toLowerCase().includes(q));

    const matchTier = filterTier === 'ALL' || c.tier === filterTier;
    const matchStage = filterStage === 'ALL' || c.stage === filterStage;
    const matchType = filterType === 'ALL' || (migrateCustomerType(c).type === filterType);
    
    // 三大分类列表过滤 (全部 / 潜力未成交客户 / Ben的客户 / 其他业务的老客户)
    const custCat = migrateCustomerType(c).category || 'BEN';
    const matchListCategory = activeListCategory === 'ALL' || custCat === activeListCategory;

    return matchQuery && matchTier && matchStage && matchType && matchListCategory;
  });

  // Handlers for Customer CRUD
  const handleSaveCustomer = (customerData) => {
    if (editingCustomer) {
      setCustomers(prev => prev.map(c => c.id === editingCustomer.id ? { ...c, ...customerData } : c));
      showToast(`已更新客户：${customerData.name}`);
    } else {
      const newCust = {
        ...customerData,
        id: `cust-${Date.now()}`,
        code: customerData.code || `${settings.codePrefix}${String(customers.length + 1).padStart(3, '0')}`,
        lastFollowUp: todayKey(),
        logs: [
          {
            id: `log-${Date.now()}`,
            date: new Date().toLocaleString('zh-CN'),
            content: `新建客户建档入库。需求：${customerData.productNeeds || '待沟通'}`
          }
        ]
      };
      setCustomers(prev => [newCust, ...prev]);
      showToast(`已成功录入客户：${newCust.name}`);
    }
    setIsCustomerModalOpen(false);
    setEditingCustomer(null);
  };

  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setIsCustomerModalOpen(true);
  };

  const handleDeleteCustomer = (customerId) => {
    const target = customers.find(c => c.id === customerId);
    if (window.confirm(`确定要从工作台移除客户【${target?.name || '该客户'}】吗？`)) {
      setCustomers(prev => prev.filter(c => c.id !== customerId));
      if (selectedDrawerCustomer?.id === customerId) {
        setSelectedDrawerCustomer(null);
      }
      showToast('客户已删除');
    }
  };

  // Add Follow-up Log to Customer
  const handleAddLog = (customerId, logText, newNextDate) => {
    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        const newLog = {
          id: `log-${Date.now()}`,
          date: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
          content: logText
        };
        return {
          ...c,
          lastFollowUp: todayKey(),
          nextFollowUp: newNextDate || c.nextFollowUp,
          logs: [newLog, ...(c.logs || [])]
        };
      }
      return c;
    }));
    showToast('跟进记录已保存');
  };

  // Quick Add Task from Customer Drawer or Dormant Alert
  const handleQuickAddTask = (titleOrCustomer, customerId, customerName, dueDate = todayKey(), priority = 'urgent') => {
    let finalTitle = titleOrCustomer;
    let finalCustomerId = customerId;
    let finalCustomerName = customerName;

    // 严密防错：如果传入的是客户对象 (c)
    if (typeof titleOrCustomer === 'object' && titleOrCustomer !== null) {
      finalCustomerId = titleOrCustomer.id || customerId;
      finalCustomerName = titleOrCustomer.name || titleOrCustomer.company || customerName;
      finalTitle = `跟进客户【${finalCustomerName || '重点客户'}】：推进商机与采购需求`;
    } else if (typeof titleOrCustomer !== 'string') {
      finalTitle = String(titleOrCustomer || '推进客户跟进');
    }

    const newTask = {
      id: `task-${Date.now()}`,
      title: finalTitle,
      priority,
      customerId: finalCustomerId || null,
      customerName: finalCustomerName || null,
      dueDate,
      dueTime: '14:00',
      completed: false,
      category: '客户推进'
    };
    setTasks(prev => cleanAndSanitizeTasks([newTask, ...prev]));
    showToast('已创建关联待办任务');
  };

  // Task Operations
  const handleToggleTask = (taskId) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    showToast('待办已移除');
  };

  const handleAddTask = (newTaskData) => {
    const newTask = {
      ...newTaskData,
      id: `task-${Date.now()}`
    };
    setTasks(prev => [newTask, ...prev]);
    showToast('待办任务已新增');
  };

  // Import Excel Success Handler
  const handleImportSuccess = (importedCustomers, mode) => {
    const migratedImports = importedCustomers.map(migrateCustomerType);
    if (mode === 'REPLACE') {
      setCustomers(migratedImports);
    } else {
      setCustomers(prev => {
        const existingCodes = new Set(prev.map(p => p.code).filter(Boolean));
        const nonDuplicateImports = migratedImports.filter(item => !item.code || !existingCodes.has(item.code));
        return [...nonDuplicateImports, ...prev];
      });
    }
    showToast(`成功导入 ${importedCustomers.length} 位客户并自动同步云端！`);
  };

  // Reset to Built-in 88 Customers
  const handleResetData = () => {
    if (window.confirm('确定要将工作台数据恢复为初始 88 位完整成交客户名单吗？')) {
      setCustomers(INITIAL_CUSTOMERS);
      setTasks(INITIAL_TASKS);
      localStorage.setItem(STORAGE_CUSTOMERS_KEY, JSON.stringify(INITIAL_CUSTOMERS));
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(INITIAL_TASKS));
      pushCloudDataDebounced(INITIAL_CUSTOMERS, INITIAL_TASKS, settings, setCloudSyncStatus);
      showToast('已重置并载入内置 88 位客户');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenCustomerModal={() => {
          setEditingCustomer(null);
          setIsCustomerModalOpen(true);
        }}
        onOpenTaskModal={() => setIsTaskModalOpen(true)}
        onOpenImportExcel={() => setIsImportModalOpen(true)}
        onOpenDataSync={() => setIsDataSyncOpen(true)}
        onExportExcel={() => exportCustomersToExcel(filteredCustomers, settings.codePrefix)}
        onResetData={handleResetData}
        onManualCloudSync={handleManualCloudSync}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
        onOpenExchangeRate={() => setIsExchangeRateOpen(true)}
        onOpenShippingCalculator={() => setIsShippingCalculatorOpen(true)}
        onOpenGoogleTranslate={() => setIsGoogleTranslateOpen(true)}
        onOpenWorldMap={() => setIsWorldMapOpen(true)}
        cloudSyncStatus={cloudSyncStatus}
        dormantCount={dormantCustomers.length}
        todayTasksCount={todayTasksCount}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-slide-up">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container: Split View with Left Sidebar Calendar & Right Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden max-w-[1720px] w-full mx-auto">
        
        {/* Left Column: Global Holiday Calendar + Fast Calculator / FX Rate Ticker */}
        <LeftSidebarCalendar
          onSelectHoliday={(holiday) => setSelectedHoliday(holiday)}
          onOpenCalculator={() => setIsCalculatorOpen(true)}
          onOpenExchangeRate={() => setIsExchangeRateOpen(true)}
          onOpenShippingCalculator={() => setIsShippingCalculatorOpen(true)}
          onOpenGoogleTranslate={() => setIsGoogleTranslateOpen(true)}
          onOpenWorldMap={() => setIsWorldMapOpen(true)}
          activeTab={activeTab}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />

        {/* Right Main Content Workspace */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6">
          
          {/* Top Metric Cards Overview (Always visible on Overview tab) */}
          <StatsOverview
            customers={customers}
            tasks={tasks}
            dormantCustomers={dormantCustomers}
            onFilterByTier={(tier) => {
              setFilterTier(tier);
              setActiveTab('customers');
            }}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />

          {/* Tab 1: Overview Dashboard (Customer Table + Side Pending Tasks) */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-4">
                <CustomerTable
                  customers={filteredCustomers}
                  allCustomers={customers}
                  onSelectCustomer={(cust) => setSelectedDrawerCustomer(cust)}
                  onEditCustomer={handleEditCustomer}
                  onDeleteCustomer={handleDeleteCustomer}
                  onOpenNewCustomer={() => {
                    setEditingCustomer(null);
                    setIsCustomerModalOpen(true);
                  }}
                  filterTier={filterTier}
                  setFilterTier={setFilterTier}
                  filterStage={filterStage}
                  setFilterStage={setFilterStage}
                  filterType={filterType}
                  setFilterType={setFilterType}
                  activeListCategory={activeListCategory}
                  setActiveListCategory={setActiveListCategory}
                  codePrefix={settings.codePrefix}
                  searchQuery={searchQuery}
                  onOpenImportModal={() => setIsImportModalOpen(true)}
                />
              </div>

              <div className="space-y-6">
                <TaskBoard
                  tasks={tasks}
                  customers={customers}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                  onAddTask={handleAddTask}
                  onSelectCustomerById={(cust) => setSelectedDrawerCustomer(cust)}
                  onExportTasks={() => exportTasksToExcel(tasks)}
                />
              </div>
            </div>
          )}

          {/* Tab 2: Full Customer Database & Deals Pool */}
          {activeTab === 'customers' && (
            <CustomerTable
              customers={filteredCustomers}
              allCustomers={customers}
              onSelectCustomer={(cust) => setSelectedDrawerCustomer(cust)}
              onEditCustomer={handleEditCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onOpenNewCustomer={() => {
                setEditingCustomer(null);
                setIsCustomerModalOpen(true);
              }}
              filterTier={filterTier}
              setFilterTier={setFilterTier}
              filterStage={filterStage}
              setFilterStage={setFilterStage}
              filterType={filterType}
              setFilterType={setFilterType}
              activeListCategory={activeListCategory}
              setActiveListCategory={setActiveListCategory}
              codePrefix={settings.codePrefix}
              searchQuery={searchQuery}
              onOpenImportModal={() => setIsImportModalOpen(true)}
            />
          )}

          {/* Tab 3: Detailed Task & Schedule Management */}
          {activeTab === 'tasks' && (
            <div className="max-w-4xl mx-auto">
              <TaskBoard
                tasks={tasks}
                customers={customers}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onAddTask={handleAddTask}
                onSelectCustomerById={(cust) => setSelectedDrawerCustomer(cust)}
                onExportTasks={() => exportTasksToExcel(tasks)}
              />
            </div>
          )}

          {/* Tab 4: Dormant Radar (>7 Days Follow-up Warning) */}
          {activeTab === 'dormant' && (
            <DormantAlerts
              dormantCustomers={dormantCustomers}
              onSelectCustomer={(cust) => setSelectedDrawerCustomer(cust)}
              onQuickAddTask={handleQuickAddTask}
            />
          )}

          {/* Tab 5: Sales Toolkit (Scripts & Margin Calculator & Zhongtong Shipping) */}
          {activeTab === 'toolkit' && (
            <SalesToolkit onOpenShippingCalculator={() => setIsShippingCalculatorOpen(true)} />
          )}

          {/* Tab 6: Zhongtong Domestic Shipping Workbench */}
          {activeTab === 'shipping' && (
            <Suspense fallback={<TabLoadingFallback />}>
              <ZhongtongWorkbench onNavigateTab={(tab) => setActiveTab(tab)} />
            </Suspense>
          )}

          {/* Tab 7: Product Pricing & Quotation Workbench */}
          {activeTab === 'quotation' && (
            <Suspense fallback={<TabLoadingFallback />}>
              <ProductQuotationWorkbench onNavigateTab={(tab) => setActiveTab(tab)} />
            </Suspense>
          )}

          {/* Tab 8: Product Selling Points, After-sales FAQ & Scripts (Photos/Files Support) */}
          {activeTab === 'knowledge' && (
            <Suspense fallback={<TabLoadingFallback />}>
              <ProductKnowledgeWorkbench onNavigateTab={(tab) => setActiveTab(tab)} />
            </Suspense>
          )}

        </main>
      </div>

      {/* Customer Detail & Follow-up Drawer */}
      <CustomerDrawer
        customer={selectedDrawerCustomer}
        isOpen={Boolean(selectedDrawerCustomer)}
        onClose={() => setSelectedDrawerCustomer(null)}
        onAddLog={handleAddLog}
        onEditCustomer={handleEditCustomer}
        onQuickAddTask={handleQuickAddTask}
      />

      {/* Customer Create / Edit Modal */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => {
          setIsCustomerModalOpen(false);
          setEditingCustomer(null);
        }}
        onSave={handleSaveCustomer}
        initialData={editingCustomer}
        productHint={settings.productCategories}
      />

      {/* Excel Import Modal */}
      <ImportExcelModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleImportSuccess}
        codePrefix={settings.codePrefix}
      />

      {/* Data Sync & Cloud Backup Modal */}
      <DataSyncModal
        isOpen={isDataSyncOpen}
        onClose={() => setIsDataSyncOpen(false)}
        customers={customers}
        tasks={tasks}
        onRestoreBackup={(backupData) => {
          if (backupData.customers) setCustomers(backupData.customers);
          if (backupData.tasks) setTasks(backupData.tasks);
          showToast('备份数据已成功恢复并同步至云端');
        }}
        onResetToBuiltin={handleResetData}
      />

      {/* Quick Add Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6">
            <h3 className="text-base font-bold text-slate-800 mb-4">新建待办与跟进日程</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              handleAddTask({
                title: fd.get('title'),
                priority: fd.get('priority'),
                customerId: fd.get('customerId') || null,
                customerName: fd.get('customerName') || '个人日程',
                dueDate: fd.get('dueDate'),
                dueTime: fd.get('dueTime') || '14:00',
                completed: false,
                category: fd.get('category') || '商机推进'
              });
              setIsTaskModalOpen(false);
            }} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">待办任务名称 *</label>
                <input
                  name="title"
                  required
                  placeholder="例如：给华东机电陈总发送第2版报价..."
                  className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">优先级</label>
                  <select name="priority" className="w-full p-2 text-xs border border-slate-300 rounded-lg">
                    <option value="urgent">🔴 紧急促单</option>
                    <option value="high">🟡 重点推进</option>
                    <option value="normal">🟢 常规跟进</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">截止日期</label>
                  <input type="date" name="dueDate" defaultValue={todayKey()} className="w-full p-2 text-xs border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsTaskModalOpen(false)} className="px-4 py-2 text-xs border rounded-lg text-slate-600">取消</button>
                <button type="submit" className="px-4 py-2 text-xs bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg">创建待办</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Holiday Detail Modal */}
      <HolidayModal
        holiday={selectedHoliday}
        isOpen={Boolean(selectedHoliday)}
        onClose={() => setSelectedHoliday(null)}
        signName={settings.signName}
      />

      {/* Workbench Generic Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={(s) => {
          setSettings(s);
          showToast('✅ 工作台设置已保存并同步云端');
        }}
      />

      {/* Global Interactive Calculator Modal */}
      <CalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />

      {/* Global Live Exchange Rates Modal */}
      <ExchangeRateModal
        isOpen={isExchangeRateOpen}
        onClose={() => setIsExchangeRateOpen(false)}
      />

      {/* Zhongtong Shipping Calculator Modal (Dual Currency) */}
      <ShippingCalculatorModal
        isOpen={isShippingCalculatorOpen}
        onClose={() => setIsShippingCalculatorOpen(false)}
      />

      {/* Global Multi-language Google Translate Modal */}
      {isGoogleTranslateOpen && (
        <Suspense fallback={null}>
          <GoogleTranslateModal
            isOpen={isGoogleTranslateOpen}
            onClose={() => setIsGoogleTranslateOpen(false)}
          />
        </Suspense>
      )}

      {/* Global World Map & Google Maps Locator Modal */}
      {isWorldMapOpen && (
        <Suspense fallback={null}>
          <WorldMapModal
            isOpen={isWorldMapOpen}
            onClose={() => setIsWorldMapOpen(false)}
          />
        </Suspense>
      )}

    </div>
  );
}
