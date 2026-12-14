import React, { useState } from 'react';
import { todayKey } from '../utils/workbenchTools';
import { 
  CalendarCheck, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  Trash2, 
  User, 
  Tag,
  Building2,
  FileSpreadsheet
} from 'lucide-react';

export default function TaskBoard({
  tasks,
  customers,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onSelectCustomerById,
  onExportTasks
}) {
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('PENDING'); // PENDING, COMPLETED, ALL
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'high',
    customerId: '',
    dueDate: todayKey(),
    dueTime: '14:00',
    category: '商机跟进'
  });

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      alert('请填写待办事项内容！');
      return;
    }

    let customerName = '内部事项';
    if (newTask.customerId) {
      const found = customers.find(c => c.id === newTask.customerId);
      if (found) {
        customerName = `${found.name}（${found.company}）`;
      }
    }

    onAddTask({
      ...newTask,
      customerName
    });

    setNewTask({
      title: '',
      priority: 'high',
      customerId: '',
      dueDate: todayKey(),
      dueTime: '14:00',
      category: '商机跟进'
    });
    setShowAddForm(false);
  };

  const filteredTasks = tasks.filter(t => {
    if (filterPriority !== 'ALL' && t.priority !== filterPriority) return false;
    if (filterStatus === 'PENDING' && t.completed) return false;
    if (filterStatus === 'COMPLETED' && !t.completed) return false;
    return true;
  });

  const priorityConfig = {
    urgent: { label: '🔴 紧急促单', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
    high: { label: '🟡 重点推进', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
    normal: { label: '🟢 常规跟进', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    low: { label: '⚪ 备忘琐事', badge: 'bg-slate-100 text-slate-700 border-slate-200' }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3 bg-slate-50/50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-5 rounded bg-amber-500"></div>
          <h2 className="font-bold text-slate-800 text-sm">今日待办事项与推进日程</h2>
          <span className="text-xs text-slate-500">
            (待处理 <strong className="text-amber-600">{tasks.filter(t => !t.completed).length}</strong> 项)
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Priority filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium"
          >
            <option value="ALL">全部优先级</option>
            <option value="urgent">🔴 紧急促单</option>
            <option value="high">🟡 重点推进</option>
            <option value="normal">🟢 常规跟进</option>
            <option value="low">⚪ 备忘琐事</option>
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700 font-medium"
          >
            <option value="PENDING">未完成待办</option>
            <option value="COMPLETED">已完成事项</option>
            <option value="ALL">全部状态</option>
          </select>

          <button
            onClick={onExportTasks}
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
            title="导出待办清单到Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>导出待办</span>
          </button>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ 新建待办</span>
          </button>
        </div>
      </div>

      {/* Quick Add Form Drawer/Collapse */}
      {showAddForm && (
        <form onSubmit={handleCreateTask} className="p-4 bg-amber-50/40 border-b border-amber-200/80 space-y-3 animate-in fade-in duration-150">
          <div className="font-semibold text-xs text-amber-900 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-amber-600" />
            <span>创建新待办 / 提醒事项</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                placeholder="待办事项描述（如：回访华东机电陈总确认报价修改版）"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white"
              />
            </div>

            <div>
              <select
                value={newTask.customerId}
                onChange={(e) => setNewTask({ ...newTask, customerId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium"
              >
                <option value="">绑定客户 (可选)</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {c.company}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap text-xs">
              <div className="flex items-center gap-1">
                <span className="text-slate-600 font-medium">优先级:</span>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                  className="px-2 py-1 text-xs border border-slate-300 rounded bg-white font-medium"
                >
                  <option value="urgent">🔴 紧急促单</option>
                  <option value="high">🟡 重点推进</option>
                  <option value="normal">🟢 常规跟进</option>
                  <option value="low">⚪ 备忘琐事</option>
                </select>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-slate-600 font-medium">截止时间:</span>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="p-1 border border-slate-300 rounded text-xs bg-white"
                />
                <input
                  type="time"
                  value={newTask.dueTime}
                  onChange={(e) => setNewTask({ ...newTask, dueTime: e.target.value })}
                  className="p-1 border border-slate-300 rounded text-xs bg-white"
                />
              </div>

              <div className="flex items-center gap-1">
                <span className="text-slate-600 font-medium">分类:</span>
                <select
                  value={newTask.category}
                  onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                  className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                >
                  <option value="商机跟进">商机跟进</option>
                  <option value="客户唤醒">客户唤醒</option>
                  <option value="合同跟进">合同跟进</option>
                  <option value="方案报价">方案报价</option>
                  <option value="日常报表">日常报表</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-lg"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm"
              >
                确认添加
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="p-12 text-center text-slate-400">
          <CalendarCheck className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-medium text-slate-600">暂无待办事项</p>
          <p className="text-xs mt-1 text-slate-400">待办事项全部由您自主新建与管理，点击右上角“+ 新建待办”即可添加日程</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {filteredTasks.map((t) => {
            const pInfo = priorityConfig[t.priority] || priorityConfig.normal;

            return (
              <div
                key={t.id}
                className={`p-3.5 flex items-start justify-between gap-3 hover:bg-slate-50 transition-colors ${
                  t.completed ? 'opacity-60 bg-slate-50/40' : ''
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  {/* Toggle Checkbox */}
                  <button
                    onClick={() => onToggleTask(t.id)}
                    className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    {t.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 hover:text-blue-500" />
                    )}
                  </button>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-medium ${t.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {typeof t.title === 'object' && t.title !== null ? (t.title.name || t.title.company || '推进客户跟进') : String(t.title || '')}
                      </span>
                      <span className={`px-2 py-0.2 rounded text-[10px] font-semibold border ${pInfo.badge}`}>
                        {pInfo.label}
                      </span>
                      <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 text-slate-600">
                        {t.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-slate-500 flex-wrap">
                      <div className="flex items-center gap-1 text-amber-700 font-medium">
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span>截止: {t.dueDate} {t.dueTime}</span>
                      </div>

                      {t.customerId && (
                        <button
                          onClick={() => onSelectCustomerById(t.customerId)}
                          className="flex items-center gap-1 text-blue-600 hover:underline hover:text-blue-800"
                        >
                          <Building2 className="w-3 h-3 text-blue-400" />
                          <span>关联: {t.customerName}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteTask(t.id)}
                  className="p-1 rounded text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="删除该待办"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
