import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calculator, 
  RotateCcw, 
  History, 
  Percent, 
  DollarSign, 
  Sparkles, 
  Trash2,
  Copy,
  Check
} from 'lucide-react';
import { evaluateExpression } from '../utils/workbenchTools';

export default function CalculatorModal({
  isOpen,
  onClose
}) {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        inputDigit(e.key);
      } else if (e.key === '.') {
        inputDecimal();
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        performOperation(e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculateResult();
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, display, equation]);

  if (!isOpen) return null;

  const inputDigit = (digit) => {
    setDisplay((prev) => (prev === '0' || prev === 'Error' ? digit : prev + digit));
  };

  const inputDecimal = () => {
    if (!display.includes('.')) {
      setDisplay((prev) => prev + '.');
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.length === 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const toggleSign = () => {
    if (display === '0' || display === 'Error') return;
    setDisplay(String(-parseFloat(display)));
  };

  const applyPercent = () => {
    const val = parseFloat(display);
    if (!isNaN(val)) {
      setDisplay(String(val / 100));
    }
  };

  const applyTax13 = () => {
    const val = parseFloat(display);
    if (!isNaN(val)) {
      const withTax = (val * 1.13).toFixed(2);
      setEquation(`${val} × 1.13 (含13%税)`);
      setDisplay(String(Number(withTax)));
      addHistory(`${val} + 13%增值税`, Number(withTax));
    }
  };

  const applyDiscount = (rate) => {
    const val = parseFloat(display);
    if (!isNaN(val)) {
      const discounted = (val * (1 - rate)).toFixed(2);
      setEquation(`${val} × ${(1 - rate) * 10}折 (-${rate * 100}%)`);
      setDisplay(String(Number(discounted)));
      addHistory(`${val} 折扣(-${rate * 100}%)`, Number(discounted));
    }
  };

  const performOperation = (nextOperator) => {
    const inputValue = parseFloat(display);

    if (equation === '') {
      setEquation(`${inputValue} ${nextOperator} `);
      setDisplay('0');
    } else {
      // Evaluate previous first (safe evaluator, no Function/eval)
      const fullExp = `${equation}${inputValue}`;
      try {
        const res = evaluateExpression(fullExp);
        const formatted = Number(res.toFixed(4));
        setEquation(`${formatted} ${nextOperator} `);
        setDisplay('0');
      } catch (err) {
        setDisplay('Error');
      }
    }
  };

  const calculateResult = () => {
    if (!equation) return;
    const inputValue = parseFloat(display);
    const fullExp = `${equation}${inputValue}`;

    try {
      const res = evaluateExpression(fullExp);
      const formatted = Number(res.toFixed(4));
      addHistory(fullExp, formatted);
      setDisplay(String(formatted));
      setEquation('');
    } catch (err) {
      setDisplay('Error');
    }
  };

  const addHistory = (exp, res) => {
    setHistory((prev) => [{ exp, res, time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }, ...prev.slice(0, 19)]);
  };

  const handleCopyResult = () => {
    navigator.clipboard.writeText(display);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full overflow-hidden transform transition-all duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-sky-500/20 text-sky-400 rounded-lg">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-none">外贸业务便捷计算器</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">支持键盘输入 · 汇率与税率速算</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Display Screen */}
        <div className="bg-slate-950 p-4 text-right">
          <div className="text-xs text-slate-400 h-5 font-mono overflow-hidden">
            {equation || ' '}
          </div>
          <div className="flex items-center justify-between mt-1">
            <button
              onClick={handleCopyResult}
              className={`text-[10px] px-2 py-0.5 rounded transition-all flex items-center gap-1 ${
                copied 
                  ? 'bg-emerald-500/20 text-emerald-300' 
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title="复制当前数值"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? '已复制' : '复制'}
            </button>
            <div className="text-2xl font-bold font-mono text-white tracking-wider max-w-[220px] overflow-x-auto">
              {display}
            </div>
          </div>
        </div>

        {/* B2B Fast Actions Bar */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-slate-100 border-b border-slate-200 text-xs">
          <button
            onClick={applyTax13}
            className="py-1 px-1.5 bg-white hover:bg-sky-50 text-sky-700 font-semibold rounded border border-slate-200 text-center transition-colors"
            title="原价 × 1.13 计算含税总价"
          >
            +13% 税
          </button>
          <button
            onClick={() => applyDiscount(0.05)}
            className="py-1 px-1.5 bg-white hover:bg-amber-50 text-amber-700 font-semibold rounded border border-slate-200 text-center transition-colors"
            title="95折 (-5%)"
          >
            -5% 折扣
          </button>
          <button
            onClick={() => applyDiscount(0.10)}
            className="py-1 px-1.5 bg-white hover:bg-amber-50 text-amber-700 font-semibold rounded border border-slate-200 text-center transition-colors"
            title="9折 (-10%)"
          >
            -10% 折扣
          </button>
          <button
            onClick={applyPercent}
            className="py-1 px-1.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded border border-slate-200 text-center transition-colors"
            title="百分比 %"
          >
            % 百分比
          </button>
        </div>

        {/* Keypad Grid */}
        <div className="p-3 grid grid-cols-4 gap-2 bg-white">
          <button onClick={clearAll} className="h-11 bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold rounded-xl transition-colors">
            C
          </button>
          <button onClick={toggleSign} className="h-11 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl transition-colors">
            ±
          </button>
          <button onClick={handleBackspace} className="h-11 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl transition-colors">
            ⌫
          </button>
          <button onClick={() => performOperation('÷')} className="h-11 bg-sky-50 text-sky-600 hover:bg-sky-100 font-bold text-lg rounded-xl transition-colors">
            ÷
          </button>

          <button onClick={() => inputDigit('7')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            7
          </button>
          <button onClick={() => inputDigit('8')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            8
          </button>
          <button onClick={() => inputDigit('9')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            9
          </button>
          <button onClick={() => performOperation('×')} className="h-11 bg-sky-50 text-sky-600 hover:bg-sky-100 font-bold text-lg rounded-xl transition-colors">
            ×
          </button>

          <button onClick={() => inputDigit('4')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            4
          </button>
          <button onClick={() => inputDigit('5')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            5
          </button>
          <button onClick={() => inputDigit('6')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            6
          </button>
          <button onClick={() => performOperation('-')} className="h-11 bg-sky-50 text-sky-600 hover:bg-sky-100 font-bold text-lg rounded-xl transition-colors">
            -
          </button>

          <button onClick={() => inputDigit('1')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            1
          </button>
          <button onClick={() => inputDigit('2')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            2
          </button>
          <button onClick={() => inputDigit('3')} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            3
          </button>
          <button onClick={() => performOperation('+')} className="h-11 bg-sky-50 text-sky-600 hover:bg-sky-100 font-bold text-lg rounded-xl transition-colors">
            +
          </button>

          <button onClick={() => inputDigit('0')} className="col-span-2 h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            0
          </button>
          <button onClick={inputDecimal} className="h-11 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl transition-colors">
            .
          </button>
          <button onClick={calculateResult} className="h-11 bg-sky-600 hover:bg-sky-700 text-white font-bold text-lg rounded-xl shadow-md shadow-sky-600/30 transition-all">
            =
          </button>
        </div>

        {/* Calculation History drawer/section */}
        {history.length > 0 && (
          <div className="p-3 bg-slate-50 border-t border-slate-200">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <History className="w-3.5 h-3.5" />
                历史测算记录
              </span>
              <button
                onClick={() => setHistory([])}
                className="text-[10px] text-slate-400 hover:text-rose-500 flex items-center gap-0.5"
              >
                <Trash2 className="w-3 h-3" />
                清空
              </button>
            </div>
            <div className="max-h-24 overflow-y-auto space-y-1">
              {history.map((item, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center justify-between text-xs py-1 px-2 rounded bg-white border border-slate-200 font-mono cursor-pointer hover:bg-sky-50/50"
                  onClick={() => setDisplay(String(item.res))}
                  title="点击将结果填入屏幕"
                >
                  <span className="text-slate-500 truncate max-w-[170px]">{item.exp} =</span>
                  <span className="font-bold text-slate-800">{item.res}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
