import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './styles.css';

// 顶层挂载前自愈保障：如果在渲染前发现 localStorage 中有残余的坏待办对象，自动清洗防白屏
try {
  const rawTasks = localStorage.getItem('b2b_sales_tasks_v4');
  if (rawTasks) {
    const parsed = JSON.parse(rawTasks);
    if (Array.isArray(parsed)) {
      let changed = false;
      const cleanList = parsed.map(t => {
        if (!t || typeof t !== 'object') return null;
        let title = t.title;
        if (typeof title === 'object' && title !== null) {
          changed = true;
          const name = title.name || title.company || '重点客户';
          return {
            ...t,
            title: `跟进客户【${name}】：推进商机与采购需求`,
            customerId: t.customerId || title.id || null,
            customerName: t.customerName || name
          };
        }
        return t;
      }).filter(Boolean);
      if (changed) {
        localStorage.setItem('b2b_sales_tasks_v4', JSON.stringify(cleanList));
      }
    }
  }
} catch (e) {}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
