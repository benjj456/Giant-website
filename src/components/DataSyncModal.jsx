import React, { useRef, useState } from 'react';
import { 
  X, 
  RefreshCw, 
  Download, 
  Upload, 
  Laptop, 
  Smartphone, 
  HardDrive, 
  CheckCircle, 
  AlertCircle, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { exportDataBackup } from '../utils/excelExport';

export default function DataSyncModal({
  isOpen,
  onClose,
  customers,
  tasks,
  onRestoreBackup,
  onResetToBuiltin
}) {
  const [syncStatus, setSyncStatus] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleExportBackup = () => {
    exportDataBackup(customers, tasks);
    setSyncStatus('已成功导出完整数据备份文件！可在任何其他浏览器或电脑中一键导入。');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        if (json.customers && Array.isArray(json.customers)) {
          onRestoreBackup(json.customers, json.tasks || []);
          setSyncStatus(`🎉 成功同步恢复 ${json.customers.length} 位客户数据！`);
        } else {
          alert('备份文件格式不正确！');
        }
      } catch (err) {
        alert('解析备份文件失败: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">
                跨浏览器 / 多端数据同步与备份
              </h3>
              <p className="text-xs text-slate-500">
                轻松在不同浏览器、家用电脑、公司电脑或手机间无缝迁移
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          
          {/* Why Explanation Card */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2 text-blue-900">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>为什么在不同浏览器打开时需要同步？</span>
            </div>
            <p className="text-slate-600 leading-relaxed font-normal">
              工作台采用<strong>本地专属存储模式</strong>，您的客户名单与跟进记录直接保存在您当前浏览器的安全缓存中（速度极快且完全私密）。不同浏览器（如 Chrome 和 Edge）之间的数据是相互独立的。
            </p>
          </div>

          {/* Sync Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            
            {/* Action 1: Export Full Backup */}
            <div className="p-4 border border-slate-200 hover:border-blue-400 rounded-xl bg-slate-50/50 space-y-2.5 transition-all">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Download className="w-4 h-4 text-blue-600" />
                <span>① 从当前浏览器导出备份</span>
              </div>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                一键下载包含当前所有客户、跟进记录与待办任务的完整备份文件。
              </p>
              <button
                onClick={handleExportBackup}
                className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors flex items-center justify-center gap-1 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出数据备份 (.json)</span>
              </button>
            </div>

            {/* Action 2: Import Backup on New Browser */}
            <div className="p-4 border border-slate-200 hover:border-emerald-400 rounded-xl bg-slate-50/50 space-y-2.5 transition-all">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>② 在新浏览器一键导入同步</span>
              </div>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                在另一个浏览器打开本网址，上传刚刚导出的备份文件即可 1 秒同步所有数据。
              </p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportBackup}
                accept=".json"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors flex items-center justify-center gap-1 shadow-2xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>选择备份文件同步</span>
              </button>
            </div>

          </div>

          {/* Quick Option: Reload Builtin 88 Clients */}
          <div className="p-3 bg-slate-100 rounded-xl flex items-center justify-between gap-3">
            <div>
              <span className="font-bold text-slate-800 block">在新浏览器快速载入内置 88 位成交客户</span>
              <span className="text-slate-500 text-[11px]">直接载入包含 YXL001~YXL079 客户编码的完整复盘台账</span>
            </div>
            <button
              onClick={() => {
                onResetToBuiltin();
                setSyncStatus('已成功载入内置 88 位完整成交客户名单！');
              }}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg shrink-0 shadow-2xs"
            >
              载入内置88位客户
            </button>
          </div>

          {/* Status Message */}
          {syncStatus && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-medium flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{syncStatus}</span>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 flex justify-end bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
          >
            完成并关闭
          </button>
        </div>

      </div>
    </div>
  );
}
