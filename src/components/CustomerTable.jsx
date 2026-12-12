import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Filter, 
  Search, 
  ArrowUpDown, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  MoreVertical,
  Plus,
  FileSpreadsheet,
  Globe,
  Tag,
  DollarSign,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Edit2,
  Edit3,
  Trash2,
  Copy,
  Check,
  Upload,
  Users
} from 'lucide-react';
import { TIER_CONFIG, STAGE_CONFIG, CUSTOMER_TYPE_CONFIG, LIST_CATEGORIES, migrateCustomerType } from '../data/mockData';
import { parseCountryInfo } from '../data/worldCountries';

export default function CustomerTable({
  customers,
  allCustomers = [],
  onSelectCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onOpenNewCustomer,
  filterTier,
  setFilterTier,
  filterStage,
  setFilterStage,
  filterType = 'ALL',
  setFilterType,
  activeListCategory = 'ALL',
  setActiveListCategory,
  codePrefix = 'YXL',
  onOpenImportModal
}) {
  const [sortBy, setSortBy] = useState('nextFollowUp'); // nextFollowUp, lastFollowUp, amount, code
  const [copiedKey, setCopiedKey] = useState(null);

  // 客户端分页：优化大批量客户渲染性能，杜绝卡顿白屏
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(30); // 默认每页 30 条

  // 当筛选条件或数据发生变化时，重置回第一页
  useEffect(() => {
    setCurrentPage(1);
  }, [filterTier, filterStage, filterType, activeListCategory, sortBy, customers.length]);

  const handleCopy = (text, key) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 1500);
  };

  // Calculate dormant days
  const getDormantDays = (lastDateStr) => {
    if (!lastDateStr) return 99;
    const last = new Date(lastDateStr);
    const today = new Date();
    const diffTime = today - last;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Sort customers
  const sortedCustomers = useMemo(() => {
    return [...customers].sort((a, b) => {
      if (sortBy === 'code') {
        return (a.code || '').localeCompare(b.code || '');
      }
      if (sortBy === 'amount') {
        return (Number(b.estimatedAmount) || 0) - (Number(a.estimatedAmount) || 0);
      }
      if (sortBy === 'lastFollowUp') {
        return (b.lastFollowUp || '').localeCompare(a.lastFollowUp || '');
      }
      return (a.nextFollowUp || '').localeCompare(b.nextFollowUp || '');
    });
  }, [customers, sortBy]);

  // 分页数据截取
  const totalPages = Math.max(1, Math.ceil(sortedCustomers.length / (pageSize > 0 ? pageSize : 1)));
  const paginatedCustomers = useMemo(() => {
    if (pageSize === -1) return sortedCustomers;
    const start = (currentPage - 1) * pageSize;
    return sortedCustomers.slice(start, start + pageSize);
  }, [sortedCustomers, currentPage, pageSize]);

  // Calculate counts for each list category
  const counts = {
    ALL: allCustomers.length || customers.length,
    POTENTIAL: (allCustomers.length ? allCustomers : customers).filter(c => migrateCustomerType(c).category === 'POTENTIAL').length,
    BEN: (allCustomers.length ? allCustomers : customers).filter(c => migrateCustomerType(c).category === 'BEN').length,
    OTHER_OLD: (allCustomers.length ? allCustomers : customers).filter(c => migrateCustomerType(c).category === 'OTHER_OLD').length
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
      
      {/* Top 3 Lists Tabs & Excel Import Action Bar */}
      <div className="p-3 bg-slate-100/90 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Three Category Lists Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setActiveListCategory && setActiveListCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeListCategory === 'ALL'
                ? 'bg-white text-slate-800 shadow-xs border border-slate-300'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <span>全部客户</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              activeListCategory === 'ALL' ? 'bg-slate-200 text-slate-800' : 'bg-slate-200/60 text-slate-600'
            }`}>
              {counts.ALL}
            </span>
          </button>

          <button
            onClick={() => setActiveListCategory && setActiveListCategory('POTENTIAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeListCategory === 'POTENTIAL'
                ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-600/30'
                : 'bg-white/80 hover:bg-indigo-50 text-indigo-700 border border-indigo-200'
            }`}
            title="查看未成交的商机与意向客户，按 S/A/B/C 分级推进"
          >
            <span>🌱 潜力未成交客户</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              activeListCategory === 'POTENTIAL' ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-800'
            }`}>
              {counts.POTENTIAL}
            </span>
          </button>

          <button
            onClick={() => setActiveListCategory && setActiveListCategory('BEN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeListCategory === 'BEN'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-600/30'
                : 'bg-white/80 hover:bg-blue-50 text-blue-700 border border-blue-200'
            }`}
            title="查看 Ben 的成交客户档案"
          >
            <span>👤 Ben的客户</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              activeListCategory === 'BEN' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-800'
            }`}>
              {counts.BEN}
            </span>
          </button>

          <button
            onClick={() => setActiveListCategory && setActiveListCategory('OTHER_OLD')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeListCategory === 'OTHER_OLD'
                ? 'bg-emerald-600 text-white shadow-xs shadow-emerald-600/30'
                : 'bg-white/80 hover:bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
            title="查看其他业务的老客户档案"
          >
            <span>🏢 其他业务的老客户</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              activeListCategory === 'OTHER_OLD' ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {counts.OTHER_OLD}
            </span>
          </button>
        </div>

        {/* Quick Excel Import Button Right on the Table Header */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenImportModal && (
            <button
              onClick={onOpenImportModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs shadow-emerald-600/30 transition-all"
              title="点击导入客户 Excel 文档，系统自动智能识别邮箱、电话、姓名、公司及跟进情况等"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>导入客户 Excel 文档</span>
            </button>
          )}
        </div>
      </div>

      {/* Header & Filter Controls */}
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3 bg-white">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 rounded bg-blue-600"></div>
          <h2 className="font-bold text-slate-800 text-xs">
            {activeListCategory === 'POTENTIAL' ? '🌱 潜力未成交客户列表' :
             activeListCategory === 'BEN' ? '👤 Ben的客户列表' :
             activeListCategory === 'OTHER_OLD' ? '🏢 其他业务的老客户列表' : '全部客户与商机名录'}
          </h2>
          <span className="text-xs text-slate-500 font-normal">
            (当前视图: <strong className="text-blue-600">{sortedCustomers.length}</strong> 家企业/客户)
          </span>
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Type Filter */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 hidden sm:inline">类型:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType && setFilterType(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium"
            >
              <option value="ALL">全部类型 (成交+潜力)</option>
              <option value="POTENTIAL">🌱 潜力客户（未成交）</option>
              <option value="WON">🟢 成交客户（已下单）</option>
            </select>
          </div>

          {/* Tier Filter */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 hidden sm:inline">等级:</span>
            <select
              value={filterTier}
              onChange={(e) => setFilterTier(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium"
            >
              <option value="ALL">全部等级 (S/A/B/C/成交)</option>
              <option value="S">🟣 S级 · 战略大客</option>
              <option value="A">🔵 A级 · 重点签约</option>
              <option value="B">🟡 B级 · 积极推进</option>
              <option value="C">⚪ C级 · 潜在培育</option>
              <option value="WON">🟢 已成交老客</option>
            </select>
          </div>

          {/* Stage Filter */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 hidden sm:inline">阶段:</span>
            <select
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium"
            >
              <option value="ALL">全部跟进阶段</option>
              <option value="线索初触达">线索初触达</option>
              <option value="需求确认">需求确认</option>
              <option value="方案报价">方案报价</option>
              <option value="商务谈判">商务谈判</option>
              <option value="合同签署">合同签署</option>
              <option value="已成交">已成交</option>
              <option value="暂时搁置">暂时搁置</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 hidden sm:inline">排序:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700"
            >
              <option value="nextFollowUp">按下次计划跟进时间</option>
              <option value="code">按客户编号</option>
              <option value="amount">按金额 (从大到小)</option>
              <option value="lastFollowUp">按最近联系时间</option>
            </select>
          </div>

          <button
            onClick={onOpenNewCustomer}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新增客户</span>
          </button>
        </div>
      </div>

      {/* Customer Table */}
      {sortedCustomers.length === 0 ? (
        <div className="p-12 text-center text-slate-400">
          <Building2 className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-medium text-slate-600">没有匹配的客户数据</p>
          <p className="text-xs mt-1 text-slate-400">尝试调整筛选条件，或者点击右上角新建客户 / 导入 Excel</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-200 font-medium">
                <th className="py-3 px-3">客户编号</th>
                <th className="py-3 px-4">客户 / 企业名称</th>
                <th className="py-3 px-3">客户分级</th>
                <th className="py-3 px-3">采购/需求产品</th>
                <th className="py-3 px-3">金额</th>
                <th className="py-3 px-3">跟进阶段</th>
                <th className="py-3 px-3">联系方式 (支持一键复制)</th>
                <th className="py-3 px-3">下次提醒</th>
                <th className="py-3 px-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCustomers.map((c, index) => {
                const cc = migrateCustomerType(c);
                const dormantDays = getDormantDays(c.lastFollowUp);
                const isDormant = dormantDays >= 7 && c.stage !== '已成交';
                const tierInfo = TIER_CONFIG[c.tier] || { label: c.tier, badge: 'bg-slate-100 text-slate-700' };
                const stageBadge = STAGE_CONFIG[c.stage] || 'bg-slate-100 text-slate-700';
                const typeInfo = CUSTOMER_TYPE_CONFIG[cc.type] || CUSTOMER_TYPE_CONFIG.POTENTIAL;
                const globalIndex = pageSize === -1 ? index : (currentPage - 1) * pageSize + index;
                const displayCode = c.code || `${codePrefix}${String(globalIndex + 1).padStart(3, '0')}`;

                return (
                  <tr 
                    key={`${c.id || 'cust'}-${globalIndex}`} 
                    className="hover:bg-blue-50/40 transition-colors group cursor-pointer"
                    onClick={() => onSelectCustomer(c)}
                  >
                    {/* 客户编号 */}
                    <td className="py-3 px-3">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 group-hover:bg-blue-100 group-hover:text-blue-800 group-hover:border-blue-300 transition-colors">
                        {displayCode}
                      </span>
                    </td>

                    {/* 客户姓名与公司 */}
                    <td className="py-3 px-4">
                      <div className="flex items-start gap-2">
                        <div>
                          <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 flex-wrap">
                            <span>{c.name}</span>
                            {/* 列表分类徽章 */}
                            {cc.category && (
                              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                                cc.category === 'POTENTIAL'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : cc.category === 'BEN'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}>
                                {cc.category === 'POTENTIAL' ? '🌱 潜力' : (cc.category === 'BEN' ? '👤 Ben' : '🏢 其他老客')}
                              </span>
                            )}
                            <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${typeInfo.badge}`}>
                              {typeInfo.label}
                            </span>
                            {c.country && (() => {
                              const cInfo = parseCountryInfo(c.country);
                              return (
                                <span className="text-[10px] text-slate-700 bg-slate-100 hover:bg-slate-200 px-1.5 py-0.2 rounded border border-slate-200 flex items-center gap-1 font-medium transition-colors">
                                  {cInfo?.flag ? (
                                    <span className="text-xs leading-none">{cInfo.flag}</span>
                                  ) : (
                                    <Globe className="w-2.5 h-2.5 text-slate-400" />
                                  )}
                                  <span>{c.country}</span>
                                  {cInfo?.continent && (
                                    <span className="text-[9px] text-slate-400 font-normal">
                                      ({cInfo.continent})
                                    </span>
                                  )}
                                </span>
                              );
                            })()}
                            {isDormant && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 border border-rose-200" title={`已 ${dormantDays} 天未跟进！`}>
                                ⚠️ 沉睡 {dormantDays}天
                              </span>
                            )}
                          </div>
                          <div className="text-slate-500 text-[11px] font-medium flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[200px]">{c.company}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 客户分级 */}
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${tierInfo.badge}`}>
                        {tierInfo.label}
                      </span>
                    </td>

                    {/* 需求/采购产品 */}
                    <td className="py-3 px-3 max-w-[220px]">
                      <div className="truncate font-medium text-slate-800" title={c.productNeeds}>
                        {c.productNeeds}
                      </div>
                      {c.logs && c.logs.length > 0 && (
                        <div className="text-[11px] text-slate-400 truncate mt-0.5" title={c.logs[0].content}>
                          纪要: {c.logs[0].content}
                        </div>
                      )}
                    </td>

                    {/* 商机预估金额 */}
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {c.estimatedAmount ? (typeof c.estimatedAmount === 'number' ? `¥${c.estimatedAmount.toLocaleString('zh-CN')}` : c.estimatedAmount) : '面议'}
                    </td>

                    {/* 跟进阶段 */}
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${stageBadge}`}>
                        {c.stage}
                      </span>
                    </td>

                    {/* 联系方式 (带一键复制小按钮) */}
                    <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-1">
                        {c.phone && (
                          <div className="flex items-center gap-1 group/item">
                            <a 
                              href={`tel:${c.phone}`} 
                              className="flex items-center gap-1 text-slate-700 hover:text-blue-600 transition-colors truncate max-w-[130px]"
                              title={c.phone}
                            >
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{c.phone}</span>
                            </a>
                            <button
                              onClick={() => handleCopy(c.phone, `phone-${c.id}`)}
                              className={`p-0.5 rounded hover:bg-slate-200 transition-colors ${
                                copiedKey === `phone-${c.id}` ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 hover:text-slate-600'
                              }`}
                              title="一键复制电话"
                            >
                              {copiedKey === `phone-${c.id}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        )}
                        {c.email && (
                          <div className="flex items-center gap-1 group/item">
                            <a 
                              href={`mailto:${c.email}`} 
                              className="flex items-center gap-1 text-slate-400 hover:text-blue-600 text-[11px] transition-colors truncate max-w-[130px]"
                              title={c.email}
                            >
                              <Mail className="w-3 h-3 text-slate-300 shrink-0" />
                              <span>{c.email}</span>
                            </a>
                            <button
                              onClick={() => handleCopy(c.email, `email-${c.id}`)}
                              className={`p-0.5 rounded hover:bg-slate-200 transition-colors ${
                                copiedKey === `email-${c.id}` ? 'text-emerald-600 bg-emerald-50' : 'text-slate-300 hover:text-slate-600'
                              }`}
                              title="一键复制邮箱"
                            >
                              {copiedKey === `email-${c.id}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        )}
                        {!c.phone && !c.email && (
                          <span className="text-slate-300 text-[11px]">暂无联系方式</span>
                        )}
                      </div>
                    </td>

                    {/* 下次提醒 */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 text-slate-600 font-medium">
                        <Calendar className="w-3 h-3 text-blue-500 shrink-0" />
                        <span>{c.nextFollowUp || '未设置'}</span>
                      </div>
                    </td>

                    {/* 操作按钮 */}
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onSelectCustomer(c)}
                          className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-[11px] transition-colors"
                          title="查看详情与跟进记录"
                        >
                          跟进记录
                        </button>
                        <button
                          onClick={() => onEditCustomer(c)}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          title="编辑资料"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteCustomer(c.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="删除客户"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 分页控制栏：大幅提升700+客户数据浏览性能 */}
      {sortedCustomers.length > 0 && (
        <div className="px-4 py-3 bg-slate-50/90 border-t border-slate-200 flex items-center justify-between flex-wrap gap-3 text-xs text-slate-600 rounded-b-2xl">
          <div className="flex items-center gap-2">
            <span>
              显示 {pageSize === -1 ? 1 : (currentPage - 1) * pageSize + 1} - {pageSize === -1 ? sortedCustomers.length : Math.min(currentPage * pageSize, sortedCustomers.length)} 条，
              共 <strong className="text-slate-900 font-bold">{sortedCustomers.length}</strong> 位客户
            </span>
            <div className="flex items-center gap-1 ml-2">
              <span className="text-slate-400">每页:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs text-slate-700 font-medium focus:outline-none"
              >
                <option value={20}>20条</option>
                <option value={30}>30条</option>
                <option value={50}>50条</option>
                <option value={100}>100条</option>
                <option value={-1}>全部</option>
              </select>
            </div>
          </div>

          {pageSize !== -1 && totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                title="第一页"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                title="上一页"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>上一页</span>
              </button>

              <span className="px-2 font-semibold text-slate-700">
                第 {currentPage} / {totalPages} 页
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                title="下一页"
              >
                <span>下一页</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="p-1 rounded bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                title="最后一页"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
