import React from 'react';
import { 
  Users, 
  Flame, 
  DollarSign, 
  CalendarClock, 
  AlertOctagon, 
  CheckCircle2, 
  TrendingUp
} from 'lucide-react';

export default function StatsOverview({
  customers,
  tasks,
  dormantCustomers,
  onFilterByTier,
  onNavigateTab
}) {
  const totalCustomers = customers.length;
  const sAndACount = customers.filter(c => c.tier === 'S' || c.tier === 'A').length;
  const wonCount = customers.filter(c => c.type === 'WON' || c.stage === '已成交' || c.tier === 'WON').length;
  const potentialCount = totalCustomers - wonCount;
  
  // 仅精确核算用户实际录入了有效金额的客户，避免未导入金额时产生虚假预估
  const validAmountCustomers = customers.filter(c => c.stage !== '暂时搁置' && Number(c.estimatedAmount) > 0);
  const withAmountCount = validAmountCustomers.length;
  const totalPipelineAmount = validAmountCustomers.reduce((sum, c) => sum + (Number(c.estimatedAmount) || 0), 0);

  const pendingTasks = tasks.filter(t => !t.completed);
  const urgentTasks = pendingTasks.filter(t => t.priority === 'urgent');

  return (
    <div className="space-y-4">
      {/* 核心指标卡片矩阵 */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* 卡片 1: 客户总数 & 重点大客 */}
        <div 
          onClick={() => onNavigateTab('customers')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">客户与商机总数</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalCustomers}</span>
            <span className="text-xs text-slate-500">家企业</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50/70 px-2 py-0.5 rounded-md w-fit">
            <Flame className="w-3 h-3 text-blue-600" />
            <span>成交 <strong>{wonCount}</strong> · 潜力 <strong>{potentialCount}</strong> · S/A级 <strong>{sAndACount}</strong></span>
          </div>
        </div>

        {/* 卡片 2: 商机金额池 (只统计已导入实际金额的客户) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">已核算商机/成交额</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-emerald-600 font-semibold">¥</span>
            <span className="text-2xl font-bold text-slate-900">
              {totalPipelineAmount >= 10000 
                ? (totalPipelineAmount / 10000).toFixed(1)
                : totalPipelineAmount.toLocaleString('zh-CN')}
            </span>
            <span className="text-xs text-slate-500">
              {totalPipelineAmount >= 10000 ? '万元' : '元'}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50/70 px-2 py-0.5 rounded-md w-fit">
            <TrendingUp className="w-3 h-3" />
            <span>
              {withAmountCount > 0 
                ? `${withAmountCount} 家已核算金额 · 其余为面议/待填`
                : '暂无已录入金额（面议）'}
            </span>
          </div>
        </div>

        {/* 卡片 3: 今日待办任务 */}
        <div 
          onClick={() => onNavigateTab('tasks')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">待办推进事项</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{pendingTasks.length}</span>
            <span className="text-xs text-slate-500">项待跟进</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50/80 px-2 py-0.5 rounded-md w-fit">
            <span>🔴 紧急促单: <strong>{urgentTasks.length}</strong> 项</span>
          </div>
        </div>

        {/* 卡片 4: 7日沉睡未跟进预警 */}
        <div 
          onClick={() => onNavigateTab('dormant')}
          className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-rose-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">7日未跟进沉睡预警</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${dormantCustomers.length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {dormantCustomers.length}
            </span>
            <span className="text-xs text-slate-500">家需唤醒</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-rose-700 bg-rose-50/80 px-2 py-0.5 rounded-md w-fit">
            <span>{dormantCustomers.length > 0 ? '⚠️ 点击立即查看唤醒清单' : '✨ 全部客户跟进良好'}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
