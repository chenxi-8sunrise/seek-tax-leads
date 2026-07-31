import type { Enterprise, EnterpriseFilters, SegmentKey } from "../types";

export const defaultFilters: EnterpriseFilters = {
  keyword: "",
  districts: [],
  industries: [],
  companyTypes: [],
  statuses: [],
  taxQualifications: [],
  contactConfidence: "全部",
  establishedRange: "全部",
  eventRange: "全部",
  riskLevel: "全部",
  financeHiring: "全部",
  businessReasons: [],
  taxAnomalyTypes: [],
  annualReportStatuses: [],
  excludeDemo: false,
};

function monthsBetween(date: string, now = new Date("2026-07-29T00:00:00")) {
  const established = new Date(`${date}T00:00:00`);
  return (now.getFullYear() - established.getFullYear()) * 12 + now.getMonth() - established.getMonth();
}

function matchesEstablished(enterprise: Enterprise, range: EnterpriseFilters["establishedRange"]) {
  if (range === "全部") return true;
  if (!enterprise.establishedAt) return false;
  const months = monthsBetween(enterprise.establishedAt);
  const limits: Record<Exclude<EnterpriseFilters["establishedRange"], "全部">, number> = {
    近半年: 6,
    近1年: 12,
    近3年: 36,
    近5年: 60,
  };
  return months >= 0 && months <= limits[range];
}

export function matchesEnterprise(
  enterprise: Enterprise,
  filters: EnterpriseFilters,
  segment?: SegmentKey,
  logic: "all" | "any" = "all",
) {
  if (segment && !enterprise.segments.includes(segment)) return false;

  const predicates: boolean[] = [];
  const keyword = filters.keyword.trim().toLowerCase();
  if (keyword) {
    predicates.push(
      [enterprise.name, enterprise.legalPerson, enterprise.unifiedCode, enterprise.industry]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );
  }
  if (filters.districts.length) predicates.push(filters.districts.includes(enterprise.district));
  if (filters.industries.length) predicates.push(filters.industries.includes(enterprise.industry));
  if (filters.companyTypes.length) predicates.push(filters.companyTypes.includes(enterprise.companyType));
  if (filters.statuses.length) predicates.push(filters.statuses.includes(enterprise.status));
  if (filters.taxQualifications.length) {
    predicates.push(Boolean(enterprise.taxQualification && filters.taxQualifications.includes(enterprise.taxQualification)));
  }
  if (filters.establishedRange !== "全部") predicates.push(matchesEstablished(enterprise, filters.establishedRange));
  if (filters.eventRange !== "全部") {
    const ranges = { 近1个月: 1, 近3个月: 3, 近半年: 6, 近1年: 12 };
    const dates = [
      ...enterprise.businessAnomalies.map((item) => item.listedAt),
      ...enterprise.taxAnomalies.map((item) => item.occurredAt),
    ];
    predicates.push(dates.some((date) => monthsBetween(date) <= ranges[filters.eventRange as keyof typeof ranges]));
  }
  if (filters.riskLevel !== "全部") predicates.push(enterprise.riskLevel === filters.riskLevel);
  if (filters.financeHiring === "未招聘财务岗位") predicates.push(enterprise.hasFinanceHiring === false);
  if (filters.financeHiring === "有招聘财务岗位") predicates.push(enterprise.hasFinanceHiring === true);
  if (filters.businessReasons.length) {
    predicates.push(enterprise.businessAnomalies.some((item) => filters.businessReasons.includes(item.reason)));
  }
  if (filters.taxAnomalyTypes.length) {
    predicates.push(enterprise.taxAnomalies.some((item) => filters.taxAnomalyTypes.includes(item.type)));
  }
  if (filters.annualReportStatuses.length) {
    predicates.push(enterprise.annualReports.some((item) => filters.annualReportStatuses.includes(item.status)));
  }
  if (filters.excludeDemo) predicates.push(enterprise.origin === "verified-public");

  if (filters.contactConfidence === "高可信") {
    predicates.push(enterprise.contacts.some((contact) => contact.confidence === "高"));
  } else if (filters.contactConfidence === "有联系方式") {
    predicates.push(enterprise.contacts.length > 0);
  } else if (filters.contactConfidence === "无联系方式") {
    predicates.push(enterprise.contacts.length === 0);
  }

  if (!predicates.length) return true;
  return logic === "all" ? predicates.every(Boolean) : predicates.some(Boolean);
}

export function countActiveFilters(filters: EnterpriseFilters) {
  return [
    filters.keyword.trim(),
    filters.districts.length,
    filters.industries.length,
    filters.companyTypes.length,
    filters.statuses.length,
    filters.taxQualifications.length,
    filters.contactConfidence !== "全部",
    filters.establishedRange !== "全部",
    filters.eventRange !== "全部",
    filters.riskLevel !== "全部",
    filters.financeHiring !== "全部",
    filters.businessReasons.length,
    filters.taxAnomalyTypes.length,
    filters.annualReportStatuses.length,
    filters.excludeDemo,
  ].filter(Boolean).length;
}
