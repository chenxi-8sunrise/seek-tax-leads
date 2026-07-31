import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpenCheck,
  Building2,
  FileClock,
  FileWarning,
  Lightbulb,
  Search,
  ShieldAlert,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { EnterpriseResults } from "../components/EnterpriseResults";
import { FilterPanel } from "../components/FilterPanel";
import { PageTitle } from "../components/Layout";
import { Modal } from "../components/Modal";
import { segmentMeta } from "../data/generateData";
import { defaultFilters, matchesEnterprise } from "../lib/filters";
import type { Enterprise, EnterpriseFilters, SavedFilter, SegmentKey } from "../types";

function createSegmentDefaults(segment?: SegmentKey): EnterpriseFilters {
  const filters = structuredClone(defaultFilters);
  if (segment === "bookkeeping") filters.establishedRange = "近1年";
  if (segment === "business-anomaly") filters.eventRange = "近半年";
  if (segment === "annual-report") filters.annualReportStatuses = ["未申报"];
  return filters;
}

function ScenarioHeader({
  segment,
  enterprises,
}: {
  segment: SegmentKey;
  enterprises: Enterprise[];
}) {
  const meta = segmentMeta[segment];
  const options = {
    bookkeeping: [
      { label: "新成立企业", value: enterprises.filter((item) => item.segments.includes(segment)).length, icon: Building2 },
      { label: "未招聘财务岗位", value: enterprises.filter((item) => item.segments.includes(segment) && !item.hasFinanceHiring).length, icon: WalletCards },
      { label: "含公开联系方式", value: enterprises.filter((item) => item.segments.includes(segment) && item.contacts.length).length, icon: Search },
    ],
    "business-anomaly": [
      { label: "地址异常", value: enterprises.filter((item) => item.businessAnomalies.some((event) => event.reason === "地址异常")).length, icon: AlertTriangle },
      { label: "年报缺失", value: enterprises.filter((item) => item.businessAnomalies.some((event) => event.reason === "年报缺失")).length, icon: FileWarning },
      { label: "工商异常", value: enterprises.filter((item) => item.businessAnomalies.some((event) => event.reason === "工商异常")).length, icon: ShieldAlert },
    ],
    "tax-anomaly": [
      { label: "税务非正常户", value: enterprises.filter((item) => item.taxAnomalies.some((event) => event.type === "税务非正常户")).length, icon: ShieldAlert },
      { label: "欠税公告", value: enterprises.filter((item) => item.taxAnomalies.some((event) => event.type === "欠税公告")).length, icon: FileClock },
      { label: "税务行政处罚", value: enterprises.filter((item) => item.taxAnomalies.some((event) => event.type === "税务行政处罚")).length, icon: AlertTriangle },
    ],
    "annual-report": [
      { label: "上年度未申报", value: enterprises.filter((item) => item.annualReports[0]?.status === "未申报").length, icon: FileWarning },
      { label: "最新申报滞后", value: enterprises.filter((item) => item.annualReports[0]?.status === "申报滞后").length, icon: FileClock },
      { label: "最新数据异常", value: enterprises.filter((item) => item.annualReports[0]?.status === "数据异常").length, icon: BookOpenCheck },
    ],
  }[segment];

  return (
    <section className="scenario-header" style={{ "--scenario-accent": meta.accent } as React.CSSProperties}>
      <div className="scenario-header__intro">
        <span><Sparkles size={14} />财税客群模型</span>
        <h2>{meta.title}</h2>
        <p>{meta.description}</p>
      </div>
      <div className="scenario-header__cards">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <article key={option.label}>
              <div><Icon size={18} /></div>
              <span>{option.label}</span>
              <strong>{option.value.toLocaleString()}</strong>
              <small>演示样本</small>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function ExplorePage({
  segment,
  initialQuery,
  enterprises,
  favorites,
  onToggleFavorite,
  onOpenEnterprise,
  onExport,
  onAddToList,
  savedFilters,
  onSaveFilter,
  onToast,
}: {
  segment?: SegmentKey;
  initialQuery?: string;
  enterprises: Enterprise[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenEnterprise: (id: string) => void;
  onExport: (enterprises: Enterprise[], scope: string) => void;
  onAddToList: (ids: string[]) => void;
  savedFilters: SavedFilter[];
  onSaveFilter: (filter: SavedFilter) => void;
  onToast: (message: string) => void;
}) {
  const [draft, setDraft] = useState<EnterpriseFilters>(() => {
    const filters = createSegmentDefaults(segment);
    if (initialQuery) filters.keyword = initialQuery;
    return filters;
  });
  const [applied, setApplied] = useState<EnterpriseFilters>(draft);
  const [logic, setLogic] = useState<"all" | "any">("all");
  const [saveOpen, setSaveOpen] = useState(false);
  const [filterName, setFilterName] = useState("");

  useEffect(() => {
    const next = createSegmentDefaults(segment);
    if (initialQuery) next.keyword = initialQuery;
    setDraft(next);
    setApplied(next);
  }, [segment, initialQuery]);

  const results = useMemo(
    () => enterprises.filter((enterprise) => matchesEnterprise(enterprise, applied, segment, logic)),
    [enterprises, applied, segment, logic],
  );

  async function copyFilters() {
    await navigator.clipboard.writeText(JSON.stringify({ filters: draft, logic }, null, 2));
    onToast("筛选条件已复制到剪贴板");
  }

  async function pasteFilters() {
    try {
      const content = await navigator.clipboard.readText();
      const parsed = JSON.parse(content) as { filters: EnterpriseFilters; logic?: "all" | "any" };
      if (!parsed.filters) throw new Error("missing filters");
      setDraft({ ...defaultFilters, ...parsed.filters });
      setLogic(parsed.logic ?? "all");
      onToast("筛选条件已粘贴，请点击立即筛选");
    } catch {
      onToast("剪贴板中没有可识别的筛选条件");
    }
  }

  function saveFilter() {
    const name = filterName.trim();
    if (!name) return;
    onSaveFilter({
      id: `filter-${Date.now()}`,
      name,
      segment,
      logic,
      filters: draft,
      createdAt: new Date().toISOString(),
    });
    setSaveOpen(false);
    setFilterName("");
    onToast("筛选条件组已保存");
  }

  return (
    <div className="page explore-page">
      <PageTitle
        eyebrow={segment ? "财税客群" : "拓客工具"}
        title={segment ? segmentMeta[segment].title : "企业高级查询"}
        description={segment ? segmentMeta[segment].subtitle : "通过一层条件组合，从10,000家企业样本中定位目标客户。"}
        actions={
          savedFilters.length > 0 ? (
            <select
              className="saved-filter-select"
              defaultValue=""
              onChange={(event) => {
                const selected = savedFilters.find((item) => item.id === event.target.value);
                if (selected) {
                  setDraft({ ...defaultFilters, ...selected.filters });
                  setApplied({ ...defaultFilters, ...selected.filters });
                  setLogic(selected.logic);
                  onToast(`已应用条件组：${selected.name}`);
                }
              }}
            >
              <option value="" disabled>载入已保存条件</option>
              {savedFilters.filter((item) => !item.segment || item.segment === segment).map((item) => (
                <option value={item.id} key={item.id}>{item.name}</option>
              ))}
            </select>
          ) : undefined
        }
      />

      {segment && <ScenarioHeader segment={segment} enterprises={enterprises} />}

      <div className="data-disclaimer">
        <Lightbulb size={17} />
        <span>
          <strong>数据说明：</strong>
          真实企业仅展示政府公开名单中可核验的主体信息；异常、年报及联系方式演示信号只关联虚构企业。
        </span>
      </div>

      <FilterPanel
        segment={segment}
        filters={draft}
        logic={logic}
        onFiltersChange={setDraft}
        onLogicChange={setLogic}
        onApply={() => {
          setApplied(structuredClone(draft));
          onToast(`筛选完成，找到${enterprises.filter((item) => matchesEnterprise(item, draft, segment, logic)).length.toLocaleString()}家企业`);
        }}
        onSave={() => setSaveOpen(true)}
        onCopy={() => void copyFilters()}
        onPaste={() => void pasteFilters()}
      />

      <EnterpriseResults
        enterprises={results}
        segment={segment}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        onOpenEnterprise={onOpenEnterprise}
        onExport={onExport}
        onAddToList={onAddToList}
      />

      {saveOpen && (
        <Modal
          title="保存筛选条件组"
          onClose={() => setSaveOpen(false)}
          footer={
            <>
              <button type="button" className="secondary-button" onClick={() => setSaveOpen(false)}>取消</button>
              <button type="button" className="primary-button" disabled={!filterName.trim()} onClick={saveFilter}>保存条件组</button>
            </>
          }
        >
          <label className="field">
            <span>条件组名称</span>
            <div className="input-shell">
              <input autoFocus value={filterName} onChange={(event) => setFilterName(event.target.value)} placeholder="例如：天河区高可信新设企业" />
            </div>
          </label>
          <p className="modal-note">将保存当前筛选条件与“{logic === "all" ? "所有条件" : "任一条件"}”逻辑。</p>
        </Modal>
      )}
    </div>
  );
}
