// 全球外贸主要国家与地区字典库：含中英文名称、ISO二字代码、Emoji国旗、所属大洲（亚洲/欧洲/北美洲/南美洲/大洋洲/非洲）及搜索关键词
export const WORLD_COUNTRIES = [
  // 亚洲
  { name: '中国', enName: 'China', code: 'CN', flag: '🇨🇳', continent: '亚洲', keywords: 'zhongguo china cn 中国' },
  { name: '中国香港', enName: 'Hong Kong', code: 'HK', flag: '🇭🇰', continent: '亚洲', keywords: 'hongkong hk 中国香港' },
  { name: '中国台湾', enName: 'Taiwan', code: 'TW', flag: '🇹🇼', continent: '亚洲', keywords: 'taiwan tw 中国台湾' },
  { name: '日本', enName: 'Japan', code: 'JP', flag: '🇯🇵', continent: '亚洲', keywords: 'japan jp 日本' },
  { name: '韩国', enName: 'South Korea', code: 'KR', flag: '🇰🇷', continent: '亚洲', keywords: 'korea kr 韩国' },
  { name: '越南', enName: 'Vietnam', code: 'VN', flag: '🇻🇳', continent: '亚洲', keywords: 'vietnam vn 越南' },
  { name: '泰国', enName: 'Thailand', code: 'TH', flag: '🇹🇭', continent: '亚洲', keywords: 'thailand th 泰国' },
  { name: '马来西亚', enName: 'Malaysia', code: 'MY', flag: '🇲🇾', continent: '亚洲', keywords: 'malaysia my 马来西亚' },
  { name: '新加坡', enName: 'Singapore', code: 'SG', flag: '🇸🇬', continent: '亚洲', keywords: 'singapore sg 新加坡' },
  { name: '印度尼西亚', enName: 'Indonesia', code: 'ID', flag: '🇮🇩', continent: '亚洲', keywords: 'indonesia id 印尼 印度尼西亚' },
  { name: '菲律宾', enName: 'Philippines', code: 'PH', flag: '🇵🇭', continent: '亚洲', keywords: 'philippines ph 菲律宾' },
  { name: '印度', enName: 'India', code: 'IN', flag: '🇮🇳', continent: '亚洲', keywords: 'india in 印度' },
  { name: '巴基斯坦', enName: 'Pakistan', code: 'PK', flag: '🇵🇰', continent: '亚洲', keywords: 'pakistan pk 巴基斯坦' },
  { name: '孟加拉国', enName: 'Bangladesh', code: 'BD', flag: '🇧🇩', continent: '亚洲', keywords: 'bangladesh bd 孟加拉' },
  { name: '阿联酋', enName: 'United Arab Emirates', code: 'AE', flag: '🇦🇪', continent: '亚洲', keywords: 'uae dubai 阿联酋 迪拜' },
  { name: '沙特阿拉伯', enName: 'Saudi Arabia', code: 'SA', flag: '🇸🇦', continent: '亚洲', keywords: 'saudi arabia sa 沙特' },
  { name: '土耳其', enName: 'Turkey', code: 'TR', flag: '🇹🇷', continent: '亚洲', keywords: 'turkey tr 土耳其' },
  { name: '伊朗', enName: 'Iran', code: 'IR', flag: '🇮🇷', continent: '亚洲', keywords: 'iran ir 伊朗' },
  { name: '以色列', enName: 'Israel', code: 'IL', flag: '🇮🇱', continent: '亚洲', keywords: 'israel il 以色列' },
  { name: '卡塔尔', enName: 'Qatar', code: 'QA', flag: '🇶🇦', continent: '亚洲', keywords: 'qatar qa 卡塔尔' },
  { name: '科威特', enName: 'Kuwait', code: 'KW', flag: '🇰🇼', continent: '亚洲', keywords: 'kuwait kw 科威特' },
  { name: '阿曼', enName: 'Oman', code: 'OM', flag: '🇴🇲', continent: '亚洲', keywords: 'oman om 阿曼' },
  { name: '约旦', enName: 'Jordan', code: 'JO', flag: '🇯🇴', continent: '亚洲', keywords: 'jordan jo 约旦' },
  { name: '哈萨克斯坦', enName: 'Kazakhstan', code: 'KZ', flag: '🇰🇿', continent: '亚洲', keywords: 'kazakhstan kz 哈萨克斯坦' },
  { name: '乌兹别克斯坦', enName: 'Uzbekistan', code: 'UZ', flag: '🇺🇿', continent: '亚洲', keywords: 'uzbekistan uz 乌兹别克斯坦' },

  // 欧洲
  { name: '俄罗斯', enName: 'Russia', code: 'RU', flag: '🇷🇺', continent: '欧洲', keywords: 'russia ru 俄罗斯' },
  { name: '德国', enName: 'Germany', code: 'DE', flag: '🇩🇪', continent: '欧洲', keywords: 'germany de 德国' },
  { name: '英国', enName: 'United Kingdom', code: 'GB', flag: '🇬🇧', continent: '欧洲', keywords: 'uk gb 英国 united kingdom' },
  { name: '法国', enName: 'France', code: 'FR', flag: '🇫🇷', continent: '欧洲', keywords: 'france fr 法国' },
  { name: '意大利', enName: 'Italy', code: 'IT', flag: '🇮🇹', continent: '欧洲', keywords: 'italy it 意大利' },
  { name: '西班牙', enName: 'Spain', code: 'ES', flag: '🇪🇸', continent: '欧洲', keywords: 'spain es 西班牙' },
  { name: '荷兰', enName: 'Netherlands', code: 'NL', flag: '🇳🇱', continent: '欧洲', keywords: 'netherlands nl 荷兰' },
  { name: '波兰', enName: 'Poland', code: 'PL', flag: '🇵🇱', continent: '欧洲', keywords: 'poland pl 波兰' },
  { name: '比利时', enName: 'Belgium', code: 'BE', flag: '🇧🇪', continent: '欧洲', keywords: 'belgium be 比利时' },
  { name: '瑞士', enName: 'Switzerland', code: 'CH', flag: '🇨🇭', continent: '欧洲', keywords: 'switzerland ch 瑞士' },
  { name: '瑞典', enName: 'Sweden', code: 'SE', flag: '🇸🇪', continent: '欧洲', keywords: 'sweden se 瑞典' },
  { name: '挪威', enName: 'Norway', code: 'NO', flag: '🇳🇴', continent: '欧洲', keywords: 'norway no 挪威' },
  { name: '丹麦', enName: 'Denmark', code: 'DK', flag: '🇩🇰', continent: '欧洲', keywords: 'denmark dk 丹麦' },
  { name: '芬兰', enName: 'Finland', code: 'FI', flag: '🇫🇮', continent: '欧洲', keywords: 'finland fi 芬兰' },
  { name: '奥地利', enName: 'Austria', code: 'AT', flag: '🇦🇹', continent: '欧洲', keywords: 'austria at 奥地利' },
  { name: '爱尔兰', enName: 'Ireland', code: 'IE', flag: '🇮🇪', continent: '欧洲', keywords: 'ireland ie 爱尔兰' },
  { name: '葡萄牙', enName: 'Portugal', code: 'PT', flag: '🇵🇹', continent: '欧洲', keywords: 'portugal pt 葡萄牙' },
  { name: '希腊', enName: 'Greece', code: 'GR', flag: '🇬🇷', continent: '欧洲', keywords: 'greece gr 希腊' },
  { name: '捷克', enName: 'Czechia', code: 'CZ', flag: '🇨🇿', continent: '欧洲', keywords: 'czech cz 捷克' },
  { name: '匈牙利', enName: 'Hungary', code: 'HU', flag: '🇭🇺', continent: '欧洲', keywords: 'hungary hu 匈牙利' },
  { name: '罗马尼亚', enName: 'Romania', code: 'RO', flag: '🇷🇴', continent: '欧洲', keywords: 'romania ro 罗马尼亚' },
  { name: '乌克兰', enName: 'Ukraine', code: 'UA', flag: '🇺🇦', continent: '欧洲', keywords: 'ukraine ua 乌克兰' },
  { name: '白俄罗斯', enName: 'Belarus', code: 'BY', flag: '🇧🇾', continent: '欧洲', keywords: 'belarus by 白俄罗斯' },

  // 北美洲
  { name: '美国', enName: 'United States', code: 'US', flag: '🇺🇸', continent: '北美洲', keywords: 'usa us 美国 united states' },
  { name: '加拿大', enName: 'Canada', code: 'CA', flag: '🇨🇦', continent: '北美洲', keywords: 'canada ca 加拿大' },
  { name: '墨西哥', enName: 'Mexico', code: 'MX', flag: '🇲🇽', continent: '北美洲', keywords: 'mexico mx 墨西哥' },
  { name: '危地马拉', enName: 'Guatemala', code: 'GT', flag: '🇬🇹', continent: '北美洲', keywords: 'guatemala gt 危地马拉' },
  { name: '巴拿马', enName: 'Panama', code: 'PA', flag: '🇵🇦', continent: '北美洲', keywords: 'panama pa 巴拿马' },
  { name: '哥斯达黎加', enName: 'Costa Rica', code: 'CR', flag: '🇨🇷', continent: '北美洲', keywords: 'costa rica cr 哥斯达黎加' },

  // 南美洲
  { name: '巴西', enName: 'Brazil', code: 'BR', flag: '🇧🇷', continent: '南美洲', keywords: 'brazil br 巴西' },
  { name: '智利', enName: 'Chile', code: 'CL', flag: '🇨🇱', continent: '南美洲', keywords: 'chile cl 智利' },
  { name: '阿根廷', enName: 'Argentina', code: 'AR', flag: '🇦🇷', continent: '南美洲', keywords: 'argentina ar 阿根廷' },
  { name: '哥伦比亚', enName: 'Colombia', code: 'CO', flag: '🇨🇴', continent: '南美洲', keywords: 'colombia co 哥伦比亚' },
  { name: '秘鲁', enName: 'Peru', code: 'PE', flag: '🇵🇪', continent: '南美洲', keywords: 'peru pe 秘鲁' },
  { name: '厄瓜多尔', enName: 'Ecuador', code: 'EC', flag: '🇪🇨', continent: '南美洲', keywords: 'ecuador ec 厄瓜多尔' },

  // 大洋洲
  { name: '澳大利亚', enName: 'Australia', code: 'AU', flag: '🇦🇺', continent: '大洋洲', keywords: 'australia au 澳大利亚 澳洲' },
  { name: '新西兰', enName: 'New Zealand', code: 'NZ', flag: '🇳🇿', continent: '大洋洲', keywords: 'new zealand nz 新西兰' },
  { name: '关岛', enName: 'Guam', code: 'GU', flag: '🇬🇺', continent: '大洋洲', keywords: 'guam gu 关岛' },
  { name: '斐济', enName: 'Fiji', code: 'FJ', flag: '🇫🇯', continent: '大洋洲', keywords: 'fiji fj 斐济' },

  // 非洲
  { name: '南非', enName: 'South Africa', code: 'ZA', flag: '🇿🇦', continent: '非洲', keywords: 'south africa za 南非' },
  { name: '埃及', enName: 'Egypt', code: 'EG', flag: '🇪🇬', continent: '非洲', keywords: 'egypt eg 埃及' },
  { name: '尼日利亚', enName: 'Nigeria', code: 'NG', flag: '🇳🇬', continent: '非洲', keywords: 'nigeria ng 尼日利亚' },
  { name: '肯尼亚', enName: 'Kenya', code: 'KE', flag: '🇰🇪', continent: '非洲', keywords: 'kenya ke 肯尼亚' },
  { name: '摩洛哥', enName: 'Morocco', code: 'MA', flag: '🇲🇦', continent: '非洲', keywords: 'morocco ma 摩洛哥' },
  { name: '加纳', enName: 'Ghana', code: 'GH', flag: '🇬🇭', continent: '非洲', keywords: 'ghana gh 加纳' },
  { name: '阿尔及利亚', enName: 'Algeria', code: 'DZ', flag: '🇩🇿', continent: '非洲', keywords: 'algeria dz 阿尔及利亚' },
  { name: '埃塞俄比亚', enName: 'Ethiopia', code: 'ET', flag: '🇪🇹', continent: '非洲', keywords: 'ethiopia et 埃塞俄比亚' },
  { name: '坦桑尼亚', enName: 'Tanzania', code: 'TZ', flag: '🇹🇿', continent: '非洲', keywords: 'tanzania tz 坦桑尼亚' }
];

