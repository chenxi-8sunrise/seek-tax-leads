import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clipboard,
  Copy,
  Filter,
  Layers3,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { guangzhouDistricts, industryOptions, segmentMeta } from "../data/generateData";
import { countActiveFilters } from "../lib/filters";
import type { EnterpriseFilters, SegmentKey } from "../types";

function toggleValue<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function ChoiceRow<T extends string>({
  label,
  values,
  value,
  onChange,
  allLabel = "全部",
}: {
  label: string;
  values: readonly T[];
  value: T | "全部";
  onChange: (value: T | "全部") => void;
  allLabel?: string;
}) {
  return (
    <div className="filter-row">
      <span className="filter-row__label">{label}</span>
      <div className="choice-group">
        <button type="button" className={value === "全部" ? "is-selected" : ""} onClick={() => onChange("全部")}>
          {allLabel}
        </button>
        {values.map((item) => (
          <button
            type="button"
            className={value === item ? "is-selected" : ""}
            key={item}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

function MultiChoiceRow<T extends string>({
  label,
  values,
  selected,
  onChange,
}: {
  label: string;
  values: readonly T[];
  selected: T[];
  onChange: (values: T[]) => void;
}) {
  return (
    <div className="filter-row">
      <span className="filter-row__label">{label}</span>
      <div className="choice-group choice-group--multi">
        <button type="button" className={!selected.length ? "is-selected" : ""} onClick={() => onChange([])}>
          全部
        </button>
        {values.map((item) => (
          <button
            type="button"
            className={selected.includes(item) ? "is-selected" : ""}
            key={item}
            onClick={() => onChange(toggleValue(selected, item))}
          >
            {selected.includes(item) && <Check size={13} />}
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FilterPanel({
  segment,
  filters,
  logic,
  onFiltersChange,
  onLogicChange,
  onApply,
  onSave,
  onCopy,
  onPaste,
}: {
  segment?: SegmentKey;
  filters: EnterpriseFilters;
  logic: "all" | "any";
  onFiltersChange: (filters: EnterpriseFilters) => void;
  onLogicChange: (logic: "all" | "any") => void;
  onApply: () => void;
  onSave: () => void;
  onCopy: () => void;
  onPaste: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const activeCount = countActiveFilters(filters);
  const meta = segment ? segmentMeta[segment] : undefined;
  const activeLabels = useMemo(() => {
    const labels: string[] = [];
    if (filters.keyword) labels.push(`关键词：${filters.keyword}`);
    labels.push(...filters.districts.map((item) => `地区：${item}`));
    labels.push(...filters.statuses.map((item) => `经营状态：${item}`));
    labels.push(...filters.businessReasons.map((item) => `异常原因：${item}`));
    labels.push(...filters.taxAnomalyTypes.map((item) => `税务类型：${item}`));
    labels.push(...filters.annualReportStatuses.map((item) => `年报：${item}`));
    if (filters.establishedRange !== "全部") labels.push(`成立时间：${filters.establishedRange}`);
    if (filters.eventRange !== "全部") labels.push(`事件时间：${filters.eventRange}`);
    if (filters.contactConfidence !== "全部") labels.push(`联系方式：${filters.contactConfidence}`);
    if (filters.riskLevel !== "全部") labels.push(`风险：${filters.riskLevel}`);
    if (filters.financeHiring !== "全部") labels.push(filters.financeHiring);
    if (filters.excludeDemo) labels.push("仅真实公开主体");
    return labels;
  }, [filters]);

  function update<K extends keyof EnterpriseFilters>(key: K, value: EnterpriseFilters[K]) {
    onFiltersChange({ ...filters, [key]: value });
  }

  return (
    <section className="filter-panel">
      <header className="filter-panel__header">
        <div className="filter-panel__title">
          <div className="filter-icon"><SlidersHorizontal size={20} /></div>
          <div>
            <h2>{meta ? `${meta.title} · 智能筛选` : "企业高级筛选"}</h2>
            <p>{meta?.description ?? "组合工商、财税、地区与联系方式条件，定位目标企业。"}</p>
          </div>
        </div>
        <button type="button" className="ghost-button" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "收起条件" : "展开条件"}
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </header>

      {expanded && (
        <div className="filter-panel__body">
          <div className="condition-logic">
            <span>企业需满足下列</span>
            <div>
              <button type="button" className={logic === "all" ? "is-selected" : ""} onClick={() => onLogicChange("all")}>
                所有条件
              </button>
              <button type="button" className={logic === "any" ? "is-selected" : ""} onClick={() => onLogicChange("any")}>
                任一条件
              </button>
            </div>
            <span className="condition-hint">
              <Layers3 size={15} />
              支持一层条件组合
            </span>
          </div>

          {segment === "business-anomaly" && (
            <>
              <MultiChoiceRow
                label="异常原因"
                values={["地址异常", "年报缺失", "工商异常"] as const}
                selected={filters.businessReasons}
                onChange={(value) => update("businessReasons", value)}
              />
              <ChoiceRow
                label="列入日期"
                values={["近1个月", "近3个月", "近半年", "近1年"] as const}
                value={filters.eventRange}
                onChange={(value) => update("eventRange", value)}
              />
            </>
          )}

          {segment === "tax-anomaly" && (
            <>
              <MultiChoiceRow
                label="税务类型"
                values={["税务非正常户", "欠税公告", "重大税收违法", "税务行政处罚"] as const}
                selected={filters.taxAnomalyTypes}
                onChange={(value) => update("taxAnomalyTypes", value)}
              />
              <ChoiceRow
                label="发生日期"
                values={["近1个月", "近3个月", "近半年", "近1年"] as const}
                value={filters.eventRange}
                onChange={(value) => update("eventRange", value)}
              />
            </>
          )}

          {segment === "annual-report" && (
            <MultiChoiceRow
              label="年报状态"
              values={["未申报", "申报滞后", "数据异常"] as const}
              selected={filters.annualReportStatuses}
              onChange={(value) => update("annualReportStatuses", value)}
            />
          )}

          <ChoiceRow
            label="成立时间"
            values={["近半年", "近1年", "近3年", "近5年"] as const}
            value={filters.establishedRange}
            onChange={(value) => update("establishedRange", value)}
          />

          {segment === "bookkeeping" && (
            <ChoiceRow
              label="财务招聘"
              values={["未招聘财务岗位", "有招聘财务岗位"] as const}
              value={filters.financeHiring}
              onChange={(value) => update("financeHiring", value)}
            />
          )}

          <MultiChoiceRow
            label="税务资质"
            values={["一般纳税人", "小规模纳税人", "疑似小规模纳税人", "其他"] as const}
            selected={filters.taxQualifications}
            onChange={(value) => update("taxQualifications", value)}
          />

          <MultiChoiceRow
            label="公司类型"
            values={["企业", "个体户"] as const}
            selected={filters.companyTypes}
            onChange={(value) => update("companyTypes", value)}
          />

          <MultiChoiceRow
            label="经营状态"
            values={["存续", "在业", "注销", "吊销", "待核验"] as const}
            selected={filters.statuses}
            onChange={(value) => update("statuses", value)}
          />

          <MultiChoiceRow
            label="注册地区"
            values={guangzhouDistricts}
            selected={filters.districts}
            onChange={(value) => update("districts", value)}
          />

          <div className="filter-row filter-row--inputs">
            <span className="filter-row__label">企业关键词</span>
            <label className="filter-keyword">
              <Search size={16} />
              <input
                value={filters.keyword}
                onChange={(event) => update("keyword", event.target.value)}
                placeholder="企业名称、法人、统一社会信用代码"
              />
            </label>
            <select
              aria-label="联系方式"
              value={filters.contactConfidence}
              onChange={(event) => update("contactConfidence", event.target.value as EnterpriseFilters["contactConfidence"])}
            >
              <option>全部</option>
              <option>高可信</option>
              <option>有联系方式</option>
              <option>无联系方式</option>
            </select>
            <select
              aria-label="风险等级"
              value={filters.riskLevel}
              onChange={(event) => update("riskLevel", event.target.value as EnterpriseFilters["riskLevel"])}
            >
              <option>全部</option>
              <option>低</option>
              <option>中</option>
              <option>高</option>
              <option>待核验</option>
            </select>
          </div>

          <MultiChoiceRow
            label="所属行业"
            values={industryOptions.slice(0, 8)}
            selected={filters.industries}
            onChange={(value) => update("industries", value)}
          />

          <div className="filter-row">
            <span className="filter-row__label">数据来源</span>
            <label className="switch-line">
              <button
                type="button"
                role="switch"
                aria-checked={filters.excludeDemo}
                className={`switch ${filters.excludeDemo ? "is-on" : ""}`}
                onClick={() => update("excludeDemo", !filters.excludeDemo)}
              >
                <i />
              </button>
              <span>仅显示可核验的真实公开主体</span>
            </label>
          </div>
        </div>
      )}

      <div className="filter-summary">
        <span>已选条件</span>
        <div className="filter-summary__chips">
          {activeLabels.length ? activeLabels.map((item) => <i key={item}>{item}</i>) : <em>暂未选择附加条件</em>}
        </div>
        {activeCount > 0 && (
          <button type="button" onClick={() => onFiltersChange({ ...filters, ...{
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
          } })}>
            清空
          </button>
        )}
      </div>

      <footer className="filter-panel__footer">
        <button type="button" className="primary-button" onClick={onApply}>
          <Filter size={17} />
          立即筛选
        </button>
        <button type="button" className="secondary-button" onClick={onSave}><Save size={16} />保存条件组</button>
        <button type="button" className="secondary-button" onClick={onCopy}><Copy size={16} />复制条件组</button>
        <button type="button" className="secondary-button" onClick={onPaste}><Clipboard size={16} />粘贴条件组</button>
        <span className="filter-panel__count">{activeCount} 个附加条件</span>
      </footer>
    </section>
  );
}
