import React from 'react';
import {
  Building2,
  PlusCircle,
  FileSpreadsheet,
  RotateCcw,
  Search,
  Bell,
  Layers,
  CalendarCheck,
  AlertTriangle,
  Wrench,
  Sparkles,
  Upload,
  RefreshCw,
  Cloud,
  Calculator,
  TrendingUp,
  Calendar as CalendarIcon,
  Settings,
  Truck,
  Tag,
  Languages,
  Map
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  settings,
  onOpenSettings,
  onOpenCustomerModal,
  onOpenTaskModal,
  onOpenImportExcel,
  onOpenDataSync,
  onExportExcel,
  onResetData,
  onManualCloudSync,
  onOpenCalculator,
  onOpenExchangeRate,
  onOpenShippingCalculator,
  onOpenGoogleTranslate,
  onOpenWorldMap,
  cloudSyncStatus, // 'synced' | 'syncing' | 'error'
  dormantCount,
  todayTasksCount
}) {
  const workbenchName = (settings && settings.workbenchName) || 'B2B销售协同工作台';
  const productCategories = (settings && settings.productCategories) || '';
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="px-4 py-2.5 flex items-center justify-between gap-3">
        
        {/* Brand / Title with Cloud Sync Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white shadow-sm font-bold text-sm">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-800 leading-none">
                  {workbenchName}
                </h1>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 font-bold border border-sky-200">
                  通用版
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {productCategories
                  ? `主营品类：${productCategories} · 客户跟进 · 待办推进 · 节日日历 · 实时汇率`
                  : '客户跟进 · 待办推进 · 沉睡预警 · 节日日历 · 实时汇率'}
              </p>
            </div>
          </div>

          {/* Real-time Cloud Sync Badge */}
          <button
            onClick={onManualCloudSync}
            className={`hidden sm:inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-medium transition-all ${
              cloudSyncStatus === 'syncing'
                ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                : cloudSyncStatus === 'error'
                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
            title="点击立即触发双向云端同步"
          >
            <Cloud className={`w-3.5 h-3.5 ${cloudSyncStatus === 'syncing' ? 'animate-spin text-amber-600' : 'text-emerald-600'}`} />
            <span>
              {cloudSyncStatus === 'syncing' ? '云端同步中...' : cloudSyncStatus === 'error' ? '同步重试' : '实时多端云同步'}
            </span>
          </button>
        </div>

        {/* Global Fast Search Bar */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索编码、姓名、公司、电话、产品/服务规格..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-sky-500 focus:border-transparent focus:outline-none transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-[10px] text-slate-400 hover:text-slate-600 bg-slate-200 rounded-full w-4 h-4 flex items-center justify-center"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Action Button Group */}
        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          
          {/* Zhongtong Shipping Calculator Trigger */}
          <button
            onClick={onOpenShippingCalculator}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-400 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold shadow-xs transition-all"
            title="打开中通快运国内运费快捷计算器 (双币种核算)"
          >
            <Truck className="w-3.5 h-3.5 text-sky-600" />
            <span>中通运费 (双币种)</span>
          </button>

          {/* Quick Calculator Trigger */}
          <button
            onClick={onOpenCalculator}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-xs transition-all"
            title="打开外贸便捷计算器"
          >
            <Calculator className="w-3.5 h-3.5 text-slate-600" />
            <span>计算器</span>
          </button>

          {/* Live Exchange Rate Trigger */}
          <button
            onClick={onOpenExchangeRate}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold shadow-xs transition-all"
            title="打开实时汇率看板与换算器"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>实时汇率</span>
          </button>

          {/* Google Translate Trigger */}
          <button
            onClick={onOpenGoogleTranslate}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold shadow-xs transition-all"
            title="打开类似于 Google 翻译的多语言翻译器"
          >
            <Languages className="w-3.5 h-3.5 text-blue-600" />
            <span>翻译器</span>
          </button>

          {/* World Map & Google Maps Trigger */}
          <button
            onClick={onOpenWorldMap}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold shadow-xs transition-all"
            title="打开外贸世界地图与 Google Maps 定位检索"
          >
            <Map className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">世界地图</span>
          </button>

          {/* Cloud Sync Manual Trigger */}
          <button
            onClick={onOpenDataSync}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-sm transition-all"
            title="数据备份与跨端同步配置"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden lg:inline">数据备份与同步</span>
          </button>

          {/* Workbench Settings */}
          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-sm transition-all"
            title="工作台通用设置（名称/编码前缀/品类/署名）"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden lg:inline">工作台设置</span>
          </button>

          {/* Excel Import */}
          <button
            onClick={onOpenImportExcel}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-all"
            title="导入客户 Excel 表格"
          >
            <Upload className="w-3.5 h-3.5 text-sky-600" />
            <span>导入 Excel</span>
          </button>

          {/* Excel Export */}
          <button
            onClick={onExportExcel}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-all"
            title="导出当前客户完整台账为 Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">导出 Excel</span>
          </button>

          {/* New Task Button */}
          <button
            onClick={onOpenTaskModal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-sm transition-all"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>+ 待办</span>
          </button>

          {/* New Customer Button */}
          <button
            onClick={onOpenCustomerModal}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm shadow-sky-600/30 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ 客户</span>
          </button>

        </div>
      </div>

      {/* Main Tabs Navigation Bar */}
      <div className="px-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between overflow-x-auto">
        <nav className="flex space-x-1 py-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-white text-sky-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>工作台总览</span>
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'customers'
                ? 'bg-white text-sky-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>客户与商机池</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 relative ${
              activeTab === 'tasks'
                ? 'bg-white text-sky-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>今日待办日程</span>
            {todayTasksCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-bold ml-1">
                {todayTasksCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('dormant')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'dormant'
                ? 'bg-white text-rose-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
            <span>7日沉睡预警</span>
            {dormantCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-bold ml-1">
                {dormantCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'shipping'
                ? 'bg-white text-sky-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-sky-600" />
            <span>中通运费工作台</span>
          </button>

          <button
            onClick={() => setActiveTab('quotation')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'quotation'
                ? 'bg-white text-indigo-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Tag className="w-3.5 h-3.5 text-indigo-600" />
            <span>产品报价工作台</span>
          </button>

          <button
            onClick={() => setActiveTab('knowledge')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'knowledge'
                ? 'bg-white text-purple-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>产品卖点·售后·营销话术</span>
          </button>

          <button
            onClick={() => setActiveTab('toolkit')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'toolkit'
                ? 'bg-white text-indigo-700 font-bold shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 text-indigo-500" />
            <span>业务百宝箱 (话术/算价)</span>
          </button>
        </nav>

        <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400">
          <button
            onClick={onResetData}
            className="hover:text-slate-600 flex items-center gap-1 transition-colors"
            title="恢复为初始标准88位客户名单"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重置客户库</span>
          </button>
        </div>
      </div>
    </header>
  );
}
