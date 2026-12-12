/**
 * 全球重点外贸国家法定与商业重要节日数据库（动态日期引擎版）
 * 包含：欧美、中东、东南亚、拉美、澳洲、俄罗斯等核心贸易国
 * 数据准确严谨：包含放假天数、背景介绍、外贸业务员跟进与避峰建议
 *
 * 【日期规则引擎】每个节日通过 rule 按"当前年份"动态计算日期，无需每年手动维护：
 *  - fixed       固定公历日期（如元旦 1月1日）
 *  - nthWeekday  某月第 N 个星期 X（如美国感恩节 = 11月第4个周四）
 *  - lastWeekday 某月最后一个星期 X（如阵亡将士纪念日 = 5月最后一个周一）
 *  - easter      复活节偏移（复活节主日=0，受难日=-2，复活节星期一=+1，狂欢节=-47）
 *  - islamic     伊斯兰节日（开斋节/宰牲节）：2025-2030 查表（与公开日期校验一致），
 *                表外年份按年均 354.367 天漂移推算；实际日期以当年宗教观测为准
 *  - lunarTable  农历查表（中国春节，2024-2040）
 */

function pad2(n) {
  return String(n).padStart(2, '0');
}

/* 复活节主日计算（Meeus/Jones/Butcher 通用算法，适用于格里历） */
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=3月 4=4月
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/* 某月第 nth 个星期 weekday（0=周日, 1=周一 ... 6=周六） */
function nthWeekdayOfMonth(year, month, weekday, nth) {
  const firstDow = new Date(year, month - 1, 1).getDay();
  const diff = (weekday - firstDow + 7) % 7;
  return { month, day: 1 + diff + 7 * (nth - 1) };
}

/* 某月最后一个星期 weekday */
function lastWeekdayOfMonth(year, month, weekday) {
  const last = new Date(year, month, 0).getDate();
  const lastDow = new Date(year, month - 1, last).getDay();
  return { month, day: last - ((lastDow - weekday + 7) % 7) };
}

/*
 * 伊斯兰节日日期：2025-2030 采用经公开日期校验的查表值
 * （校验锚点：开斋节 2025-03-30 / 2026-03-20；宰牲节 2025-06-06 / 2026-05-27）。
 * 表外年份按伊斯兰历年均值 354.367 天外推并标记 approximate，
 * 实际日期以当年宗教观测/官方公告为准，可能相差 1-2 天。
 */
const EID_AL_FITR_TABLE = {
  2025: '03-30', 2026: '03-20', 2027: '03-09', 2028: '02-28', 2029: '02-16', 2030: '02-06'
};
const EID_AL_ADHA_TABLE = {
  2025: '06-06', 2026: '05-27', 2027: '05-16', 2028: '05-06', 2029: '04-25', 2030: '04-15'
};

/* 中国春节（农历正月初一）公历日期查表：2024-2040 */
const CHINESE_NEW_YEAR_TABLE = {
  2024: '02-10', 2025: '01-29', 2026: '02-17', 2027: '02-06', 2028: '01-26',
  2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31',
  2034: '02-19', 2035: '02-08', 2036: '01-28', 2037: '02-15', 2038: '02-04',
  2039: '01-24', 2040: '02-12'
};

/* 按年份解析节日日期规则，返回 { month, day }；该年不适用时返回 null */
function resolveRule(rule, year) {
  switch (rule.type) {
    case 'fixed':
      return { month: rule.month, day: rule.day };
    case 'nthWeekday':
      return nthWeekdayOfMonth(year, rule.month, rule.weekday, rule.nth);
    case 'lastWeekday':
      return lastWeekdayOfMonth(year, rule.month, rule.weekday);
    case 'easter': {
      const e = easterSunday(year);
      const t = new Date(year, e.month - 1, e.day + (rule.offset || 0));
      return { month: t.getMonth() + 1, day: t.getDate() };
    }
    case 'islamic': {
      const table = rule.table;
      const years = Object.keys(table).map(Number).sort((a, b) => a - b);
      const minY = years[0];
      const maxY = years[years.length - 1];
      let baseYear, baseMD, approximate = false;
      if (table[year]) {
        baseYear = year;
        baseMD = table[year];
      } else if (year < minY) {
        baseYear = minY;
        baseMD = table[minY];
        approximate = true;
      } else {
        baseYear = maxY;
        baseMD = table[maxY];
        approximate = true;
      }
      const parts = baseMD.split('-').map(Number);
      const shiftDays = Math.round((year - baseYear) * 354.367);
      const t = new Date(baseYear, parts[0] - 1, parts[1] + shiftDays);
      // 对齐到目标年份（远端外推时保持日期落在该年内）
      while (t.getFullYear() < year) t.setFullYear(t.getFullYear() + 1);
      while (t.getFullYear() > year) t.setFullYear(t.getFullYear() - 1);
      return { month: t.getMonth() + 1, day: t.getDate(), approximate };
    }
    case 'lunarTable': {
      const s = rule.table[year];
      if (!s) return null;
      const parts = s.split('-').map(Number);
      return { month: parts[0], day: parts[1] };
    }
    default:
      return null;
  }
}

