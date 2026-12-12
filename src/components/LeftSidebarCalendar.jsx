import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Globe, 
  Clock, 
  Sparkles, 
  Calculator, 
  TrendingUp, 
  Info,
  ChevronDown,
  ArrowRight,
  LocateFixed,
  Truck,
  Tag,
  Languages,
  Map
} from 'lucide-react';
import { getHolidaysForYear, MONTH_NAMES } from '../data/holidayData';

function fmtKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function LeftSidebarCalendar({
  onSelectHoliday,
  onOpenCalculator,
  onOpenExchangeRate,
  onOpenShippingCalculator,
  onOpenGoogleTranslate,
  onOpenWorldMap,
  activeTab,
  onNavigateTab
}) {
  const [today, setToday] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [followToday, setFollowToday] = useState(true);

  // 切换到今天所在月份
  const syncToToday = useCallback(() => {
    const now = new Date();
    setToday(now);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth() + 1);
    setSelectedDay(now.getDate());
    setFollowToday(true);
  }, []);

  // 每 30 秒检查一次日期是否跨天；页面从后台切回前台时立即校准（含跨天/跨月/跨年）
  const todayRef = useRef(today);
  const followRef = useRef(followToday);
  followRef.current = followToday;
  const checkDateChange = useCallback(() => {
    const now = new Date();
    if (fmtKey(todayRef.current) !== fmtKey(now)) {
      todayRef.current = now;
      setToday(now);
      // 日期发生了变化：跟随模式下自动跳回今天
      if (followRef.current) {
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth() + 1);
        setSelectedDay(now.getDate());
      }
    }
  }, []);
  useEffect(() => {
    const timer = setInterval(checkDateChange, 30000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkDateChange();
    };
    window.addEventListener('focus', checkDateChange);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', checkDateChange);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [checkDateChange]);

  // 当前展示年份的动态节日（按年解析浮动日期）
  const holidaysForYear = useMemo(() => getHolidaysForYear(viewYear), [viewYear]);
  const monthHolidays = useMemo(
    () => holidaysForYear.filter(h => h.month === viewMonth),
    [holidaysForYear, viewMonth]
  );
  const dayHolidayMap = useMemo(() => {
    const map = {};
    for (const h of monthHolidays) {
      if (!map[h.day]) map[h.day] = [];
      map[h.day].push(h);
    }
    return map;
  }, [monthHolidays]);

  // 下一个即将到来的节日倒计时（始终以真实今天为基准，跨年连续计算）
  const nextHoliday = useMemo(() => {
    const startOfYear = today.getFullYear();
    const lists = [startOfYear, startOfYear + 1].map(y => getHolidaysForYear(y));
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const all = lists.flat().filter(h => {
      const d = new Date(h.year, h.month - 1, h.day);
      return d >= todayStart;
    });
    return all.length > 0 ? all[0] : null;
  }, [today]);

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0 is Sunday

  const isViewingToday = followToday;

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(v => v - 1);
    } else {
      setViewMonth(v => v - 1);
    }
    setSelectedDay(null);
    setFollowToday(false);
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(v => v + 1);
    } else {
      setViewMonth(v => v + 1);
    }
    setSelectedDay(null);
    setFollowToday(false);
  };

  const getHolidaysForDay = (day) => dayHolidayMap[day] || [];

  const todayKeyStr = fmtKey(today);

  return (
    <aside className="w-full lg:w-80 flex-shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:min-h-[calc(100vh-100px)] select-none shadow-sm">
      
      {/* Top Dedicated Workbench Switchers (User Requested Direct Sidebar Entries) */}
      <div className="p-3 bg-slate-100/90 border-b border-slate-200 space-y-2">
        <button
          onClick={() => onNavigateTab && onNavigateTab('shipping')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
            activeTab === 'shipping'
              ? 'bg-sky-600 text-white shadow-sky-600/30'
              : 'bg-white hover:bg-sky-50 text-slate-800 border border-slate-200 hover:border-sky-300'
          }`}
          title="切换至中通国内运费工作台"
        >
          <div className="flex items-center gap-2">
            <Truck className={`w-4 h-4 ${activeTab === 'shipping' ? 'text-white' : 'text-sky-600'}`} />
            <span>中通运费工作台</span>
          </div>
          <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${
            activeTab === 'shipping' ? 'bg-sky-500 text-white' : 'bg-sky-100 text-sky-800'
          }`}>双币种</span>
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('quotation')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
            activeTab === 'quotation'
              ? 'bg-indigo-600 text-white shadow-indigo-600/30'
              : 'bg-white hover:bg-indigo-50 text-slate-800 border border-slate-200 hover:border-indigo-300'
          }`}
          title="切换至产品报价与梯度价格工作台"
        >
          <div className="flex items-center gap-2">
            <Tag className={`w-4 h-4 ${activeTab === 'quotation' ? 'text-white' : 'text-indigo-600'}`} />
            <span>产品的报价工作台</span>
          </div>
          <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${
            activeTab === 'quotation' ? 'bg-indigo-500 text-white' : 'bg-indigo-100 text-indigo-800'
          }`}>梯度阶梯</span>
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('knowledge')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
            activeTab === 'knowledge'
              ? 'bg-purple-600 text-white shadow-purple-600/30'
              : 'bg-white hover:bg-purple-50 text-slate-800 border border-slate-200 hover:border-purple-300'
          }`}
          title="切换至产品卖点、售后排障与营销话术工作台（支持传照片/文件）"
        >
          <div className="flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${activeTab === 'knowledge' ? 'text-white' : 'text-purple-600'}`} />
            <span>产品卖点与售后话术</span>
          </div>
          <span className={`text-[10px] px-1.5 py-0.2 rounded font-normal ${
            activeTab === 'knowledge' ? 'bg-purple-500 text-white' : 'bg-purple-100 text-purple-800'
          }`}>图文手册</span>
        </button>

        {/* User Requested: Google 多语言翻译器 & 世界地图外接 Google Map */}
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/80">
          <button
            onClick={onOpenGoogleTranslate}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
            title="打开类似于 Google 翻译的多语言翻译器（支持多语种互译）"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>外贸翻译器</span>
          </button>

          <button
            onClick={onOpenWorldMap}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs"
            title="打开世界地图检索国家并外接 Google Maps"
          >
            <Map className="w-3.5 h-3.5" />
            <span>世界地图检索</span>
          </button>
        </div>
      </div>

      {/* Sidebar Header */}
      <div className="p-3.5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-500/20 text-sky-400 rounded-lg border border-sky-400/20">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold leading-none text-white flex items-center gap-1.5">
              <span>全球外贸节日日历</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded font-normal">
                避峰跟进
              </span>
            </h2>
              <p className="text-[10px] text-slate-300 mt-0.5">各国常见节假日 · 放假天数供参考</p>
          </div>
        </div>
      </div>

      {/* Month Navigator */}
      <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors"
          title="上个月"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-800 font-mono">
            {viewYear}年 {MONTH_NAMES[viewMonth - 1]}
          </span>
          {!isViewingToday && (
            <button
              onClick={syncToToday}
              className="flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-md bg-sky-100 text-sky-700 hover:bg-sky-200 border border-sky-300 transition-colors"
              title="回到今天"
            >
              <LocateFixed className="w-2.5 h-2.5" />
              回到今天
            </button>
          )}
        </div>

        <button
          onClick={nextMonth}
          className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors"
          title="下个月"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Next Holiday Countdown */}
      {nextHoliday && (
        <div className="px-3 py-2 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 flex items-center gap-2">
          <span className="text-base leading-none">{nextHoliday.flag}</span>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-amber-900 truncate">
              {nextHoliday.name}
            </p>
            <p className="text-[10px] text-amber-700">
              {nextHoliday.year}年{nextHoliday.month}月{nextHoliday.day}日 ·{' '}
              {Math.round((new Date(nextHoliday.year, nextHoliday.month - 1, nextHoliday.day) - new Date(todayKeyStr)) / 86400000) === 0
                ? '就是今天！'
                : `还有 ${Math.round((new Date(nextHoliday.year, nextHoliday.month - 1, nextHoliday.day) - new Date(todayKeyStr)) / 86400000)} 天`}
            </p>
          </div>
        </div>
      )}

      {/* Calendar Mini-Grid */}
      <div className="p-3 border-b border-slate-200 bg-white">
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['日', '一', '二', '三', '四', '五', '六'].map((d, i) => (
            <span key={i} className={`text-[10px] font-bold ${i === 0 || i === 6 ? 'text-amber-600' : 'text-slate-400'}`}>
              {d}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {/* Empty prefix cells */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-7" />
          ))}

          {/* Days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const holidays = getHolidaysForDay(dayNum);
            const hasHoliday = holidays.length > 0;
            const isToday = todayKeyStr === `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isSelected = selectedDay === dayNum;

            return (
              <button
                key={`day-${dayNum}`}
                onClick={() => {
                  setSelectedDay(dayNum);
                  if (hasHoliday) {
                    onSelectHoliday(holidays[0]);
                  }
                }}
                className={`h-7 rounded-lg text-xs font-medium relative flex flex-col items-center justify-center transition-all ${
                  isToday 
                    ? 'bg-sky-600 text-white font-bold shadow-sm ring-2 ring-sky-300' 
                    : isSelected
                    ? 'bg-sky-100 text-sky-900 font-bold border border-sky-300'
                    : hasHoliday
                    ? 'bg-amber-50 text-amber-900 font-bold hover:bg-amber-100 border border-amber-300/80'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title={hasHoliday ? `${holidays[0].name} (${holidays[0].holidayDays}) - 点击查看详情` : `${dayNum}号`}
              >
                <span>{dayNum}</span>
                {hasHoliday && (
                  <span className="absolute bottom-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Today locator hint */}
        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
          <span>今天：{today.getFullYear()}年{today.getMonth() + 1}月{today.getDate()}日</span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
            节日标记（按当年自动计算）
          </span>
        </div>
      </div>

      {/* Holiday List for Selected Month */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[380px] lg:max-h-none">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
            <span>🎉 本月重点国家节日 ({monthHolidays.length})</span>
          </span>
          <span className="text-[10px] text-sky-600 font-medium">点击卡片看放假与话术</span>
        </div>

        {monthHolidays.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-lg">
            本月无重大国际贸易长假
          </div>
        ) : (
          monthHolidays.map((holiday) => (
            <div
              key={holiday.id}
              onClick={() => onSelectHoliday(holiday)}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-sky-50/70 hover:border-sky-300 transition-all cursor-pointer group shadow-sm hover:shadow"
            >
              <div className="flex items-start justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-base p-1 bg-white rounded-lg shadow-2xs border border-slate-100">
                    {holiday.flag}
                  </span>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 group-hover:text-sky-700 transition-colors leading-tight">
                      {holiday.name}
                    </h3>
                    <span className="text-[10px] text-slate-400 block">
                      {holiday.month}月{holiday.day}日
                      {holiday.floating && (
                        <span className="ml-1 px-1 py-px bg-indigo-50 text-indigo-600 rounded border border-indigo-100">
                          浮动·{holiday.year}年
                        </span>
                      )}
                      {' · '}{holiday.countries.slice(0, 2).join('、')}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold flex-shrink-0 border border-amber-200">
                  {holiday.holidayDays.split(' ')[0]}
                </span>
              </div>

              <div className="mt-1.5 text-[11px] text-slate-500 line-clamp-1 flex items-center justify-between">
                <span className="truncate">{holiday.description}</span>
                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-sky-600 flex-shrink-0 ml-1" />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Fast Action Widgets (Calculator & Live FX Exchange & Shipping) */}
      <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 mt-auto">
        {/* Zhongtong Shipping Calculator Trigger */}
        <button
          onClick={onOpenShippingCalculator}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
          title="打开中通快运国内运费快捷计算器 (双币种核算)"
        >
          <Truck className="w-3.5 h-3.5" />
          <span>中通运费快捷计算 (双币种)</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          
          {/* Quick Calculator Trigger Button */}
          <button
            onClick={onOpenCalculator}
            className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-sky-50 text-sky-800 border border-slate-200 hover:border-sky-300 rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Calculator className="w-3.5 h-3.5 text-sky-600" />
            <span>便捷计算器</span>
          </button>

          {/* Quick FX Exchange Rate Trigger Button */}
          <button
            onClick={onOpenExchangeRate}
            className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-emerald-50 text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>实时汇率</span>
          </button>

        </div>

        {/* FX Mini-Ticker: opens the live rate board */}
        <div
          onClick={onOpenExchangeRate}
          className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-[11px] cursor-pointer hover:bg-emerald-100/70 transition-colors"
          title="点击打开完整汇率大盘与一键换算器"
        >
          <div className="flex items-center gap-1 text-emerald-900 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>打开汇率看板（每日更新）</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold underline">
            换算 ➔
          </span>
        </div>
      </div>

    </aside>
  );
}
