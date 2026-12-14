import React from 'react';
import { 
  AlertTriangle, 
  Clock, 
  Building2, 
  Phone, 
  Mail, 
  MessageSquare, 
  ArrowRight,
  Flame,
  Sparkles,
  Plus
} from 'lucide-react';
import { TIER_CONFIG } from '../data/mockData';

export default function DormantAlerts({
  dormantCustomers,
  onSelectCustomer,
  onQuickAddTask
}) {
  const getDormantDays = (lastDateStr) => {
    if (!lastDateStr) return 99;
    const last = new Date(lastDateStr);
    const today = new Date();
    const diffTime = today - last;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-4">
      
      {/* Alert Header Banner */}
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-rose-900 text-sm">7日未跟进 · 沉睡客户防流失雷达</h3>
            <span className="px-2 py-0.2 rounded-full text-xs font-bold bg-rose-600 text-white">
              {dormantCustomers.length} 家预警
            </span>
          </div>
          <p className="text-xs text-rose-700 mt-1 leading-relaxed">
            在 B2B 业务中，超过 7 天未触达的在跟进客户，商机流失概率会提升 <strong>40% 以上</strong>。请优先安排电话或微信回访，保持商业热度！
          </p>
        </div>
      </div>

      {/* Dormant List Cards */}
      {dormantCustomers.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
          <Sparkles className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">太棒了！当前没有任何沉睡客户</p>
          <p className="text-xs text-slate-400 mt-1">您近期对所有在跟客户的触达都非常及时，继续保持！</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dormantCustomers.map((c) => {
            const days = getDormantDays(c.lastFollowUp);
            const tierInfo = TIER_CONFIG[c.tier] || { label: c.tier, badge: 'bg-slate-100 text-slate-700' };

            return (
              <div 
                key={c.id}
                className="bg-white rounded-xl border border-rose-200 shadow-xs p-4 flex flex-col justify-between hover:border-rose-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 text-sm">{c.name}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${tierInfo.badge}`}>
                          {tierInfo.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{c.company}</span>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                      已沉睡 {days} 天
                    </span>
                  </div>

                  {/* Product & last log */}
                  <div className="bg-slate-50 rounded-lg p-2.5 text-xs text-slate-700 space-y-1 mb-3">
                    <div>
                      <span className="text-slate-400">需求产品:</span>{' '}
                      <span className="font-medium text-slate-800">{c.productNeeds}</span>
                    </div>
                    {c.logs && c.logs.length > 0 && (
                      <div className="text-slate-500 text-[11px] truncate">
                        <span className="text-slate-400">上次联系 ({c.logs[0].date}):</span>{' '}
                        {c.logs[0].content}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <a href={`tel:${c.phone}`} className="text-slate-600 hover:text-blue-600 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{c.phone}</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onQuickAddTask(
                        `唤醒沉睡客户【${c.name || c.company || '客户'}】：推进再次询价与样机复购`,
                        c.id,
                        c.name || c.company
                      )}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-medium text-[11px] flex items-center gap-1 transition-colors"
                      title="快速加入今日待办"
                    >
                      <Plus className="w-3 h-3" />
                      <span>生成唤醒待办</span>
                    </button>

                    <button
                      onClick={() => onSelectCustomer(c)}
                      className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] flex items-center gap-1 shadow-xs transition-colors"
                    >
                      <span>立即跟进</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
