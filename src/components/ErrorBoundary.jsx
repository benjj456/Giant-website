import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 max-w-md w-full text-center space-y-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
              ⚠️
            </div>
            <h2 className="text-lg font-bold text-slate-800">工作台检测到临时异常</h2>
            <p className="text-xs text-slate-500">
              数据加载或渲染出现微小偏差，已为您安全拦截，点击下方按钮即可恢复工作台。
            </p>
            <button
              onClick={() => {
                try {
                  // 自动清洗可能导致崩溃的待办脏数据
                  const savedTasks = localStorage.getItem('b2b_sales_tasks_v4');
                  if (savedTasks) {
                    const parsed = JSON.parse(savedTasks);
                    if (Array.isArray(parsed)) {
                      const cleaned = parsed.map(t => {
                        if (!t || typeof t !== 'object') return null;
                        let title = t.title;
                        if (typeof title === 'object' && title !== null) {
                          title = `跟进客户【${title.name || title.company || '重点客户'}】：推进商机与采购需求`;
                        } else if (typeof title !== 'string') {
                          title = String(title || '推进客户跟进');
                        }
                        return { ...t, title };
                      }).filter(Boolean);
                      localStorage.setItem('b2b_sales_tasks_v4', JSON.stringify(cleaned));
                    }
                  }
                } catch (e) {
                  console.error('Error recovering localStorage', e);
                }
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              一键修复并重新加载工作台
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
