import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Globe, 
  Clock, 
  Info, 
  Sparkles, 
  Check, 
  Copy, 
  Send,
  Building2,
  AlertTriangle
} from 'lucide-react';

export default function HolidayModal({
  holiday,
  isOpen,
  onClose,
  signName = 'Ben'
}) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !holiday) return null;

  // Generate customized professional sales greeting template based on holiday
  const greetingTemplate = `Dear ${holiday.nameEn ? holiday.nameEn.split(' ')[0] : 'Partner'},

Warmest greetings from our team! 

Wishing you and your colleagues a wonderful and joyful ${holiday.nameEn || holiday.name}! Hope you have a restful holiday with family and friends.

We look forward to our continuous successful cooperation.

Best regards,
${signName} / Sales Team`;

  const handleCopyGreeting = () => {
    navigator.clipboard.writeText(greetingTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in">
      <div 
        className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden transform transition-all duration-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Festive Background */}
        <div className="bg-gradient-to-r from-sky-600 to-indigo-700 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <span className="text-3xl p-2 bg-white/10 rounded-xl backdrop-blur-sm">
              {holiday.flag || '🌍'}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 font-medium">
                  {holiday.dateNote || (holiday.dateStr ? `每年 ${holiday.dateStr}` : `${holiday.month}月`)}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-bold">
                  🏖️ 放假：{holiday.holidayDays}
                </span>
              </div>
              <h2 className="text-lg font-bold mt-1 text-white leading-snug">
                {holiday.name}
              </h2>
              <p className="text-xs text-sky-100 font-normal">
                {holiday.nameEn}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Affected Countries */}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
              📍 适用与庆祝国家 / 地区
            </label>
            <div className="flex flex-wrap gap-1.5">
              {holiday.countries && holiday.countries.map((c, idx) => (
                <span 
                  key={idx}
                  className="inline-flex items-center text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium border border-slate-200"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Holiday Meaning & Background */}
          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
              <Info className="w-4 h-4 text-sky-600" />
              <span>节日背景与具体干啥（文化起源）</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {holiday.description}
            </p>
          </div>

          {/* Vacation Days and Local Life */}
          <div className="p-3.5 bg-amber-50/70 rounded-lg border border-amber-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 mb-1">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>当地放假天数与商业停工情况（经验参考）</span>
            </div>
            <p className="text-xs text-amber-950 leading-relaxed font-medium">
              {holiday.holidayDetails}
            </p>
            <p className="text-[11px] text-amber-800/80 leading-relaxed mt-1.5 flex items-start gap-1">
              <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
              <span>放假天数因年份、地区和政策调整而异，以上为常见情况估算。关键订单请以目标国家官方假日公告或当年日历为准。</span>
            </p>
          </div>

          {/* Sales Representative Follow-up Strategy */}
          <div className="p-3.5 bg-indigo-50/70 rounded-lg border border-indigo-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-950 mb-1">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>💡 B2B 外贸业务员跟进与避坑建议</span>
            </div>
            <p className="text-xs text-indigo-900 leading-relaxed">
              {holiday.salesAdvice}
            </p>
          </div>

          {/* Quick Greeting Template */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-600">
                ✉️ 一键复制专属节日问候邮件（英文模板）
              </span>
              <button
                onClick={handleCopyGreeting}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded font-medium transition-all ${
                  copied 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    已复制问候语
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    一键复制
                  </>
                )}
              </button>
            </div>
            <div className="bg-slate-900 text-slate-200 font-mono text-[11px] p-2.5 rounded-lg leading-relaxed whitespace-pre-wrap select-all max-h-28 overflow-y-auto">
              {greetingTemplate}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium rounded-lg transition-colors"
          >
            知道了 / 关闭
          </button>
        </div>

      </div>
    </div>
  );
}