export const GLOBAL_HOLIDAYS = [
  // 1月
  {
    id: 'hol-0101',
    rule: { type: 'fixed', month: 1, day: 1 },
    name: '元旦 (New Year\'s Day)',
    nameEn: 'New Year\'s Day',
    countries: ['全球多数国家', '美国', '英国', '德国', '法国', '澳大利亚', '日本', '阿联酋'],
    flag: '🌍',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '公历新年第一天。欧美通常放假1天（若连周末则休3天）；日本1月1日至1月3日为“正月”假期；中东国家多放假1天。',
    description: '公历新年，全球绝大部分商业伙伴庆祝新一年的开始。欧美企业在圣诞至元旦期间通常处于休假半停工状态。',
    salesAdvice: '元旦当天不宜催单，可在节前发送简短的新年祝福邮件；1月2~3日欧美客户陆续返岗，是梳理Q1采购计划和确认年前发货安排的黄金期。'
  },
  {
    id: 'hol-0107',
    rule: { type: 'fixed', month: 1, day: 7 },
    name: '东正教圣诞节 (Orthodox Christmas)',
    nameEn: 'Orthodox Christmas',
    countries: ['俄罗斯', '白俄罗斯', '塞尔维亚', '哈萨克斯坦', '埃及(科普特)'],
    flag: '🇷🇺',
    holidayDays: '8 ~ 10 天 (新年+东正教圣诞连休)',
    holidayDetails: '俄罗斯及东正教传统国家法定新年长假通常从1月1日一直持续到1月8日或10日，全员休假。',
    description: '东正教使用儒略历，1月7日为东正教圣诞节。俄罗斯政府会将元旦与东正教圣诞节合并为长达8-10天的超长跨年休假。',
    salesAdvice: '俄罗斯及中亚独联体客户在1月1日至10日期间基本完全不办公，切勿频繁催单。建议在12月25日前敲定订单与付款，节后1月11日左右再行跟进。'
  },
  {
    id: 'hol-0118',
    rule: { type: 'nthWeekday', month: 1, weekday: 1, nth: 3 },
    name: '马丁·路德·金纪念日 (MLK Day)',
    nameEn: 'Martin Luther King Jr. Day',
    countries: ['美国'],
    flag: '🇺🇸',
    holidayDays: '3 天 (连周末小长假)',
    holidayDetails: '每年1月的第三个星期一。美国联邦法定假日，银行、政府机构及多数企业休假，形成周六至周一的3天小长假。',
    description: '纪念美国民权运动领袖马丁·路德·金牧师的联邦法定假日。',
    salesAdvice: '属于3天连休周末，周一邮件回复率低，重要报价与合同跟进可安排在周二之后推进。'
  },
  {
    id: 'hol-0126',
    rule: { type: 'fixed', month: 1, day: 26 },
    name: '澳大利亚日 / 印度共和国日',
    nameEn: 'Australia Day / India Republic Day',
    countries: ['澳大利亚', '印度'],
    flag: '🇦🇺',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '澳大利亚国庆日，放假1天（逢周末顺延补休形成3天假）；印度共和国日放假1天，商业活动基本暂停。',
    description: '澳大利亚纪念1788年首批欧洲定居者抵达；印度纪念1950年宪法生效。',
    salesAdvice: '澳洲1月正值南半球盛夏与学校大假，许多采购经理会在澳大利亚日前后休年假，跟进澳洲客户需提前确认联络人是否在岗。'
  },

  // 2月
  {
    id: 'hol-0214',
    rule: { type: 'fixed', month: 2, day: 14 },
    name: '情人节 (Valentine\'s Day)',
    nameEn: 'Valentine\'s Day',
    countries: ['美国', '欧洲', '全球大部分地区'],
    flag: '🌹',
    holidayDays: '不放假 (商业消费高峰)',
    holidayDetails: '非公共法定假期，企业正常上班，但为全球消费零售与礼品包装的高峰节点。',
    description: '西方传统爱情节日，情侣互赠礼物与卡片。',
    salesAdvice: '虽不放假，但属于极佳的客情破冰契机。可向欧美女性采购或友好老客户发送简短的情人节/友谊问候邮件。'
  },
  {
    id: 'hol-0216',
    rule: { type: 'nthWeekday', month: 2, weekday: 1, nth: 3 },
    name: '美国总统日 (Presidents\' Day)',
    nameEn: 'Presidents\' Day / Washington\'s Birthday',
    countries: ['美国'],
    flag: '🇺🇸',
    holidayDays: '3 天 (连周末小长假)',
    holidayDetails: '每年2月的第三个星期一。美国联邦法定假日，与周末连休3天。',
    description: '纪念乔治·华盛顿及历任美国总统，同时也是美国春季零售打折季。',
    salesAdvice: '美国采购商在小长假期间回复较慢，节后周二起开始密集推进春季采购与春季订货单。'
  },
  {
    id: 'hol-0220',
    rule: { type: 'easter', offset: -47 },
    name: '巴西狂欢节 (Brazilian Carnival)',
    nameEn: 'Carnival of Brazil',
    countries: ['巴西', '阿根廷', '乌拉圭', '葡萄牙'],
    flag: '🇧🇷',
    holidayDays: '4 ~ 6 天 (全民狂欢与休假)',
    holidayDetails: '复活节前47天（圣灰星期三）起算，日期每年变动。巴西全国从周六狂欢至下周三（圣灰星期三正午），政府与大部分私人企业全员停工休假4-5天。',
    description: '世界上规模最大的狂欢派对，全巴西陷入桑巴游行与庆祝狂潮，拉美多国亦有狂欢假。',
    salesAdvice: '狂欢节期间巴西商业彻底停滞，清关、货运、银行全部停止。一定要在狂欢节前2周完成单证与提单确认，狂欢节期间切勿打扰客户。'
  },

  // 3月
  {
    id: 'hol-0308',
    rule: { type: 'fixed', month: 3, day: 8 },
    name: '国际妇女节 (International Women\'s Day)',
    nameEn: 'International Women\'s Day',
    countries: ['俄罗斯', '白俄罗斯', '乌克兰', '哈萨克斯坦', '越南', '全球部分地区'],
    flag: '🌸',
    holidayDays: '1 ~ 3 天 (俄罗斯等国为法定放假)',
    holidayDetails: '俄罗斯、独联体国家及越南等国将妇女节定为国家法定公共假日，全体国民放假1-3天并互赠鲜花礼物。',
    description: '庆祝妇女在经济、政治和社会领域做出的重要贡献。',
    salesAdvice: '向俄罗斯、东欧及中亚地区的女性采购商、单证员发送节日祝福鲜花卡片，能极大提升合作黏性。'
  },
  {
    id: 'hol-0317',
    rule: { type: 'fixed', month: 3, day: 17 },
    name: '圣帕特里克节 (St. Patrick\'s Day)',
    nameEn: 'St. Patrick\'s Day',
    countries: ['爱尔兰', '英国', '美国', '加拿大', '澳大利亚'],
    flag: '☘️',
    holidayDays: '爱尔兰放假1天，其他国家商业正常',
    holidayDetails: '爱尔兰国家法定公共假日（休1天）；美加英澳等地虽非法定假，但有盛大游行与绿色主题派对。',
    description: '纪念爱尔兰守护神圣帕特里克，全球爱尔兰裔与西方民众身着绿色服饰庆祝。',
    salesAdvice: '爱尔兰客户放假不办公；向爱尔兰裔欧美客户发送一封带有绿三叶草☘️元素的问候信，极易拉近客情。'
  },
  {
    id: 'hol-0320',
    rule: { type: 'fixed', month: 3, day: 20 },
    name: '波斯新年 (Nowruz / 诺鲁孜节)',
    nameEn: 'Nowruz (Persian New Year)',
    countries: ['伊朗', '阿富汗', '塔吉克斯坦', '乌兹别克斯坦', '阿塞拜疆', '伊拉克(库尔德)'],
    flag: '🇮🇷',
    holidayDays: '4 ~ 13 天 (中亚/波斯超长年假)',
    holidayDetails: '春分当天（3月20日或21日）。伊朗官方放假4-5天，学校及许多私营企业连休两周（达13天）；中亚多国放假3-5天。',
    description: '拥有三千年历史的波斯历新年，象征春回大地与万物复苏。',
    salesAdvice: '中东波斯语区及中亚客商全年最重要的节日。节前半个月是抢订发货的高峰，节日期间几乎无法联系到客户，需提前结清款项。'
  },

  // 4月
  {
    id: 'hol-0403',
    rule: { type: 'easter', offset: -2 },
    name: '复活节长假 (Easter Weekend)',
    nameEn: 'Good Friday & Easter Monday',
    countries: ['德国', '英国', '法国', '意大利', '西班牙', '美国', '加拿大', '澳大利亚', '巴西', '南非'],
    flag: '🐰',
    holidayDays: '4 天 (周五至下周一 4天连休)',
    holidayDetails: '受难日（复活节主日前周五）至复活节星期一，日期每年变动。西方国家全年仅次于圣诞节的核心大假！欧美绝大多数国家企业与银行全员休假4天。',
    description: '纪念耶稣基督受难与复活的基督教最重要节日之一。全家团聚、寻找复活节彩蛋。',
    salesAdvice: '4天连休期间欧美客户完全不上线。务必在复活节前一周完成所有紧急订单催单、提单确认与款项催收；节后周二再恢复正常商务跟进。'
  },
  {
    id: 'hol-0413',
    rule: { type: 'fixed', month: 4, day: 13 },
    name: '宋干节 / 泼水节 (Songkran)',
    nameEn: 'Songkran (Thai New Year)',
    countries: ['泰国', '缅甸', '老挝', '柬埔寨'],
    flag: '🇹🇭',
    holidayDays: '3 ~ 5 天 (泰历新年全休)',
    holidayDetails: '4月13日至15日为泰国法定宋干节假期，全国放假3天（常连周末休5天），政府与企业全部停工。',
    description: '东南亚传统新年，人们通过互相泼水洗去过去的厄运并祈求来年平安顺遂。',
    salesAdvice: '泰国及中南半岛客户在4月中旬处于狂欢与休假状态，物流港口清关放缓。节日期间注意不要安排紧急验货或发货催促。'
  },
  {
    id: 'hol-0425',
    rule: { type: 'fixed', month: 4, day: 25 },
    name: '澳新军团日 (ANZAC Day) / 意大利解放日',
    nameEn: 'ANZAC Day / Liberation Day',
    countries: ['澳大利亚', '新西兰', '意大利'],
    flag: '🇦🇺',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '澳大利亚和新西兰法定公共假日，放假1天（若近周末则连休）；意大利解放日全国放假1天。',
    description: '澳新纪念一战加里波利战役中牺牲的将士；意大利纪念二战反法西斯胜利。',
    salesAdvice: '属于严肃的国家纪念日。澳洲与新西兰客户当天不办公，建议避开此日进行电话推销。'
  },
  {
    id: 'hol-0430',
    rule: { type: 'fixed', month: 4, day: 30 },
    name: '越南南方解放日 & 国际劳动节',
    nameEn: 'Reunification Day & May Day',
    countries: ['越南'],
    flag: '🇻🇳',
    holidayDays: '4 ~ 5 天 (小黄金周连休)',
    holidayDetails: '4月30日（解放日）与5月1日（劳动节）相连，越南政府通常会调休安排4-5天长假，工厂与海关业务大幅减缓。',
    description: '越南纪念1975年南北统一及国际劳动节，是越南上半年最长的法定度假周。',
    salesAdvice: '越南供应链与采购在4月底至5月初停滞，需提前安排好陆运口岸报关或海运截单。'
  },

  // 5月
  {
    id: 'hol-0501',
    rule: { type: 'fixed', month: 5, day: 1 },
    name: '国际劳动节 (May Day / Labor Day)',
    nameEn: 'International Workers\' Day',
    countries: ['德国', '法国', '英国', '俄罗斯', '墨西哥', '巴西', '越南', '全球80+国家'],
    flag: '🚩',
    holidayDays: '1 ~ 4 天',
    holidayDetails: '全球绝大部分国家（除美加外）的法定公共假日。欧洲多国休1天；俄罗斯、拉美等国常连休3-4天。',
    description: '全世界劳动人民共同的节日。',
    salesAdvice: '5月1日当天全球除美国外基本全部停工休假，注意不要安排此日进行跨国商务会议。'
  },
  {
    id: 'hol-0509',
    rule: { type: 'fixed', month: 5, day: 9 },
    name: '俄罗斯卫国战争胜利日 (Victory Day)',
    nameEn: 'Victory Day',
    countries: ['俄罗斯', '白俄罗斯', '哈萨克斯坦', '乌兹别克斯坦'],
    flag: '🇷🇺',
    holidayDays: '3 ~ 4 天 (连休小长假)',
    holidayDetails: '俄罗斯最隆重盛大的国家节日之一。通常连同周末休假3至4天，红场举行盛大阅兵。',
    description: '纪念苏联在第二次世界大战中击败纳粹德国的伟大胜利。',
    salesAdvice: '俄罗斯客户在此期间民族自豪感极高，可发邮件表达节日祝贺，但勿催促商务审批。'
  },
  {
    id: 'hol-0525',
    rule: { type: 'lastWeekday', month: 5, weekday: 1 },
    name: '美国阵亡将士纪念日 (Memorial Day) / 英国春季银行假日',
    nameEn: 'Memorial Day / Spring Bank Holiday',
    countries: ['美国', '英国'],
    flag: '🇺🇸',
    holidayDays: '3 天 (周六至周一 3天连休)',
    holidayDetails: '每年5月最后一个星期一。美国全国休假3天，标志着美国夏季假期的非正式开始；英国同日前后为 Spring Bank Holiday（3月最后一个周一）。',
    description: '美国悼念阵亡军人；英国传统银行与公众假日。',
    salesAdvice: '美英两国在5月底均有3天小长假，节后客户开始逐步进入夏季采购安排阶段。'
  },

  // 伊斯兰两大核心大节（按伊斯兰历每年自动换算日期）
  {
    id: 'hol-islamic-eid-fitr',
    rule: { type: 'islamic', table: EID_AL_FITR_TABLE },
    name: '开斋节 (Eid al-Fitr / 肉孜节)',
    nameEn: 'Eid al-Fitr (End of Ramadan)',
    countries: ['沙特阿拉伯', '阿联酋', '土耳其', '印度尼西亚', '马来西亚', '埃及', '巴基斯坦', '中东各国'],
    flag: '🌙',
    holidayDays: '3 ~ 9 天 (中东与穆斯林核心长假)',
    holidayDetails: '斋月结束后的重大节日！沙特、阿联酋等海湾国家政府放假7-9天，私人企业放假3-5天；印尼、马来西亚放假5-7天。日期按伊斯兰历每年变动（以当年宗教观测/官方公告为准，可能相差1-2天）。',
    description: '标志着为期一个月的神圣斋月（Ramadan）圆满结束。穆斯林盛装出席会礼、走亲访友、派发礼金与丰盛宴饮。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！开斋节前斋月期间中东工作效率降低、工作时间缩短至每日4-5小时；开斋节期间全员休假停工。务必向穆斯林客户致以“Eid Mubarak”诚挚祝贺，极大利好客情！'
  },
  {
    id: 'hol-islamic-eid-adha',
    rule: { type: 'islamic', table: EID_AL_ADHA_TABLE },
    name: '宰牲节 / 古尔邦节 (Eid al-Adha)',
    nameEn: 'Eid al-Adha (Feast of the Sacrifice)',
    countries: ['沙特阿拉伯', '阿联酋', '卡塔尔', '土耳其', '埃及', '印尼', '孟加拉国', '整个伊斯兰世界'],
    flag: '🕌',
    holidayDays: '4 ~ 9 天 (伊斯兰全年最大节日)',
    holidayDetails: '伊斯兰教第一大节日（正节）！沙特与中东多国官方放假达7-10天（包括阿拉法特日），海关、银行和大部分商业公司停业。日期按伊斯兰历每年变动（以当年宗教观测/官方公告为准，可能相差1-2天）。',
    description: '纪念先知易卜拉欣对真主虔诚顺从的圣迹，同时也是麦加朝觐（Hajj）的高潮节点。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！节日期间中东客商不接听工作电话、不回邮件。节前10天催促确认订单与定金，节日期间发送“Eid Adha Mubarak”温馨贺卡。'
  },

  // 6月
  {
    id: 'hol-0619',
    rule: { type: 'fixed', month: 6, day: 19 },
    name: '六月节 / 自由日 (Juneteenth)',
    nameEn: 'Juneteenth National Independence Day',
    countries: ['美国'],
    flag: '🇺🇸',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '美国最新设立的联邦法定假日（2021年确立），纪念美国奴隶制的废除。联邦机构、银行和多数企业休假。',
    description: '美国黑人奴隶获得解放的纪念日，全国范围内举行集会与庆祝。',
    salesAdvice: '美国市场的新兴联邦假期，若逢周五或周一则连休3天，注意合理安排跟进节奏。'
  },

  // 7月
  {
    id: 'hol-0701',
    rule: { type: 'fixed', month: 7, day: 1 },
    name: '加拿大日 (Canada Day)',
    nameEn: 'Canada Day',
    countries: ['加拿大'],
    flag: '🇨🇦',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '加拿大国庆日，全国法定公共假期。全国放假1天，若逢周末则周一补休。',
    description: '纪念1867年加拿大联邦成立的国庆盛典，全国举办烟花秀与游行。',
    salesAdvice: '加拿大进入夏季休假模式，7月至8月很多采购人员轮流休年假，重要项目需尽早落实备用联络人。'
  },
  {
    id: 'hol-0704',
    rule: { type: 'fixed', month: 7, day: 4 },
    name: '美国独立日 (Independence Day)',
    nameEn: 'Independence Day / 4th of July',
    countries: ['美国'],
    flag: '🇺🇸',
    holidayDays: '1 ~ 3 天 (常连休长周末)',
    holidayDetails: '美国国庆日，联邦法定假日。7月4日当天全国放假，若在周二/周四，企业常“搭桥”连休4天。',
    description: '纪念1776年《独立宣言》通过，全美举行盛大游行、家庭烧烤与独立日烟火汇演。',
    salesAdvice: '美国下半年采购节点的分水岭。独立日前后一周很多美国人休假旅行，商务节奏放缓，节后开始启动秋季及黑五圣诞备货订单。'
  },

  // 8月
  {
    id: 'hol-0801',
    rule: { type: 'fixed', month: 8, day: 1 },
    name: '欧洲传统夏季高温休假 (European Summer Holidays)',
    nameEn: 'European Summer Vacation Period',
    countries: ['法国', '意大利', '西班牙', '德国', '希腊', '比利时', '全欧洲'],
    flag: '🏖️',
    holidayDays: '2 ~ 4 周 (欧洲传统带薪轮休月)',
    holidayDetails: '欧洲特有的传统社会习俗！尤其是法国（被称为“八月度假国”）、意大利（8月15日八月节前后）、西班牙等国，大批工厂停产、公司留守极少人员。',
    description: '欧洲法律保障带薪年休假，每年8月欧洲全境进入大休假状态，民众涌向南部海滩避暑。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！8月份欧洲外贸极度清淡，邮件常收到“Out of Office (休假自动回复)”。【应对策略】：6~7月必须提前催促欧洲客户下半年订单；8月切勿狂轰滥炸催单，保持低频温和跟进，等待8月底9月初客户返岗复工。'
  },

  // 9月
  {
    id: 'hol-0907',
    rule: { type: 'nthWeekday', month: 9, weekday: 1, nth: 1 },
    name: '美国 & 加拿大劳动节 (Labor Day) / 巴西独立日',
    nameEn: 'Labor Day (US/CA) / Brazil Independence Day',
    countries: ['美国', '加拿大', '巴西'],
    flag: '🇺🇸',
    holidayDays: '3 天 (北美3天长周末)',
    holidayDetails: '美加劳工节定在9月首个星期一，连休3天；巴西国庆独立日固定为9月7日（休1天）。',
    description: '标志着美加夏季假期的正式结束，全美学校开学、企业全员复工，Q4旺季采购全面打响。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！劳工节一过，欧美外贸迎来全年最黄金的【金九银十采购高峰期】！欧美客户全面开工，必须全力推进圣诞节前最后一波海运出货订单确认！'
  },
  {
    id: 'hol-0916',
    rule: { type: 'fixed', month: 9, day: 16 },
    name: '墨西哥独立日 (Mexican Independence Day)',
    nameEn: 'Mexican Independence Day',
    countries: ['墨西哥'],
    flag: '🇲🇽',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '墨西哥最重要的国庆法定假日，全国放假1天，常连周末形成长假。',
    description: '纪念1810年伊达尔戈神父发出“多洛雷斯呼声”敲响独立钟声。',
    salesAdvice: '拉美第二大经济体墨西哥的重要节日，可向墨西哥客户致以热情洋溢的国庆祝贺。'
  },
  {
    id: 'hol-0923',
    rule: { type: 'fixed', month: 9, day: 23 },
    name: '沙特阿拉伯国庆日 (Saudi National Day)',
    nameEn: 'Saudi National Day (Al-Yaom Al-Watany)',
    countries: ['沙特阿拉伯'],
    flag: '🇸🇦',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '沙特国定法定假日，全国放假1至2天，公共机构与公司全休。',
    description: '纪念1932年阿卜杜勒阿齐兹国王宣布统一沙特阿拉伯王国。',
    salesAdvice: '向沙特中东客户表达国庆问候，展现对其国家文化尊重，有助于加深大客户关系。'
  },

  // 10月
  {
    id: 'hol-1003',
    rule: { type: 'fixed', month: 10, day: 3 },
    name: '德国统一日 (German Unity Day)',
    nameEn: 'Day of German Unity',
    countries: ['德国'],
    flag: '🇩🇪',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '德国全国法定公共假日（唯一的国家法定国庆日），德国各联邦州全员放假1天。',
    description: '纪念1990年10月3日东西德正式宣告统一的历史性时刻。',
    salesAdvice: '德国作为欧洲最大经济体，当天所有企业停工休假。如有德国紧急项目需避开10月3日当天。'
  },
  {
    id: 'hol-1012',
    rule: { type: 'nthWeekday', month: 10, weekday: 1, nth: 2 },
    name: '哥伦布日 / 加拿大感恩节 / 西班牙国庆',
    nameEn: 'Columbus Day / Canadian Thanksgiving / Spain Day',
    countries: ['美国', '加拿大', '西班牙', '拉美多国'],
    flag: '🇨🇦',
    holidayDays: '3 天 (美加连休长周末)',
    holidayDetails: '每年10月第2个周一：美国哥伦布日（原住民日）休1天；加拿大感恩节休3天连周末；西班牙国庆日固定为10月12日。',
    description: '北美与西班牙语世界的重要公休假日。',
    salesAdvice: '加拿大感恩节全家团聚吃火鸡，不办公；美国部分州及金融机构休假。'
  },
  {
    id: 'hol-1031',
    rule: { type: 'fixed', month: 10, day: 31 },
    name: '万圣节前夜 (Halloween)',
    nameEn: 'Halloween',
    countries: ['美国', '英国', '加拿大', '欧洲大部分国家'],
    flag: '🎃',
    holidayDays: '不放假 (消费狂欢与促销)',
    holidayDetails: '非公共法定假期，企业正常上班，但为西方民间极具热度的商业促销狂欢。',
    description: '孩子们穿上化装服挨家挨户讨糖（Trick-or-treat），南瓜灯装饰大街小巷。',
    salesAdvice: '可用于日常跟进破冰话题，向欧美客户互致“Happy Halloween”节日祝福。'
  },

  // 11月
  {
    id: 'hol-1101',
    rule: { type: 'fixed', month: 11, day: 1 },
    name: '万圣节诸圣节 (All Saints\' Day)',
    nameEn: 'All Saints\' Day',
    countries: ['法国', '意大利', '西班牙', '波兰', '葡萄牙', '德国部分州', '天主教国家'],
    flag: '🕯️',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '天主教与基督教传统重要宗教节日。法国、意大利、西班牙、波兰等国全国法定放假1天。',
    description: '缅怀已故圣徒与亲人的庄严节日，类似西方的清明节。',
    salesAdvice: '南欧及东欧天主教国家当天不上班，商务沟通顺延至11月2日之后。'
  },
  {
    id: 'hol-1111',
    rule: { type: 'fixed', month: 11, day: 11 },
    name: '退伍军人节 (Veterans Day) / 一战停战纪念日',
    nameEn: 'Veterans Day / Remembrance Day',
    countries: ['美国', '法国', '英国(纪念日)', '加拿大', '澳大利亚'],
    flag: '🎖️',
    holidayDays: '1 ~ 3 天',
    holidayDetails: '美国联邦法定假日，放假1天（银行、政府停业）；英法加等国举行佩戴虞美人花红花悼念仪式。',
    description: '纪念一战停战及向所有服役退伍军人致敬的严肃纪念日。',
    salesAdvice: '美国联邦假期，政府机构及部分商业客户休假。'
  },
  {
    id: 'hol-1126',
    rule: { type: 'nthWeekday', month: 11, weekday: 4, nth: 4 },
    name: '美国感恩节 & 黑色星期五 (Thanksgiving & Black Friday)',
    nameEn: 'Thanksgiving & Black Friday',
    countries: ['美国'],
    flag: '🦃',
    holidayDays: '4 天 (周四至周日 4天全休超长连休)',
    holidayDetails: '美国全年最重要的家庭团聚与购物大假！每年11月第四个星期四。周四感恩节 + 周五黑五 + 周末，全美企事业单位几乎100%全休4天连假！',
    description: '合家团聚享用烤火鸡与南瓜派，感谢一年的收获。紧随其后的“黑色星期五”与“网购星期一”为全球最疯狂的零售采购狂欢。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！感恩节周三下午开始美国客户就陆续离开办公室。感恩节期间【严禁任何催单】，务必提前在周二前把急办事项处理完毕。可在感恩节前夕发一封情真意切的感谢合作信，极大促进买家忠诚度！'
  },

  // 12月
  {
    id: 'hol-1202',
    rule: { type: 'fixed', month: 12, day: 2 },
    name: '阿联酋国庆日 (UAE National Day)',
    nameEn: 'UAE National Day',
    countries: ['阿联酋 (迪拜/阿布扎比)'],
    flag: '🇦🇪',
    holidayDays: '2 ~ 4 天 (连休小黄金周)',
    holidayDetails: '阿联酋全国法定公共假期。12月2日与3日官方放假2天，通常连同殉道者日和周末连休3-4天。',
    description: '纪念1971年阿拉伯联合酋长国正式建国联合。',
    salesAdvice: '中东重要贸易枢纽迪拜和阿布扎比全员休假，货物进出口与转口报关暂停。'
  },
  {
    id: 'hol-1225',
    rule: { type: 'fixed', month: 12, day: 25 },
    name: '圣诞节与节礼日 (Christmas & Boxing Day)',
    nameEn: 'Christmas Day & Boxing Day',
    countries: ['美国', '英国', '德国', '法国', '澳大利亚', '加拿大', '巴西', '欧洲', '美洲', '全球西方国家'],
    flag: '🎄',
    holidayDays: '7 ~ 14 天 (跨年超长大假)',
    holidayDetails: '西方国家全年规模最大、停工最彻底的超级长假！12月24日平安夜下午起停工，12月25日圣诞节，12月26日节礼日（Boxing Day），大部分企业会一直连休到元旦后（1月2日或3日）！',
    description: '基督教纪念耶稣诞生的核心节日，全家团聚、拆礼物、互道祝福，西方社会最重要的团聚时刻。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！【极其关键的外贸节点】：1. 12月中旬前必须完成年前货款清收与明年Q1意向确认；2. 12月20日之后欧美外贸基本全线停摆，切勿催单，应发送精心准备的圣诞祝福与电子贺卡；3. 提前通知客户中国春节放假停工时间，引导客户在圣诞节前提前下好明年初春的生产订单！'
  },

  // 中国春节（农历，按年查表）
  {
    id: 'hol-cny',
    rule: { type: 'lunarTable', table: CHINESE_NEW_YEAR_TABLE },
    name: '中国农历新年 (Chinese New Year)',
    nameEn: 'Chinese New Year',
    countries: ['中国', '新加坡', '马来西亚', '印度尼西亚(华人社群)', '文莱', '菲律宾(部分)'],
    flag: '🧧',
    holidayDays: '3 ~ 7 天 (中国法定假期+调休，工厂实际停工2-4周)',
    holidayDetails: '农历正月初一，公历日期每年在1月21日至2月20日之间变动。中国工厂、港口与海关全面停工（通常含调休共7天法定假，实际停工可达2-4周）；新加坡、马来西亚等国放假1-3天。',
    description: '农历新年，华人世界最隆重的传统节日，也是全球供应链上半年最重要的停工窗口。',
    salesAdvice: '重要等级 ⭐⭐⭐⭐⭐！中国供应商春节期间全面停工（产线、验货、报关均暂停）。务必在节前1个月向海外客户公布停工时间表，提前锁定订单与产能；节后首周是海外买家集中抢单期，需提前备好人手与报价。'
  }
];

/**
 * 获取指定年份的全部节日（日期已按该年动态解析）。
 * 返回字段：原节日信息 + year/month/day/dateStr/floating/dateNote
 */
export function getHolidaysForYear(year) {
  const list = [];
  for (const h of GLOBAL_HOLIDAYS) {
    const d = resolveRule(h.rule, year);
    if (!d) continue;
    const floating = h.rule.type !== 'fixed';
    list.push({
      ...h,
      year,
      month: d.month,
      day: d.day,
      dateStr: `${pad2(d.month)}-${pad2(d.day)}`,
      floating,
      approximate: !!d.approximate,
      dateNote: floating
        ? `${year}年为${d.month}月${d.day}日（每年变动${d.approximate ? '，推算值' : ''}）`
        : `每年${d.month}月${d.day}日`
    });
  }
  return list.sort((a, b) => (a.month * 100 + a.day) - (b.month * 100 + b.day));
}

export const MONTH_NAMES = [
  '1月 Jan', '2月 Feb', '3月 Mar', '4月 Apr', '5月 May', '6月 Jun',
  '7月 Jul', '8月 Aug', '9月 Sep', '10月 Oct', '11月 Nov', '12月 Dec'
];
