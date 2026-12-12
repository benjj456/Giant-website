import React, { useState, useMemo } from 'react';
import { 
  X, 
  Map, 
  Search, 
  ExternalLink, 
  Globe, 
  Compass, 
  MapPin, 
  Building2, 
  Clock, 
  Layers,
  Sparkles
} from 'lucide-react';
import { WORLD_COUNTRIES } from '../data/worldCountries';

export default function WorldMapModal({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContinent, setSelectedContinent] = useState('ALL');
  const [selectedCountry, setSelectedCountry] = useState(WORLD_COUNTRIES[0]); // 默认中国或热门国家

  if (!isOpen) return null;

  const continents = ['ALL', '亚洲', '欧洲', '北美洲', '南美洲', '大洋洲', '非洲'];

  const filteredCountries = WORLD_COUNTRIES.filter(c => {
    const matchContinent = selectedContinent === 'ALL' || c.continent === selectedContinent;
    if (!matchContinent) return false;
    if (!searchQuery) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.enName.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.keywords.toLowerCase().includes(q)
    );
  });

  const handleOpenInGoogleMaps = (country = selectedCountry) => {
    if (!country) return;
    const query = encodeURIComponent(`${country.name} ${country.enName}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-xl">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">全球外贸世界地图与国家定位检索</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-medium">
                  深度外接 Google Maps
                </span>
              </div>
              <p className="text-xs text-emerald-100 mt-0.5">
                直接检索全球主要贸易国港口、首都、工业区与时区，一键直达 Google Maps 卫星实景
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Continent Filters */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="快速搜索国家名、英文或代码，如 美国 / US..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ×
              </button>
            )}
          </div>

          {/* Continent Chips */}
          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {continents.map(c => (
              <button
                key={c}
                onClick={() => setSelectedContinent(c)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedContinent === c
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c === 'ALL' ? '全部大洲' : c}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content: Split Grid (Left: Country List, Right: Interactive Map Preview + Google Map Deep Link) */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          
          {/* Left Country List (5 cols) */}
          <div className="md:col-span-5 border-r border-slate-200 p-3 overflow-y-auto max-h-[420px] md:max-h-none space-y-1.5 bg-slate-50/50">
            <div className="text-[11px] font-bold text-slate-500 px-1 mb-1 flex items-center justify-between">
              <span>检索结果 ({filteredCountries.length})</span>
              <span className="text-[10px] text-emerald-600 font-normal">点击切换国家详情</span>
            </div>

            {filteredCountries.map(country => {
              const isSelected = selectedCountry?.code === country.code;
              return (
                <div
                  key={country.code}
                  onClick={() => setSelectedCountry(country)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm ring-1 ring-emerald-400/40'
                      : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl leading-none flex-shrink-0">{country.flag}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                          {country.name}
                        </span>
                        <span className="text-[10px] px-1 rounded bg-slate-100 text-slate-500 font-mono">
                          {country.code}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block truncate">
                        {country.enName} · {country.continent}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenInGoogleMaps(country);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-100/60 transition-colors flex-shrink-0 ml-1"
                    title="在 Google Maps 中打开"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right Map Details & External Link Preview (7 cols) */}
          <div className="md:col-span-7 p-6 overflow-y-auto flex flex-col justify-between bg-white space-y-4">
            {selectedCountry ? (
              <div className="space-y-4">
                {/* Country Profile Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-md relative overflow-hidden">
                  <div className="relative z-10 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-3xl leading-none">{selectedCountry.flag}</span>
                        <div>
                          <h4 className="text-lg font-bold text-white flex items-center gap-2">
                            <span>{selectedCountry.name}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/20">
                              {selectedCountry.continent}
                            </span>
                          </h4>
                          <p className="text-xs text-slate-300 font-mono mt-0.5">
                            {selectedCountry.enName} ({selectedCountry.code})
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenInGoogleMaps(selectedCountry)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-500/30 transition-all flex items-center gap-1.5"
                      title="在 Google Maps 中查看该国"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>直达 Google Maps</span>
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </button>
                  </div>
                </div>

                {/* Country Quick Info Cards */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                    <span className="text-slate-400 text-[10px] block font-medium">国家/地区所属大洲</span>
                    <span className="font-bold text-slate-800 text-sm flex items-center gap-1">
                      <Compass className="w-4 h-4 text-emerald-600" />
                      {selectedCountry.continent}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                    <span className="text-slate-400 text-[10px] block font-medium">国际二字 ISO 代码</span>
                    <span className="font-bold text-slate-800 text-sm font-mono flex items-center gap-1">
                      <Layers className="w-4 h-4 text-blue-600" />
                      {selectedCountry.code}
                    </span>
                  </div>
                </div>

                {/* Map Visual Preview Container */}
                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-2xs">
                    <Map className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 text-xs">
                      已为您定位：{selectedCountry.name} ({selectedCountry.enName})
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                      外贸跟进提示：点击下方按钮可直接跳转至 Google Maps 查看该国买家港口、配送航线与地理方位。
                    </p>
                  </div>

                  <button
                    onClick={() => handleOpenInGoogleMaps(selectedCountry)}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>在 Google Maps (谷歌地图) 中全屏打开该国家</span>
                  </button>
                </div>

              </div>
            ) : (
              <div className="p-12 text-center text-xs text-slate-400">
                请在左侧选择一个国家查看地图信息
              </div>
            )}

            {/* Bottom Note */}
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
              <span>数据源支持：Google Maps & 全球贸易地理标准</span>
              <button
                onClick={onClose}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium"
              >
                关闭
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