// 根据任意国家字符串解析出标准国旗和所属大洲
export function parseCountryInfo(countryStr) {
  if (!countryStr || typeof countryStr !== 'string') return null;
  const clean = countryStr.trim().toLowerCase();
  if (!clean) return null;

  for (const c of WORLD_COUNTRIES) {
    if (
      c.name.toLowerCase() === clean ||
      c.enName.toLowerCase() === clean ||
      c.code.toLowerCase() === clean ||
      clean.includes(c.name.toLowerCase()) ||
      c.name.toLowerCase().includes(clean) ||
      clean.includes(c.enName.toLowerCase()) ||
      c.keywords.toLowerCase().includes(clean)
    ) {
      return c;
    }
  }

  // 特殊别名处理
  const aliasMap = {
    '美': { flag: '🇺🇸', name: '美国', continent: '北美洲' },
    '英': { flag: '🇬🇧', name: '英国', continent: '欧洲' },
    '德': { flag: '🇩🇪', name: '德国', continent: '欧洲' },
    '法': { flag: '🇫🇷', name: '法国', continent: '欧洲' },
    '俄': { flag: '🇷🇺', name: '俄罗斯', continent: '欧洲' },
    '日': { flag: '🇯🇵', name: '日本', continent: '亚洲' },
    '韩': { flag: '🇰🇷', name: '韩国', continent: '亚洲' },
    '澳': { flag: '🇦🇺', name: '澳大利亚', continent: '大洋洲' },
    '加': { flag: '🇨🇦', name: '加拿大', continent: '北美洲' },
    '印': { flag: '🇮🇳', name: '印度', continent: '亚洲' },
    '越': { flag: '🇻🇳', name: '越南', continent: '亚洲' },
    '泰': { flag: '🇹🇭', name: '泰国', continent: '亚洲' },
    '西': { flag: '🇪🇸', name: '西班牙', continent: '欧洲' },
    '意': { flag: '🇮🇹', name: '意大利', continent: '欧洲' },
    '迪拜': { flag: '🇦🇪', name: '阿联酋', continent: '亚洲' },
    '关岛': { flag: '🇬🇺', name: '关岛', continent: '大洋洲' },
    '伊朗': { flag: '🇮🇷', name: '伊朗', continent: '亚洲' }
  };

  if (aliasMap[clean]) {
    return aliasMap[clean];
  }

  return null;
}
