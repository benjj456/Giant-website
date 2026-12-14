import React, { useState, useEffect } from 'react';
import { 
  X, 
  Building2, 
  User, 
  Phone, 
  Mail, 
  Package, 
  DollarSign, 
  Calendar, 
  Send, 
  Plus, 
  Clock, 
  Edit3, 
  MessageSquare,
  Sparkles,
  CheckCircle,
  FileSpreadsheet,
  Globe,
  Hash,
  Copy,
  Check
} from 'lucide-react';
import { TIER_CONFIG, STAGE_CONFIG, CUSTOMER_TYPE_CONFIG, migrateCustomerType } from '../data/mockData';
import { todayKey } from '../utils/workbenchTools';

export default function CustomerDrawer({
  customer,
  isOpen,
  onClose,
  onAddLog,
  onEditCustomer,
  onQuickAddTask
}) {
  const [newLogContent, setNewLogContent] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState(customer?.nextFollowUp || todayKey());
  const [copiedField, setCopiedField] = useState(null);

  // 切换客户时同步其下次跟进日期
  useEffect(() => {
    setNextFollowUpDate(customer?.nextFollowUp || todayKey());
    setNewLogContent('');
  }, [customer?.id]);

  if (!isOpen || !customer) return null;

  const customerType = migrateCustomerType(customer).type;
  const typeInfo = CUSTOMER_TYPE_CONFIG[customerType] || CUSTOMER_TYPE_CONFIG.POTENTIAL;
  const tierInfo = TIER_CONFIG[customer.tier] || { label: customer.tier, badge: 'bg-slate-100 text-slate-700' };
  const stageBadge = STAGE_CONFIG[customer.stage] || 'bg-slate-100 text-slate-700';

  const handleCopy = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const handleAddLogSubmit = (e) => {
    e.preventDefault();
    if (!newLogContent.trim()) {
      alert('请填写本次跟进纪要！');
      return;
    }
    onAddLog(customer.id, newLogContent.trim(), nextFollowUpDate);
    setNewLogContent('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 border-l border-slate-200">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {customer.code && (
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800 border border-slate-300">
                  {customer.code}
                </span>
              )}
              {customer.category && (
                <span className={`px-2 py-0.5 rounded text-xs font-bold border ${
                  customer.category === 'POTENTIAL'
                    ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                    : customer.category === 'BEN'
                    ? 'bg-blue-100 text-blue-800 border-blue-200'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                }`}>
                  {customer.category === 'POTENTIAL' ? '🌱 潜力未成交' : (customer.category === 'BEN' ? '👤 Ben的客户' : '🏢 其他老业务')}
                </span>
              )}
              <span className={`px-2 py-0.5 rounded text-xs font-bold border ${typeInfo.badge}`}>
                {typeInfo.label}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold border ${tierInfo.badge}`}>
                {tierInfo.label}
              </span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${stageBadge}`}>
                {customer.stage}
              </span>
              {customer.country && (
                <span className="text-xs text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-slate-400" />
                  {customer.country}
                </span>
              )}
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-2 flex items-center gap-2">
              <span>{customer.name}</span>
              <span className="text-xs font-normal text-slate-500">（{customer.company}）</span>
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditCustomer(customer)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors"
              title="编辑客户"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Key Info Card with 1-Click Copy Buttons */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3 text-xs">
            
            {/* Contact Row with Prominent Copy Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-200/80">
              
              {/* Phone / WhatsApp Box */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-0.5">
                    <Phone className="w-3 h-3 text-blue-500" />
                    <span>电话/WhatsApp:</span>
                  </div>
                  <div className="font-bold text-slate-900 text-xs truncate" title={customer.phone}>
                    {customer.phone || '未录入'}
                  </div>
                </div>

                {customer.phone && (
                  <button
                    onClick={() => handleCopy(customer.phone, 'phone')}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all shrink-0 ${
                      copiedField === 'phone'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200'
                    }`}
                    title="一键复制电话/WhatsApp"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Email Box */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2 shadow-2xs">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 mb-0.5">
                    <Mail className="w-3 h-3 text-blue-500" />
                    <span>电子邮箱:</span>
                  </div>
                  <div className="font-medium text-slate-900 text-xs truncate" title={customer.email}>
                    {customer.email || '未录入'}
                  </div>
                </div>

                {customer.email && (
                  <button
                    onClick={() => handleCopy(customer.email, 'email')}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all shrink-0 ${
                      copiedField === 'email'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200'
                    }`}
                    title="一键复制邮箱地址"
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                )}
              </div>

            </div>

            {/* Amount & Reminder */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400">金额/预算:</span>
                <span className="ml-1 font-bold text-slate-900">
                  {customer.estimatedAmount ? (typeof customer.estimatedAmount === 'number' ? `¥${customer.estimatedAmount.toLocaleString('zh-CN')} 元` : customer.estimatedAmount) : '面议'}
                </span>
              </div>
              <div>
                <span className="text-slate-400">下次提醒:</span>
                <span className="ml-1 font-medium text-amber-700">
                  {customer.nextFollowUp || '未设定'}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/60">
              <div className="text-slate-400 mb-0.5">采购/需求产品及规格:</div>
              <div className="font-medium text-slate-800 bg-white p-2 rounded-lg border border-slate-200/80">
                {customer.productNeeds}
              </div>
            </div>

            {customer.notes && (
              <div className="pt-2 border-t border-slate-200/60">
                <div className="text-slate-400 mb-0.5">业务核心要点 / 成交原因 / 备忘:</div>
                <div className="text-slate-700 bg-amber-50/60 p-2.5 rounded-lg border border-amber-100 whitespace-pre-line leading-relaxed">
                  {customer.notes}
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => onQuickAddTask(
                `跟进客户【${customer.name || customer.company || '重点客户'}】：推进商机与采购需求`,
                customer.id,
                customer.name || customer.company
              )}
              className="flex-1 py-2 px-3 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>为该客户创建待办任务</span>
            </button>
          </div>

          {/* Add Follow-Up Log Form */}
          <div className="bg-white rounded-xl p-4 border border-blue-100 bg-blue-50/20 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span>新增沟通跟进记录 (推进纪要)</span>
            </div>

            <form onSubmit={handleAddLogSubmit} className="space-y-3">
              <textarea
                rows={3}
                required
                placeholder="记录本次电话/面谈核心结论、客户反馈、报价确认或异议..."
                value={newLogContent}
                onChange={(e) => setNewLogContent(e.target.value)}
                className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span>下次跟进提醒:</span>
                  <input
                    type="date"
                    value={nextFollowUpDate}
                    onChange={(e) => setNextFollowUpDate(e.target.value)}
                    className="p-1 border border-slate-300 rounded text-xs bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm flex items-center gap-1 transition-all"
                >
                  <Send className="w-3 h-3" />
                  <span>保存跟进记录</span>
                </button>
              </div>
            </form>
          </div>

          {/* Follow-Up Timeline */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>历史跟进时间轴 ({customer.logs?.length || 0})</span>
              </div>
            </div>

            {(!customer.logs || customer.logs.length === 0) ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                暂无历史跟进记录，请在上方填写首次沟通纪要。
              </div>
            ) : (
              <div className="relative pl-4 space-y-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {customer.logs.map((log, idx) => (
                  <div key={log.id || idx} className="relative pl-4 group">
                    {/* Dot */}
                    <div className="absolute -left-[18px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-white shadow-xs"></div>
                    
                    <div className="bg-slate-50 group-hover:bg-slate-100 p-3 rounded-xl border border-slate-200/80 transition-colors text-xs">
                      <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
                        <span className="font-medium text-blue-700">{log.date}</span>
                        <span>记录 #{customer.logs.length - idx}</span>
                      </div>
                      <p className="text-slate-800 leading-relaxed font-normal whitespace-pre-line">
                        {log.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
