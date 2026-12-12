import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertCircle, 
  Download, 
  Layers, 
  Users, 
  Sparkles,
  Building2,
  Trash2
} from 'lucide-react';
import { parseCustomersExcel, downloadImportTemplate } from '../utils/excelImport';
import { TIER_CONFIG } from '../data/mockData';

export default function ImportExcelModal({
  isOpen,
  onClose,
  onImportSuccess,
  codePrefix = 'YXL'
}) {
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parseResult, setParseResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [defaultTier, setDefaultTier] = useState('B'); // 未指定分级时默认 B 级（未成交重点客户），可按需切换
  const [defaultCategory, setDefaultCategory] = useState('AUTO'); // AUTO=自动识别 | POTENTIAL=潜力未成交客户 | BEN=Ben的客户 | OTHER_OLD=其他业务的老客户
  const [importMode, setImportMode] = useState('APPEND'); // APPEND or REPLACE
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    processFile(selectedFile);
  };

  const processFile = async (f) => {
    setFile(f);
    setParsing(true);
    setErrorMsg('');
    setParseResult(null);

    try {
      const result = await parseCustomersExcel(f, codePrefix);
      if (!result.customers || result.customers.length === 0) {
        setErrorMsg('未能从该Excel文件中识别出有效客户数据，请检查表格表头是否包含姓名/公司/联系方式等字段。');
      } else {
        setParseResult(result);
      }
    } catch (err) {
      console.error('Parse Excel error:', err);
      setErrorMsg(`解析文件失败: ${err.message || '格式不兼容'}`);
    } finally {
      setParsing(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleConfirmImport = () => {
    if (!parseResult || parseResult.customers.length === 0) return;

    // 表格未指定分级时使用默认分级；支持指定目标列表分类
    const finalCustomers = parseResult.customers.map((c) => {
      const finalTier = c.tier || defaultTier;
      let finalCategory = c.category;
      if (defaultCategory !== 'AUTO') {
        finalCategory = defaultCategory;
      } else if (!finalCategory) {
        finalCategory = finalTier === 'WON' ? 'BEN' : 'POTENTIAL';
      }

      return {
        ...c,
        tier: finalTier,
        category: finalCategory,
        type: (finalCategory === 'POTENTIAL' && finalTier !== 'WON') ? 'POTENTIAL' : (finalTier === 'WON' ? 'WON' : (c.type || 'POTENTIAL')),
        stage: finalTier === 'WON' ? '已成交' : (c.stage || '需求确认')
      };
    });

    onImportSuccess(finalCustomers, importMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">
                批量导入客户数据（成交客户 / 未成交重点客户）
              </h3>
              <p className="text-xs text-slate-500">
                成交客户、未成交重点客户均可导入，智能识别任意客户台账 Excel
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
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* Upload Area */}
          {!parseResult && (
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/60 hover:bg-blue-50/20 rounded-xl p-8 text-center cursor-pointer transition-all"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls, .csv"
                className="hidden"
              />
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-2xs">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-800">
                {parsing ? '正在解析 Excel 表格数据...' : '点击选择或将 Excel 文件拖拽到此处'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                支持 <strong>.xlsx / .xls / .csv</strong> 格式，自动识别姓名、公司、电话、邮箱、采购产品、金额、备注
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Parsed Preview */}
          {parseResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <div>
                    <span className="font-bold text-emerald-900">
                      成功从【{file?.name}】中解析出 {parseResult.customers.length} 位客户数据！
                    </span>
                    <span className="text-slate-500 block text-[11px]">
                      已覆盖工作表: {parseResult.sheetNames.join(', ')}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setParseResult(null);
                    setFile(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline"
                >
                  重新选择文件
                </button>
              </div>

              {/* Import Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    指定导入归属列表:
                  </label>
                  <select
                    value={defaultCategory}
                    onChange={(e) => setDefaultCategory(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white font-medium"
                  >
                    <option value="AUTO">✨ 自动按表格字段/工作表识别</option>
                    <option value="POTENTIAL">🌱 潜力未成交客户</option>
                    <option value="BEN">👤 Ben的客户</option>
                    <option value="OTHER_OLD">🏢 其他业务的老客户</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    默认客户分级（如表格未指定）:
                  </label>
                  <select
                    value={defaultTier}
                    onChange={(e) => setDefaultTier(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white font-medium"
                  >
                    <option value="B">🟡 B级 · 积极推进（默认）</option>
                    <option value="A">🔵 A级 · 重点签约</option>
                    <option value="WON">🟢 已成交老客户</option>
                    <option value="S">🟣 S级 · 战略大客户</option>
                    <option value="C">⚪ C级 · 潜在培育</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    导入合并方式:
                  </label>
                  <select
                    value={importMode}
                    onChange={(e) => setImportMode(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white font-medium"
                  >
                    <option value="APPEND">追加合并到现有客户库 (保留已有)</option>
                    <option value="REPLACE">覆盖清空并以本次导入为主</option>
                  </select>
                </div>
              </div>

              {/* Preview Table (First 5 rows) */}
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between">
                  <span>数据预览 (展示前 5 条):</span>
                  <span className="text-slate-400 font-normal">共 {parseResult.customers.length} 条记录</span>
                </div>
                <div className="border border-slate-200 rounded-lg overflow-x-auto max-h-52">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 text-slate-600 font-medium sticky top-0">
                      <tr>
                        <th className="p-2 border-b">客户姓名</th>
                        <th className="p-2 border-b">公司名称</th>
                        <th className="p-2 border-b">联系方式</th>
                        <th className="p-2 border-b">采购产品</th>
                        <th className="p-2 border-b">金额</th>
                        <th className="p-2 border-b">工作表来源</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parseResult.customers.slice(0, 5).map((c, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-2 font-medium text-slate-900">{c.name}</td>
                          <td className="p-2 text-slate-600">{c.company}</td>
                          <td className="p-2 text-slate-500">{c.phone || c.email || '-'}</td>
                          <td className="p-2 text-slate-700 max-w-[180px] truncate" title={c.productNeeds}>{c.productNeeds}</td>
                          <td className="p-2 font-semibold text-slate-800">{c.estimatedAmount ? `¥${c.estimatedAmount}` : '-'}</td>
                          <td className="p-2 text-slate-400">{c.sourceSheet}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Template Download Prompt */}
          <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-blue-900">
                需要标准格式表格？可以先下载模板，在 Excel 中整理好后再一键导入。
              </span>
            </div>
            <button
              onClick={() => downloadImportTemplate(codePrefix)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-700 font-semibold hover:bg-blue-50 transition-colors shrink-0 shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载标准模板</span>
            </button>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="text-xs text-slate-500">
            {parseResult ? `即将导入 ${parseResult.customers.length} 位客户` : '等待选择文件'}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
            >
              取消
            </button>
            <button
              disabled={!parseResult || parseResult.customers.length === 0}
              onClick={handleConfirmImport}
              className={`px-5 py-2 text-xs font-semibold text-white rounded-lg shadow-sm transition-all ${
                parseResult && parseResult.customers.length > 0
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              确认导入客户库
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
