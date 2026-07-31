export type SegmentKey =
  | "bookkeeping"
  | "business-anomaly"
  | "tax-anomaly"
  | "annual-report";

export type DataOrigin = "verified-public" | "demo";

export type ConfidenceLevel = "高" | "中" | "低" | "待核验";

export interface SourceEvidence {
  label: string;
  url: string;
  publishedAt?: string;
  collectedAt: string;
  note?: string;
}

export interface ContactRecord {
  id: string;
  type: "手机" | "固话" | "邮箱";
  maskedValue: string;
  privateValue?: string;
  personName?: string;
  role?: string;
  confidence: ConfidenceLevel;
  score: number;
  verified: boolean;
  sourceCount: number;
  lastVerifiedAt: string;
  sources: SourceEvidence[];
}

export interface BusinessAnomaly {
  id: string;
  reason: "地址异常" | "年报缺失" | "工商异常";
  listedAt: string;
  status: "待处理" | "已移出";
  authority: string;
  source?: SourceEvidence;
}

export interface TaxAnomaly {
  id: string;
  type: "税务非正常户" | "欠税公告" | "重大税收违法" | "税务行政处罚";
  occurredAt: string;
  status: "待核验" | "处理中" | "已处理";
  summary: string;
  source?: SourceEvidence;
}

export interface AnnualReportRecord {
  year: number;
  status: "已申报" | "未申报" | "申报滞后" | "数据异常";
  submittedAt?: string;
  source?: SourceEvidence;
}

export interface IntellectualPropertyRecord {
  id: string;
  category: "商标" | "专利" | "软件著作权";
  name: string;
  registrationNo: string;
  status: string;
  filedAt: string;
}

export interface BidRecord {
  id: string;
  title: string;
  type: "中标" | "招标" | "采购";
  role: "招标方" | "中标方" | "参与方";
  amount?: string;
  region: string;
  publishedAt: string;
  sourceLabel: string;
}

export interface RelatedEntityRecord {
  name: string;
  role: string;
  share?: string;
}

export interface Enterprise {
  id: string;
  name: string;
  shortName: string;
  origin: DataOrigin;
  dataNotice: string;
  unifiedCode?: string;
  legalPerson?: string;
  establishedAt?: string;
  registeredCapital?: string;
  annualRevenue?: string;
  district: string;
  address?: string;
  industry: string;
  companyType: "企业" | "个体户";
  status: "存续" | "在业" | "注销" | "吊销" | "待核验";
  employeeRange?: string;
  taxQualification?: "一般纳税人" | "小规模纳税人" | "疑似小规模纳税人" | "其他";
  hasFinanceHiring?: boolean;
  financeHiringAt?: string;
  riskLevel: "低" | "中" | "高" | "待核验";
  tags: string[];
  segments: SegmentKey[];
  segmentReasons: Partial<Record<SegmentKey, string[]>>;
  contacts: ContactRecord[];
  businessAnomalies: BusinessAnomaly[];
  taxAnomalies: TaxAnomaly[];
  annualReports: AnnualReportRecord[];
  shareholders: RelatedEntityRecord[];
  keyPeople: RelatedEntityRecord[];
  investments: RelatedEntityRecord[];
  branches: RelatedEntityRecord[];
  intellectualProperties: IntellectualPropertyRecord[];
  bids: BidRecord[];
  description?: string;
  source: SourceEvidence;
  updatedAt: string;
}

export interface EnterpriseFilters {
  keyword: string;
  districts: string[];
  industries: string[];
  companyTypes: Array<Enterprise["companyType"]>;
  statuses: Array<Enterprise["status"]>;
  taxQualifications: NonNullable<Enterprise["taxQualification"]>[];
  contactConfidence: "全部" | "高可信" | "有联系方式" | "无联系方式";
  establishedRange: "全部" | "近半年" | "近1年" | "近3年" | "近5年";
  eventRange: "全部" | "近1个月" | "近3个月" | "近半年" | "近1年";
  riskLevel: "全部" | Enterprise["riskLevel"];
  financeHiring: "全部" | "未招聘财务岗位" | "有招聘财务岗位";
  businessReasons: Array<BusinessAnomaly["reason"]>;
  taxAnomalyTypes: Array<TaxAnomaly["type"]>;
  annualReportStatuses: Array<AnnualReportRecord["status"]>;
  excludeDemo: boolean;
}

export interface SavedFilter {
  id: string;
  name: string;
  segment?: SegmentKey;
  logic: "all" | "any";
  filters: EnterpriseFilters;
  createdAt: string;
}

export interface CustomList {
  id: string;
  name: string;
  enterpriseIds: string[];
  createdAt: string;
}

export interface ExportRecord {
  id: string;
  fileName: string;
  count: number;
  createdAt: string;
  scope: string;
}

export type AppPage =
  | "dashboard"
  | "search"
  | "segment"
  | "favorites"
  | "lists"
  | "exports"
  | "about"
  | "detail";
