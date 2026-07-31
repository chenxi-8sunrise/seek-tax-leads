import type {
  AnnualReportRecord,
  BidRecord,
  BusinessAnomaly,
  ContactRecord,
  Enterprise,
  IntellectualPropertyRecord,
  SegmentKey,
  TaxAnomaly,
} from "../types";
import { verifiedSeeds } from "./verifiedSeeds";

const districts = [
  "天河区",
  "越秀区",
  "海珠区",
  "荔湾区",
  "白云区",
  "黄埔区",
  "番禺区",
  "花都区",
  "南沙区",
  "从化区",
  "增城区",
];

const industries = [
  "批发和零售业",
  "软件和信息技术服务业",
  "商务服务业",
  "科技推广和应用服务业",
  "建筑装饰和其他建筑业",
  "餐饮业",
  "医药制造业",
  "文化艺术业",
  "物流与供应链",
  "专业技术服务业",
  "通用设备制造业",
  "居民服务业",
];

const prefixes = [
  "晨晖",
  "穗联",
  "南粤",
  "云启",
  "恒泽",
  "嘉禾",
  "瑞诚",
  "新岭",
  "融创",
  "明远",
  "德聚",
  "星瀚",
  "广盈",
  "启辰",
  "华栩",
  "博润",
  "朗川",
  "臻合",
  "众诚",
  "粤兴",
];

const suffixes = [
  "科技",
  "贸易",
  "供应链",
  "企业管理",
  "电子商务",
  "信息咨询",
  "智能制造",
  "文化传播",
  "生物科技",
  "工程服务",
  "餐饮管理",
  "商贸",
];

const demoSource = {
  label: "曦客 SEEK 规则生成器",
  url: "#about",
  collectedAt: "2026-07-29",
  note: "虚构企业及财税事件，仅用于产品功能演示。",
};

