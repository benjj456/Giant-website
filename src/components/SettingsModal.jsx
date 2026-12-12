import React, { useState, useEffect } from 'react';
import { X, Settings as SettingsIcon, Save, Info } from 'lucide-react';

const DEFAULT_SETTINGS = {
  workbenchName: 'B2B销售协同工作台',
  codePrefix: 'YXL',
  signName: 'Ben',
  productCategories: ''
};

export default function SettingsModal({
  isOpen,
  onClose,
  onSave,
  settings
}) {
  const [form, setForm] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    if (isOpen) {
      setForm({ ...DEFAULT_SETTINGS, ...(settings || {}) });
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      workbenchName: form.workbenchName.trim() || DEFAULT_SETTINGS.workbenchName,
      codePrefix: form.codePrefix.trim() || DEFAULT_SETTINGS.codePrefix,
      signName: form.signName.trim() || DEFAULT_SETTINGS.signName,
      productCategories: form.productCategories.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-slate-600" />
            <h3 className="font-bold text-slate-800 text-base">工作台通用设置</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-slate-500 flex items-start gap-1.5 bg-sky-50 border border-sky-200 rounded-lg p-2.5">
            <Info className="w-3.5 h-3.5 text-sky-600 mt-0.5 shrink-0" />
            <span>工作台与任何产品品类解耦：换品类、换品牌、换市场都可直接使用。以下设置会自动同步到云端，各设备保持一致。</span>
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">工作台名称</label>
            <input
              type="text"
              value={form.workbenchName}
              onChange={(e) => setForm({ ...form, workbenchName: e.target.value })}
              placeholder="如：B2B销售协同工作台"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">客户编码前缀</label>
              <input
                type="text"
                value={form.codePrefix}
                onChange={(e) => setForm({ ...form, codePrefix: e.target.value })}
                placeholder="如：YXL / ABC / MYCODE"
                maxLength={8}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-1">新建客户未填编码时自动生成：前缀+流水号</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">节日问候署名</label>
              <input
                type="text"
                value={form.signName}
                onChange={(e) => setForm({ ...form, signName: e.target.value })}
                placeholder="如：Ben / Lily / Sales Team"
                maxLength={30}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">用于节日问候邮件模板的落款</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">主营品类标签（选填）</label>
            <input
              type="text"
              value={form.productCategories}
              onChange={(e) => setForm({ ...form, productCategories: e.target.value })}
              placeholder="如：LED照明 / 五金工具 / 家居用品，用顿号或逗号分隔"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <p className="text-[10px] text-slate-400 mt-1">显示在顶部副标题，并作为新建客户"需求产品"的输入提示</p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/30 transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              保存设置
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
