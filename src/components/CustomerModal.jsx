import React, { useState, useEffect, useRef } from 'react';
import { X, Building2, User, Phone, Mail, Package, DollarSign, Calendar, Layers, FileText, Hash, Globe, Check, ChevronDown } from 'lucide-react';
import { todayKey } from '../utils/workbenchTools';
import { WORLD_COUNTRIES, parseCountryInfo } from '../data/worldCountries';

export default function CustomerModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  productHint
}) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    company: '',
    country: '',
    type: 'POTENTIAL',
    tier: 'A',
    productNeeds: '',
    estimatedAmount: '',
    stage: '需求确认',
    phone: '',
    email: '',
    nextFollowUp: todayKey(),
    notes: ''
  });

  // 国家联想下拉菜单状态
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const countryDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target)) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 过滤国家列表（匹配中文名称、英文名称或拼音/关键词）
  const filteredCountries = WORLD_COUNTRIES.filter(c => {
    if (!countrySearch) return true;
    const q = countrySearch.trim().toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.enName.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.continent.toLowerCase().includes(q) ||
      c.keywords.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (initialData) {
      const inferredType = initialData.type || ((initialData.tier === 'WON' || initialData.stage === '已成交') ? 'WON' : 'POTENTIAL');
      setFormData({
        code: initialData.code || '',
        name: initialData.name || '',
        company: initialData.company || '',
        country: initialData.country || '',
        category: initialData.category || (inferredType === 'POTENTIAL' ? 'POTENTIAL' : 'BEN'),
        type: inferredType,
        tier: initialData.tier || (inferredType === 'WON' ? 'WON' : 'A'),
        productNeeds: initialData.productNeeds || '',
        estimatedAmount: initialData.estimatedAmount || '',
        stage: initialData.stage || (inferredType === 'WON' ? '已成交' : '需求确认'),
        phone: initialData.phone || '',
        email: initialData.email || '',
        nextFollowUp: initialData.nextFollowUp || todayKey(),
        notes: initialData.notes || ''
      });
    } else {
      setFormData({
        code: '',
        name: '',
        company: '',
        country: '',
        category: 'POTENTIAL',
        type: 'POTENTIAL',
        tier: 'A',
        productNeeds: '',
        estimatedAmount: '',
        stage: '需求确认',
        phone: '',
        email: '',
        nextFollowUp: todayKey(),
        notes: ''
      });
    }
  }, [initialData, isOpen]);

  // 客户类型切换：成交客户锁定分级=WON、阶段=已成交；潜力客户恢复 S/A/B/C 分级
  const handleTypeChange = (newType) => {
    if (newType === 'WON') {
      const newCat = formData.category === 'POTENTIAL' ? 'BEN' : formData.category;
      setFormData({ ...formData, type: newType, category: newCat, tier: 'WON', stage: '已成交' });
    } else {
      setFormData({
        ...formData,
        type: newType,
        category: 'POTENTIAL',
        tier: formData.tier === 'WON' ? 'B' : formData.tier,
        stage: formData.stage === '已成交' ? '需求确认' : formData.stage
      });
    }
  };

  const isWon = formData.type === 'WON';

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() && !formData.company.trim()) {
      alert('请填写客户姓名或公司名称！');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800 text-base">
              {initialData ? '编辑客户与商机资料' : '新建 B2B 客户档案'}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Row 0: Customer Type & List Category */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                客户类型 <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTypeChange('POTENTIAL')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    !isWon
                      ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className={`block text-xs font-bold ${!isWon ? 'text-indigo-800' : 'text-slate-700'}`}>
                    🌱 潜力客户（未成交）
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">
                    意向/跟进中的商机客户，按 S/A/B/C 分级推进转化
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('WON')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    isWon
                      ? 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className={`block text-xs font-bold ${isWon ? 'text-emerald-800' : 'text-slate-700'}`}>
                    🟢 成交客户（已下单）
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">
                    已成交交付的老客户，重点做客情维护与复购
                  </span>
                </button>
              </div>
            </div>

            {/* 所属列表归属选择 */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center justify-between">
                <span>所属列表分类（用于首页三大列表区分）</span>
                <span className="text-[10px] font-normal text-slate-500">决定客户显示在哪个专属列表</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                  formData.category === 'POTENTIAL'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-900 font-bold'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="category"
                    value="POTENTIAL"
                    checked={formData.category === 'POTENTIAL'}
                    onChange={() => setFormData({ ...formData, category: 'POTENTIAL', type: 'POTENTIAL', tier: formData.tier === 'WON' ? 'B' : formData.tier })}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-xs">🌱 潜力未成交客户</span>
                </label>

                <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                  formData.category === 'BEN'
                    ? 'bg-blue-50 border-blue-400 text-blue-900 font-bold'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="category"
                    value="BEN"
                    checked={formData.category === 'BEN'}
                    onChange={() => setFormData({ ...formData, category: 'BEN' })}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs">👤 Ben的客户</span>
                </label>

                <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                  formData.category === 'OTHER_OLD'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}>
                  <input
                    type="radio"
                    name="category"
                    value="OTHER_OLD"
                    checked={formData.category === 'OTHER_OLD'}
                    onChange={() => setFormData({ ...formData, category: 'OTHER_OLD' })}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs">🏢 其他业务的老客户</span>
                </label>
              </div>
            </div>
          </div>

          {/* Row 1: Code, Name & Company */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                客户编码 / 编号
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder=""
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                客户姓名 <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder=""
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            {/* 国家/地区：智能选择，带国旗与所属大洲 */}
            <div className="relative" ref={countryDropdownRef}>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                <span>国家 / 地区</span>
                {formData.country && (() => {
                  const info = parseCountryInfo(formData.country);
                  return info?.continent ? (
                    <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded font-normal">
                      所属大洲: {info.continent}
                    </span>
                  ) : null;
                })()}
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {(() => {
                    const info = parseCountryInfo(formData.country);
                    return info?.flag ? (
                      <span className="text-sm leading-none">{info.flag}</span>
                    ) : (
                      <Globe className="w-4 h-4 text-slate-400" />
                    );
                  })()}
                </div>
                <input
                  type="text"
                  placeholder=""
                  value={formData.country}
                  onFocus={() => {
                    setIsCountryOpen(true);
                    setCountrySearch(formData.country || '');
                  }}
                  onChange={(e) => {
                    setFormData({ ...formData, country: e.target.value });
                    setCountrySearch(e.target.value);
                    setIsCountryOpen(true);
                  }}
                  className="w-full pl-9 pr-8 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setIsCountryOpen(!isCountryOpen)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 智能国家联想下拉列表 */}
              {isCountryOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-56 overflow-y-auto p-1.5 space-y-1 animate-in fade-in duration-100">
                  <div className="px-2 py-1 text-[10px] text-slate-400 font-bold border-b border-slate-100 flex items-center justify-between">
                    <span>选择国家（支持拼音/中英文速查）</span>
                    <span>共 {filteredCountries.length} 国</span>
                  </div>
                  {filteredCountries.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400">
                      未找到匹配国家，您可以直接输入自定义名称
                    </div>
                  ) : (
                    filteredCountries.map((c) => {
                      const isSelected = formData.country === c.name;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, country: c.name });
                            setIsCountryOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left ${
                            isSelected ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base leading-none">{c.flag}</span>
                            <span className="font-medium">{c.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">({c.enName})</span>
                          </div>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            {c.continent}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Company */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              企业 / 公司全称
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder=""
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Row 3: Tier & Stage (linked to customer type) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                客户分级 <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={formData.tier}
                  disabled={isWon}
                  onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-medium disabled:bg-emerald-50 disabled:text-emerald-800 disabled:cursor-not-allowed"
                >
                  {isWon ? (
                    <option value="WON">🟢 已成交老客户（客情维护与复购）</option>
                  ) : (
                    <>
                      <option value="S">🟣 S级 · 战略大客户（百万级/高标杆）</option>
                      <option value="A">🔵 A级 · 重点签约（强烈意向/30天内有望成交）</option>
                      <option value="B">🟡 B级 · 积极推进（明确需求/方案比对中）</option>
                      <option value="C">⚪ C级 · 潜在培育（初步触达/长线培育）</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                当前跟进阶段
              </label>
              <select
                value={formData.stage}
                disabled={isWon}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-medium disabled:bg-emerald-50 disabled:text-emerald-800 disabled:cursor-not-allowed"
              >
                {isWon ? (
                  <option value="已成交">已成交</option>
                ) : (
                  <>
                    <option value="线索初触达">线索初触达</option>
                    <option value="需求确认">需求确认</option>
                    <option value="方案报价">方案报价</option>
                    <option value="商务谈判">商务谈判</option>
                    <option value="合同签署">合同签署</option>
                    <option value="暂时搁置">暂时搁置</option>
                  </>
                )}
              </select>
            </div>
          </div>

          {/* Row 4: Product Needs & Estimated Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                采购/需求产品及规格 <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Package className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  list={productHint ? 'product-category-hint' : undefined}
                  placeholder=""
                  value={formData.productNeeds}
                  onChange={(e) => setFormData({ ...formData, productNeeds: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                {productHint && (
                  <datalist id="product-category-hint">
                    {productHint.split(/[,，、\s]+/).filter(Boolean).map((p, i) => (
                      <option key={i} value={p} />
                    ))}
                  </datalist>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                金额 (元/USD)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder=""
                  value={formData.estimatedAmount}
                  onChange={(e) => setFormData({ ...formData, estimatedAmount: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Phone & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                联系电话 / WhatsApp / 微信
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder=""
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                电子邮箱
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder=""
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Row 6: Next Follow-Up */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              下次计划跟进 / 提醒日期
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={formData.nextFollowUp}
                onChange={(e) => setFormData({ ...formData, nextFollowUp: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Row 7: Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              客户痛点 / 成交原因 / 核心备忘
            </label>
            <textarea
              rows={3}
              placeholder="记录客户关键要求、成交原因、特殊配件要求等..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full p-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Footer Actions */}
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
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/30 transition-all"
            >
              {initialData ? '保存修改' : '确认创建客户'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