function mulberry32(seed: number) {
  return () => {
    let value = (seed += 0x6d2b79f5);
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function randomDate(random: () => number, fromYear: number, toYear: number) {
  const year = fromYear + Math.floor(random() * (toYear - fromYear + 1));
  const month = 1 + Math.floor(random() * 12);
  const day = 1 + Math.floor(random() * 28);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function buildContacts(index: number, random: () => number): ContactRecord[] {
  if (random() < 0.28) return [];
  const high = random() < 0.19;
  const medium = !high && random() < 0.52;
  const score = high ? 88 + Math.floor(random() * 10) : medium ? 68 + Math.floor(random() * 16) : 45 + Math.floor(random() * 19);
  const tail = String(1000 + ((index * 7919) % 8999));
  const mobile = `1${pick(["38", "39", "86", "89", "33"], random)}****${tail}`;
  const role = high ? pick(["法定代表人", "企业负责人", "总经理"], random) : pick(["业务负责人", "行政联系人", "公开联系人"], random);
  return [
    {
      id: `contact-${index}-1`,
      type: "手机",
      maskedValue: mobile,
      personName: `${pick(["陈", "林", "黄", "张", "李", "王", "周", "吴"], random)}**`,
      role,
      confidence: high ? "高" : medium ? "中" : "低",
      score,
      verified: high,
      sourceCount: high ? 3 : medium ? 2 : 1,
      lastVerifiedAt: randomDate(random, 2025, 2026),
      sources: [
        {
          ...demoSource,
          label: "演示业务联系来源",
          note: "模拟脱敏联系方式，不对应真实自然人。",
        },
      ],
    },
  ];
}

function buildBusinessAnomalies(index: number, random: () => number, enabled: boolean): BusinessAnomaly[] {
  if (!enabled) return [];
  return [
    {
      id: `business-${index}`,
      reason: pick(["地址异常", "年报缺失", "工商异常"], random),
      listedAt: randomDate(random, 2025, 2026),
      status: "待处理",
      authority: `${pick(districts, random)}市场监督管理局`,
    },
  ];
}

function buildTaxAnomalies(index: number, random: () => number, enabled: boolean): TaxAnomaly[] {
  if (!enabled) return [];
  const type = pick(["税务非正常户", "欠税公告", "重大税收违法", "税务行政处罚"] as const, random);
  return [
    {
      id: `tax-${index}`,
      type,
      occurredAt: randomDate(random, 2025, 2026),
      status: "待核验",
      summary: `${type}公开信号，建议联系前复核最新处理状态。`,
    },
  ];
}

function buildAnnualReports(random: () => number, annualSegment: boolean): AnnualReportRecord[] {
  const currentStatus: AnnualReportRecord["status"] = annualSegment
    ? pick(["未申报", "申报滞后", "数据异常"] as const, random)
    : "已申报";
  return [2025, 2024, 2023].map((year, position) => ({
    year,
    status: position === 0 ? currentStatus : "已申报",
    submittedAt: position === 0 && currentStatus !== "已申报" ? undefined : `${year + 1}-05-${String(10 + position).padStart(2, "0")}`,
  }));
}

function buildIp(index: number, random: () => number): IntellectualPropertyRecord[] {
  const count = Math.floor(random() * 4);
  return Array.from({ length: count }, (_, position) => {
    const category: IntellectualPropertyRecord["category"] = pick(["商标", "专利", "软件著作权"] as const, random);
    return {
      id: `ip-${index}-${position}`,
      category,
      name: `${pick(prefixes, random)}${category === "商标" ? "品牌" : category === "专利" ? "业务处理方法" : "企业服务平台"}${position + 1}`,
      registrationNo: `DEMO-IP-${index}-${position + 1}`,
      status: pick(["有效", "审查中", "已登记"], random),
      filedAt: randomDate(random, 2021, 2026),
    };
  });
}

function buildBids(index: number, random: () => number): BidRecord[] {
  const count = Math.floor(random() * 3);
  return Array.from({ length: count }, (_, position) => ({
    id: `bid-${index}-${position}`,
    title: `${pick(districts, random)}${pick(["数字化服务", "园区运营", "设备采购", "咨询服务"], random)}项目`,
    type: pick(["中标", "招标", "采购"], random),
    role: pick(["招标方", "中标方", "参与方"], random),
    amount: `${20 + Math.floor(random() * 480)}万元`,
    region: "广州市",
    publishedAt: randomDate(random, 2024, 2026),
    sourceLabel: "演示公告",
  }));
}

function deriveSegments(index: number): SegmentKey[] {
  const segments: SegmentKey[] = [];
  if (index % 4 === 0 || index % 11 === 0) segments.push("bookkeeping");
  if (index % 4 === 1 || index % 13 === 0) segments.push("business-anomaly");
  if (index % 4 === 2 || index % 17 === 0) segments.push("tax-anomaly");
  if (index % 4 === 3 || index % 19 === 0) segments.push("annual-report");
  return segments;
}

function createDemoEnterprise(index: number): Enterprise {
  const random = mulberry32(20260729 + index * 13);
  const segments = deriveSegments(index);
  const district = pick(districts, random);
  const industry = pick(industries, random);
  const establishedAt = segments.includes("bookkeeping")
    ? randomDate(random, 2025, 2026)
    : randomDate(random, 2003, 2024);
  const businessAnomalies = buildBusinessAnomalies(index, random, segments.includes("business-anomaly"));
  const taxAnomalies = buildTaxAnomalies(index, random, segments.includes("tax-anomaly"));
  const annualReports = buildAnnualReports(random, segments.includes("annual-report"));
  const prefix = pick(prefixes, random);
  const suffix = pick(suffixes, random);
  const companyType = index % 12 === 0 ? "个体户" : "企业";
  const name =
    companyType === "个体户"
      ? `广州市${district.replace("区", "")}${prefix}${suffix}经营部（个体工商户）`
      : `广州${prefix}${suffix}有限公司`;
  const contacts = buildContacts(index, random);
  const reasons: Enterprise["segmentReasons"] = {};
  if (segments.includes("bookkeeping")) {
    reasons.bookkeeping = [`成立时间较短（${establishedAt}）`, random() > 0.5 ? "未发现财务岗位招聘" : "存在代理记账需求信号"];
  }
  if (segments.includes("business-anomaly")) {
    reasons["business-anomaly"] = [`${businessAnomalies[0].reason}`, `当前待处理异常1条`];
  }
  if (segments.includes("tax-anomaly")) {
    reasons["tax-anomaly"] = [`${taxAnomalies[0].type}`, `发生日期：${taxAnomalies[0].occurredAt}`];
  }
  if (segments.includes("annual-report")) {
    reasons["annual-report"] = [`2025年度${annualReports[0].status}`, "建议联系前复核最新申报状态"];
  }

  return {
    id: `demo-${String(index).padStart(5, "0")}`,
    name,
    shortName: prefix.slice(0, 2),
    origin: "demo",
    dataNotice: "虚构演示企业，不对应真实经营主体。",
    unifiedCode: `DEMO914401${String(index).padStart(10, "0")}`,
    legalPerson: `${pick(["陈", "林", "黄", "张", "李", "王", "周", "吴"], random)}${pick(["志远", "嘉宁", "子涵", "博文", "雨晨", "思齐"], random)}`,
    establishedAt,
    registeredCapital: `${10 + Math.floor(random() * 990)}万元人民币`,
    annualRevenue: pick(["50万-100万", "100万-500万", "500万-1000万", "1000万-5000万"], random),
    district,
    address: `广州市${district}${pick(["科韵路", "黄埔大道", "新港中路", "环市东路", "汉溪大道", "云城西路"], random)}${10 + Math.floor(random() * 888)}号`,
    industry,
    companyType,
    status: "存续",
    employeeRange: pick(["1-50人", "50-99人", "100-499人", "500人以上"], random),
    taxQualification: pick(["一般纳税人", "小规模纳税人", "疑似小规模纳税人"], random),
    hasFinanceHiring: random() > 0.62,
    financeHiringAt: randomDate(random, 2024, 2026),
    riskLevel: businessAnomalies.length || taxAnomalies.length ? pick(["中", "高"], random) : "低",
    tags: [contacts.length ? "有联系方式" : "待补充联系方式", segments.length > 1 ? "多重商机" : "精准客群"],
    segments,
    segmentReasons: reasons,
    contacts,
    businessAnomalies,
    taxAnomalies,
    annualReports,
    shareholders: [
      { name: `${pick(["陈", "林", "黄", "张"], random)}**`, role: "自然人股东", share: `${51 + Math.floor(random() * 40)}%` },
    ],
    keyPeople: [
      { name: `${pick(["李", "王", "周", "吴"], random)}**`, role: "监事" },
      { name: `${pick(["陈", "林", "黄", "张"], random)}**`, role: "执行董事兼经理" },
    ],
    investments: random() > 0.65 ? [{ name: `广州${pick(prefixes, random)}投资有限公司`, role: "对外投资", share: "100%" }] : [],
    branches: random() > 0.78 ? [{ name: `${name}第一分公司`, role: "分支机构" }] : [],
    intellectualProperties: buildIp(index, random),
    bids: buildBids(index, random),
    description: `该企业为曦客 SEEK 生成的财税拓客演示样例，用于展示企业筛选、商机判断、详情查看与数据脱敏流程。`,
    source: demoSource,
    updatedAt: randomDate(random, 2025, 2026),
  };
}

function createVerifiedEnterprise(index: number): Enterprise {
  const seed = verifiedSeeds[index];
  return {
    id: `real-${String(index + 1).padStart(3, "0")}`,
    name: seed.name,
    shortName: seed.name.replace(/[（(].*$/, "").replace(/广州|广东|有限公司|股份|集团|市/g, "").slice(0, 2) || "企",
    origin: "verified-public",
    dataNotice: "企业主体名称来自政府公开名单；未披露字段不作推测。",
    unifiedCode: seed.unifiedCode,
    district: "广州市",
    industry: "暂未分类",
    companyType: "企业",
    status: "待核验",
    riskLevel: "待核验",
    tags: [...(seed.tags ?? []), "真实企业"],
    segments: [],
    segmentReasons: {},
    contacts: [],
    businessAnomalies: [],
    taxAnomalies: [],
    annualReports: [],
    shareholders: [],
    keyPeople: [],
    investments: [],
    branches: [],
    intellectualProperties: [],
    bids: [],
    source: seed.source,
    updatedAt: seed.source.collectedAt,
  };
}

let cachedEnterprises: Enterprise[] | null = null;

export function generateEnterprises(): Enterprise[] {
  if (cachedEnterprises) return cachedEnterprises;
  const verified = verifiedSeeds.map((_, index) => createVerifiedEnterprise(index));
  const demos = Array.from({ length: 10_000 - verified.length }, (_, index) => createDemoEnterprise(index + 1));
  cachedEnterprises = [...verified, ...demos];
  return cachedEnterprises;
}

export const segmentMeta: Record<
  SegmentKey,
  { title: string; subtitle: string; accent: string; description: string }
> = {
  bookkeeping: {
    title: "代理记账新开",
    subtitle: "捕捉新设企业的首个财税服务窗口",
    accent: "#b88738",
    description: "聚焦新成立、尚未自建财务团队且存在记账报税需求的企业。",
  },
  "business-anomaly": {
    title: "经营异常解除",
    subtitle: "定位待处理工商异常的企业",
    accent: "#a35c3d",
    description: "根据地址异常、年报缺失及工商异常等公开信号发现服务机会。",
  },
  "tax-anomaly": {
    title: "税务异常解除",
    subtitle: "识别需要税务恢复与合规服务的企业",
    accent: "#8c4b42",
    description: "聚合税务非正常户、欠税公告、税务处罚等演示信号。",
  },
  "annual-report": {
    title: "年报客群",
    subtitle: "发现年报未报、滞后和数据异常企业",
    accent: "#6f7650",
    description: "按申报状态与年度定位年报代办和异常处理需求。",
  },
};

export const guangzhouDistricts = districts;
export const industryOptions = industries;
