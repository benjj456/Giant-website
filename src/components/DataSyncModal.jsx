import React, { useRef, useState, useEffect } from 'react';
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
  ShieldCheck,
  GitBranch,
  GitCommit,
  Key,
  Check,
  ExternalLink
} from 'lucide-react';
import { exportDataBackup } from '../utils/excelExport';

const GITHUB_TOKEN_STORAGE_KEY = 'yxl_github_sync_token_v1';
const DEFAULT_REPO = 'benjj456/Giant-website';
const BACKUP_FILE_PATH = 'data/workbench_sync_data.json';

export default function DataSyncModal({
  isOpen,
  onClose,
  customers,
  tasks,
  onRestoreBackup,
  onResetToBuiltin
}) {
  const [syncStatus, setSyncStatus] = useState('');
  const [isGithubSyncing, setIsGithubSyncing] = useState(false);
  const [githubToken, setGithubToken] = useState(() => {
    return localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY) || '';
  });
  const [showTokenInput, setShowTokenInput] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleSaveGithubToken = (val) => {
    setGithubToken(val);
    localStorage.setItem(GITHUB_TOKEN_STORAGE_KEY, val.trim());
  };

  // 同步数据至 GitHub 仓库
  const handleSyncToGithub = async () => {
    if (!githubToken.trim()) {
      setShowTokenInput(true);
      setSyncStatus('⚠️ 请先填入您的 GitHub Personal Access Token (PAT) 即可完成手机/电脑直连推送！');
      return;
    }

    setIsGithubSyncing(true);
    setSyncStatus('正在将工作台数据同步提交至 GitHub 仓库...');

    try {
      // 1. 获取产品知识库与设置等完整状态
      let pkData = [];
      try {
        const pkRaw = localStorage.getItem('yxl_product_knowledge_hub_v1');
        if (pkRaw) pkData = JSON.parse(pkRaw);
      } catch (e) {}

      const backupPayload = {
        version: '2.5',
        updatedAt: new Date().toISOString(),
        device: navigator.userAgent.includes('Mobile') ? 'Mobile Phone' : 'Desktop Browser',
        customersCount: (customers || []).length,
        tasksCount: (tasks || []).length,
        customers,
        tasks,
        productKnowledge: pkData
      };

      const contentBase64 = btoa(unescape(encodeURIComponent(JSON.stringify(backupPayload, null, 2))));

      // 2. 先获取旧文件的 SHA（如果存在）
      let fileSha = null;
      try {
        const getRes = await fetch(`https://api.github.com/repos/${DEFAULT_REPO}/contents/${BACKUP_FILE_PATH}`, {
          headers: {
            'Authorization': `Bearer ${githubToken.trim()}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        });
        if (getRes.ok) {
          const getJson = await getRes.json();
          fileSha = getJson.sha;
        }
      } catch (e) {
        console.warn('Check existing sha notice:', e);
      }

      // 3. PUT 更新文件
      const putBody = {
        message: `chore(data): auto-sync workbench data from ${navigator.userAgent.includes('Mobile') ? 'Mobile' : 'PC'} [${new Date().toLocaleString('zh-CN')}]`,
        content: contentBase64,
        branch: 'main',
        ...(fileSha ? { sha: fileSha } : {})
      };

      const putRes = await fetch(`https://api.github.com/repos/${DEFAULT_REPO}/contents/${BACKUP_FILE_PATH}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${githubToken.trim()}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify(putBody)
      });

      if (!putRes.ok) {
        const errData = await putRes.json();
        throw new Error(errData.message || 'GitHub API 响应错误');
      }

      setSyncStatus(`🎉 成功！最新数据已作为 commit 提交并同步至 GitHub 仓库 (${DEFAULT_REPO}) 的 main 分支！`);
    } catch (err) {
      console.error('GitHub sync error:', err);
      setSyncStatus(`❌ 同步到 GitHub 遇到问题: ${err.message}。请检查 Token 权限或网络。`);
    } finally {
      setIsGithubSyncing(false);
    }
  };

  // 从 GitHub 仓库拉取恢复最新数据
  const handlePullFromGithub = async () => {
    setIsGithubSyncing(true);
    setSyncStatus('正在从 GitHub 仓库拉取最新备份数据...');
    try {
      const headers = { 'Accept': 'application/vnd.github.v3+json' };
      if (githubToken.trim()) {
        headers['Authorization'] = `Bearer ${githubToken.trim()}`;
      }

      const res = await fetch(`https://api.github.com/repos/${DEFAULT_REPO}/contents/${BACKUP_FILE_PATH}?ref=main`, {
        headers
      });

      if (!res.ok) {
        throw new Error('未在仓库中找到备份文件或访问受限');
      }

      const data = await res.json();
      const decodedJsonStr = decodeURIComponent(escape(atob(data.content)));
      const parsed = JSON.parse(decodedJsonStr);

      if (parsed.customers && Array.isArray(parsed.customers)) {
        onRestoreBackup(parsed.customers, parsed.tasks || []);
        if (parsed.productKnowledge && Array.isArray(parsed.productKnowledge)) {
          localStorage.setItem('yxl_product_knowledge_hub_v1', JSON.stringify(parsed.productKnowledge));
        }
        setSyncStatus(`🎉 成功从 GitHub 拉取恢复 ${parsed.customers.length} 位客户及知识库数据！`);
      } else {
        throw new Error('备份文件数据格式不完整');
      }
    } catch (err) {
      setSyncStatus(`❌ 从 GitHub 拉取失败: ${err.message}`);
    } finally {
      setIsGithubSyncing(false);
    }
  };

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

          {/* GitHub 专属自动同步与备份板块 */}
          <div className="p-4 border border-slate-800/20 bg-slate-900 rounded-2xl text-slate-200 space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-slate-800 rounded-lg text-white">
                  <GitBranch className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                    <span>GitHub 仓库云端双向备份</span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                      main 分支
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    仓库目标：<span className="font-mono text-slate-300">benjj456/Giant-website</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowTokenInput(!showTokenInput)}
                className="text-[11px] text-indigo-300 hover:text-white underline flex items-center gap-1"
              >
                <Key className="w-3 h-3" />
                <span>{showTokenInput ? '收起配置' : '配置 Token'}</span>
              </button>
            </div>

            {/* Token 配置表单 */}
            {showTokenInput && (
              <div className="p-3 bg-slate-800/80 rounded-xl space-y-2 text-[11px] border border-slate-700">
                <div className="flex items-center justify-between text-slate-300">
                  <span>GitHub Personal Access Token (PAT)</span>
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo"
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline flex items-center gap-0.5"
                  >
                    <span>获取 Token</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
                <input
                  type="password"
                  value={githubToken}
                  onChange={(e) => handleSaveGithubToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxx (需包含 repo 读写权限)"
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-indigo-400"
                />
                <p className="text-[10px] text-slate-400">
                  💡 Token 安全保存在您当前设备的浏览器本地，绝不经过第三方服务器，手机与电脑均可配置独立直连。
                </p>
              </div>
            )}

            {/* GitHub 备份与拉取按钮 */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={handleSyncToGithub}
                disabled={isGithubSyncing}
                className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                <GitCommit className="w-3.5 h-3.5" />
                <span>{isGithubSyncing ? '正在提交...' : '同步至 GitHub'}</span>
              </button>

              <button
                onClick={handlePullFromGithub}
                disabled={isGithubSyncing}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold transition-all flex items-center justify-center gap-1.5 border border-slate-700 shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>从 GitHub 恢复</span>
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
