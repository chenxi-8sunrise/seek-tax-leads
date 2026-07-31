import { describe, expect, it } from "vitest";
import { generateEnterprises } from "./generateData";
import { defaultFilters, matchesEnterprise } from "../lib/filters";

describe("企业演示数据", () => {
  const enterprises = generateEnterprises();
  const verified = enterprises.filter((item) => item.origin === "verified-public");
  const demos = enterprises.filter((item) => item.origin === "demo");

  it("固定生成 10,000 家企业，其中 100 家为可核验真实主体", () => {
    expect(enterprises).toHaveLength(10_000);
    expect(verified).toHaveLength(100);
    expect(demos).toHaveLength(9_900);
  });

  it("真实主体不附加未经来源证明的商机、负面事件或联系方式", () => {
    verified.forEach((enterprise) => {
      expect(enterprise.status).toBe("待核验");
      expect(enterprise.riskLevel).toBe("待核验");
      expect(enterprise.segments).toHaveLength(0);
      expect(enterprise.contacts).toHaveLength(0);
      expect(enterprise.businessAnomalies).toHaveLength(0);
      expect(enterprise.taxAnomalies).toHaveLength(0);
      expect(enterprise.annualReports).toHaveLength(0);
    });
  });

  it("四个财税客群均有足量演示命中企业", () => {
    for (const segment of [
      "bookkeeping",
      "business-anomaly",
      "tax-anomaly",
      "annual-report",
    ] as const) {
      expect(demos.filter((enterprise) => enterprise.segments.includes(segment)).length).toBeGreaterThan(500);
    }
  });

  it("公开展示的手机号保持脱敏", () => {
    const fullMobileNumber = /(?<!\d)1[3-9]\d{9}(?!\d)/;
    demos.flatMap((enterprise) => enterprise.contacts).forEach((contact) => {
      expect(contact.maskedValue).not.toMatch(fullMobileNumber);
    });
  });
});

describe("高级筛选逻辑", () => {
  const enterprise = generateEnterprises().find(
    (item) => item.origin === "demo" && item.segments.includes("bookkeeping"),
  );

  it("支持所有条件与任一条件两种组合", () => {
    expect(enterprise).toBeDefined();
    if (!enterprise) return;
    const filters = {
      ...defaultFilters,
      keyword: enterprise.name,
      districts: ["不存在的地区"],
    };
    expect(matchesEnterprise(enterprise, filters, "bookkeeping", "all")).toBe(false);
    expect(matchesEnterprise(enterprise, filters, "bookkeeping", "any")).toBe(true);
  });

  it("仅真实主体开关不会让演示企业通过", () => {
    expect(enterprise).toBeDefined();
    if (!enterprise) return;
    expect(
      matchesEnterprise(
        enterprise,
        { ...defaultFilters, excludeDemo: true },
        undefined,
        "all",
      ),
    ).toBe(false);
  });
});
