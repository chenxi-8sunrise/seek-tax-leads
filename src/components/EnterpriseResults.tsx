import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Grid2X2,
  ListPlus,
  MapPin,
  Phone,
  Rows3,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from "lucide-react";
import type { Enterprise, SegmentKey } from "../types";

const PAGE_SIZE = 20;

function bestContact(enterprise: Enterprise) {
  return [...enterprise.contacts].sort((a, b) => b.score - a.score)[0];
}

export function EnterpriseResults({
  enterprises,
  segment,
  favorites,
  onToggleFavorite,
  onOpenEnterprise,
  onExport,
  onAddToList,
}: {
  enterprises: Enterprise[];
  segment?: SegmentKey;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenEnterprise: (id: string) => void;
  onExport: (enterprises: Enterprise[], scope: string) => void;
  onAddToList: (ids: string[]) => void;
}) {
  const [view, setView] = useState<"cards" | "table">("cards");
  const [sort, setSort] = useState("recommended");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const sorted = useMemo(() => {
    const items = [...enterprises];
    if (sort === "name") items.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
    if (sort === "newest") items.sort((a, b) => (b.establishedAt ?? "").localeCompare(a.establishedAt ?? ""));
    if (sort === "confidence") items.sort((a, b) => (bestContact(b)?.score ?? 0) - (bestContact(a)?.score ?? 0));
    if (sort === "recommended") {
      items.sort((a, b) => {
        if (a.origin !== b.origin) return a.origin === "verified-public" ? -1 : 1;
        return (bestContact(b)?.score ?? 0) - (bestContact(a)?.score ?? 0);
      });
    }
    return items;
  }, [enterprises, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const currentIds = current.map((item) => item.id);
  const allCurrentSelected = currentIds.length > 0 && currentIds.every((id) => selected.includes(id));

  useEffect(() => {
    setPage(1);
    setSelected([]);
  }, [enterprises]);

  function toggleSelected(id: string) {
    setSelected((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  }

  function toggleCurrentPage() {
    if (allCurrentSelected) {
      setSelected((items) => items.filter((id) => !currentIds.includes(id)));
    } else {
      setSelected((items) => Array.from(new Set([...items, ...currentIds])));
    }
  }

  function selectedEnterprises() {
    const selection = new Set(selected);
    return enterprises.filter((item) => selection.has(item.id));
  }

  return (
    <section className="results-panel">
      <header className="results-toolbar">
        <div className="results-toolbar__count">
          <p>找到企业 <strong>{enterprises.length.toLocaleString()}</strong> 家</p>
          <span>公开主体与演示企业已明确区分</span>
        </div>
        <div className="results-toolbar__actions">
          {selected.length > 0 && (
            <div className="selection-actions">
              <b>已选 {selected.length} 家</b>
              <button type="button" onClick={() => onAddToList(selected)}><ListPlus size={15} />加入名单</button>
              <button
                type="button"
                onClick={() => onExport(selectedEnterprises(), `已选${selected.length}家企业`)}
              >
                <Download size={15} />导出
              </button>
            </div>
          )}
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="排序">
            <option value="recommended">综合推荐</option>
            <option value="confidence">联系方式可信度</option>
            <option value="newest">成立时间从新到旧</option>
            <option value="name">企业名称</option>
          </select>
          <div className="view-switch">
            <button type="button" className={view === "cards" ? "is-active" : ""} onClick={() => setView("cards")}>
              <Grid2X2 size={16} />卡片
            </button>
            <button type="button" className={view === "table" ? "is-active" : ""} onClick={() => setView("table")}>
              <Rows3 size={16} />表格
            </button>
          </div>
          <button type="button" className="secondary-button" onClick={() => onExport(current, `第${page}页企业`)}>
            <FileSpreadsheet size={16} />导出本页
          </button>
        </div>
      </header>

      <div className="bulk-selector">
        <label>
          <input type="checkbox" checked={allCurrentSelected} onChange={toggleCurrentPage} />
          <span>勾选当前页 {current.length} 家企业</span>
        </label>
        <span>公开版导出文件仅包含脱敏联系方式</span>
      </div>

      {!enterprises.length ? (
        <div className="empty-state">
          <div><SlidersHorizontal size={30} /></div>
          <h3>没有找到符合条件的企业</h3>
          <p>减少筛选条件，或将“所有条件”切换为“任一条件”后重试。</p>
        </div>
      ) : view === "cards" ? (
        <div className="enterprise-cards">
          {current.map((enterprise) => {
            const contact = bestContact(enterprise);
            const reasons = segment ? enterprise.segmentReasons[segment] ?? [] : [];
            return (
              <article className={`enterprise-card ${enterprise.origin === "verified-public" ? "is-verified" : ""}`} key={enterprise.id}>
                <label className="enterprise-card__select" aria-label={`选择${enterprise.name}`}>
                  <input type="checkbox" checked={selected.includes(enterprise.id)} onChange={() => toggleSelected(enterprise.id)} />
                </label>
                <button type="button" className="company-avatar" onClick={() => onOpenEnterprise(enterprise.id)}>
                  {enterprise.shortName}
                </button>
                <div className="enterprise-card__content">
                  <div className="enterprise-card__headline">
                    <button type="button" onClick={() => onOpenEnterprise(enterprise.id)}>
                      <h3>{enterprise.name}</h3>
                    </button>
                    <div className="enterprise-card__badges">
                      <span className={enterprise.origin === "verified-public" ? "badge badge--verified" : "badge badge--demo"}>
                        {enterprise.origin === "verified-public" ? <ShieldCheck size={13} /> : <Sparkles size={13} />}
                        {enterprise.origin === "verified-public" ? "真实公开主体" : "演示数据"}
                      </span>
                      {contact && <span className="badge badge--contact"><Phone size={12} />{contact.confidence}可信</span>}
                      <span className="badge badge--status">{enterprise.status}</span>
                    </div>
                  </div>

                  <div className="enterprise-card__facts">
                    <span><UserRound size={14} />法人：{enterprise.legalPerson ?? "公开来源未披露"}</span>
                    <span><CalendarDays size={14} />成立：{enterprise.establishedAt ?? "公开来源未披露"}</span>
                    <span><Building2 size={14} />{enterprise.companyType} · {enterprise.employeeRange ?? "规模待核验"}</span>
                    <span><MapPin size={14} />{enterprise.district}</span>
                  </div>

                  <div className="enterprise-card__meta">
                    <div><span>注册资本</span><strong>{enterprise.registeredCapital ?? "待核验"}</strong></div>
                    <div><span>所属行业</span><strong>{enterprise.industry}</strong></div>
                    <div><span>税务资质</span><strong>{enterprise.taxQualification ?? "暂无可靠公开数据"}</strong></div>
                    <div><span>联系方式</span><strong>{contact?.maskedValue ?? "暂无可靠公开数据"}</strong></div>
                  </div>

                  {reasons.length > 0 ? (
                    <div className="hit-reasons">
                      <b>命中依据</b>
                      {reasons.map((reason) => <span key={reason}>{reason}</span>)}
                    </div>
                  ) : (
                    <div className="source-line">
                      <ShieldCheck size={14} />
                      <span>{enterprise.source.label}</span>
                    </div>
                  )}
                </div>
                <div className="enterprise-card__side">
                  <button
                    type="button"
                    className={`favorite-button ${favorites.includes(enterprise.id) ? "is-active" : ""}`}
                    onClick={() => onToggleFavorite(enterprise.id)}
                  >
                    <Bookmark size={17} fill={favorites.includes(enterprise.id) ? "currentColor" : "none"} />
                    {favorites.includes(enterprise.id) ? "已收藏" : "收藏"}
                  </button>
                  <button type="button" className="detail-button" onClick={() => onOpenEnterprise(enterprise.id)}>
                    查看详情<ExternalLink size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="table-shell">
          <table className="data-table enterprise-table">
            <thead>
              <tr>
                <th><input type="checkbox" checked={allCurrentSelected} onChange={toggleCurrentPage} /></th>
                <th>企业名称</th>
                <th>地区 / 行业</th>
                <th>成立时间</th>
                <th>税务资质</th>
                <th>联系方式</th>
                <th>数据属性</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {current.map((enterprise) => {
                const contact = bestContact(enterprise);
                return (
                  <tr key={enterprise.id}>
                    <td><input type="checkbox" checked={selected.includes(enterprise.id)} onChange={() => toggleSelected(enterprise.id)} /></td>
                    <td>
                      <button type="button" className="table-company" onClick={() => onOpenEnterprise(enterprise.id)}>
                        <span>{enterprise.shortName}</span>
                        <div><strong>{enterprise.name}</strong><small>{enterprise.unifiedCode ?? "统一代码待核验"}</small></div>
                      </button>
                    </td>
                    <td><strong>{enterprise.district}</strong><small>{enterprise.industry}</small></td>
                    <td>{enterprise.establishedAt ?? "待核验"}</td>
                    <td>{enterprise.taxQualification ?? "暂无数据"}</td>
                    <td>{contact ? <><strong>{contact.maskedValue}</strong><small>{contact.confidence}可信 · {contact.score}分</small></> : "暂无可靠数据"}</td>
                    <td><span className={enterprise.origin === "verified-public" ? "badge badge--verified" : "badge badge--demo"}>{enterprise.origin === "verified-public" ? "真实主体" : "演示"}</span></td>
                    <td><button type="button" className="inline-link" onClick={() => onOpenEnterprise(enterprise.id)}>详情</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {enterprises.length > 0 && (
        <footer className="pagination">
          <span>第 {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, enterprises.length)} 条，共 {enterprises.length.toLocaleString()} 条</span>
          <div>
            <button type="button" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(5, pageCount) }, (_, index) => {
              let number = index + 1;
              if (page > 3 && pageCount > 5) number = Math.min(pageCount - 4, page - 2) + index;
              return (
                <button type="button" key={number} className={page === number ? "is-active" : ""} onClick={() => setPage(number)}>
                  {number}
                </button>
              );
            })}
            {pageCount > 5 && <span>… {pageCount}</span>}
            <button type="button" disabled={page === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>
              <ChevronRight size={16} />
            </button>
          </div>
        </footer>
      )}
    </section>
  );
}
