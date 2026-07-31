import type { Enterprise } from "../types";

function escapeCell(value: string | number | undefined) {
  const content = value == null ? "" : String(value);
  return `"${content.replace(/"/g, '""')}"`;
}

export function buildCsv(enterprises: Enterprise[]) {
  const headers = [
    "企业名称",
    "数据类型",
    "统一社会信用代码",
    "法定代表人",
    "成立时间",
    "所在区域",
    "所属行业",
    "企业状态",
    "税务资质",
    "公开联系方式（脱敏）",
    "联系方式可信度",
    "数据来源",
    "更新时间",
  ];
  const rows = enterprises.map((enterprise) => {
    const bestContact = [...enterprise.contacts].sort((a, b) => b.score - a.score)[0];
    return [
      enterprise.name,
      enterprise.origin === "verified-public" ? "真实公开主体" : "演示数据",
      enterprise.unifiedCode,
      enterprise.legalPerson,
      enterprise.establishedAt,
      enterprise.district,
      enterprise.industry,
      enterprise.status,
      enterprise.taxQualification,
      bestContact?.maskedValue,
      bestContact?.confidence,
      enterprise.source.label,
      enterprise.updatedAt,
    ];
  });
  return `\uFEFF${[headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n")}`;
}

export function downloadCsv(csv: string, fileName: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
