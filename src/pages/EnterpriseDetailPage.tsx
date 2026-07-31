import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Bookmark,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clipboard,
  ExternalLink,
  FileBadge2,
  FileSearch,
  FileText,
  Gavel,
  Landmark,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import type { Enterprise } from "../types";

type TabKey = "overview" | "finance" | "contacts" | "ip" | "bids" | "sources";

function EmptyBlock({ text }: { text: string }) {
  return (
    <div className="detail-empty">
      <FileSearch size={24} />
      <span>{text}</span>
    </div>
  );
}

export function EnterpriseDetailPage({
  enterprise,
  isFavorite,
  onBack,
  onToggleFavorite,
  onToast,
}: {
  enterprise: Enterprise;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onToast: (message: string) => void;
}) {
  const [tab, setTab] = useState<TabKey>("overview");
  const allSources = useMemo(() => {
    const entries = [enterprise.source, ...enterprise.contacts.flatMap((item) => item.sources)];
    return Array.from(new Map(entries.map((item) => [item.url + item.label, item])).values());
  }, [enterprise]);

  async function copyTitle() {
    const title = [
      `名称：${enterprise.name}`,
      `统一社会信用代码：${enterprise.unifiedCode ?? "暂无可靠公开数据"}`,
      `地址：${enterprise.address ?? "暂无可靠公开数据"}`,
    ].join("\n");
    await navigator.clipboard.writeText(title);
    onToast("企业抬头已复制");
  }

  const tabs: Array<{ key: TabKey; label: string; count?: number }> = [
    { key: "overview", label: "企业信息" },
    { key: "finance", label: "财税信息", count: enterprise.businessAnomalies.length + enterprise.taxAnomalies.length + enterprise.annualReports.length },
    { key: "contacts", label: "联系方式", count: enterprise.contacts.length },
    { key: "ip", label: "知识产权", count: enterprise.intellectualProperties.length },
    { key: "bids", label: "招投标", count: enterprise.bids.length },
    { key: "sources", label: "数据来源", count: allSources.length },
  ];

  return (
    <div className="page detail-page">
      <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={17} />返回企业列表</button>

      <section className="company-header">
        <div className={`company-avatar company-avatar--large ${enterprise.origin === "verified-public" ? "company-avatar--verified" : ""}`}>
          {enterprise.shortName}
        </div>
        <div className="company-header__main">
          <div className="company-header__title">
            <h1>{enterprise.name}</h1>
            <span className={enterprise.origin === "verified-public" ? "badge badge--verified" : "badge badge--demo"}>
              {enterprise.origin === "verified-public" ? <ShieldCheck size={14} /> : <Sparkles size={14} />}
              {enterprise.origin === "verified-public" ? "真实公开主体" : "演示数据"}
            </span>
            <span className="badge badge--status">{enterprise.status}</span>
          </div>
          <p>{enterprise.unifiedCode ?? "统一社会信用代码暂无可靠公开数据"}</p>
          <div className="company-header__facts">
            <span><Building2 size={14} />{enterprise.industry}</span>
            <span><MapPin size={14} />{enterprise.district}</span>
            <span><CalendarDays size={14} />成立于 {enterprise.establishedAt ?? "待核验"}</span>
          </div>
        </div>
        <div className="company-header__actions">
          <button type="button" className={`secondary-button ${isFavorite ? "is-favorite" : ""}`} onClick={onToggleFavorite}>
            <Bookmark size={17} fill={isFavorite ? "currentColor" : "none"} />
            {isFavorite ? "已收藏" : "收藏企业"}
          </button>
          <button type="button" className="primary-button" onClick={() => void copyTitle()}>
            <Clipboard size={17} />复制企业抬头
          </button>
        </div>
      </section>

      <div className={`truth-banner ${enterprise.origin === "verified-public" ? "truth-banner--verified" : ""}`}>
        {enterprise.origin === "verified-public" ? <BadgeCheck size={18} /> : <Sparkles size={18} />}
        <div>
          <strong>{enterprise.origin === "verified-public" ? "公开主体核验说明" : "演示数据声明"}</strong>
          <span>{enterprise.dataNotice}</span>
        </div>
      </div>

      <nav className="detail-tabs">
        {tabs.map((item) => (
          <button type="button" key={item.key} className={tab === item.key ? "is-active" : ""} onClick={() => setTab(item.key)}>
            {item.label}
            {item.count != null && <span>{item.count}</span>}
          </button>
        ))}
      </nav>

      <div className="detail-layout">
        <main className="detail-content">
          {tab === "overview" && (
            <>
              <section className="detail-section">
                <header><div><Building2 size={18} /><h2>工商信息</h2></div><span>更新时间 {enterprise.updatedAt}</span></header>
                <div className="info-grid">
                  <div><span>企业名称</span><strong>{enterprise.name}</strong></div>
                  <div><span>法定代表人</span><strong>{enterprise.legalPerson ?? "暂无可靠公开数据"}</strong></div>
                  <div><span>统一社会信用代码</span><strong>{enterprise.unifiedCode ?? "暂无可靠公开数据"}</strong></div>
                  <div><span>企业类型</span><strong>{enterprise.companyType}</strong></div>
                  <div><span>成立日期</span><strong>{enterprise.establishedAt ?? "暂无可靠公开数据"}</strong></div>
                  <div><span>注册资本</span><strong>{enterprise.registeredCapital ?? "暂无可靠公开数据"}</strong></div>
                  <div><span>经营状态</span><strong>{enterprise.status}</strong></div>
                  <div><span>人员规模</span><strong>{enterprise.employeeRange ?? "暂无可靠公开数据"}</strong></div>
                  <div className="info-grid__wide"><span>注册地址</span><strong>{enterprise.address ?? "暂无可靠公开数据"}</strong></div>
                </div>
              </section>

              {enterprise.description && (
                <section className="detail-section">
                  <header><div><FileText size={18} /><h2>公司简介</h2></div></header>
                  <p className="company-description">{enterprise.description}</p>
                </section>
              )}

              <section className="detail-section">
                <header><div><UsersRound size={18} /><h2>股东与主要人员</h2></div></header>
                {!enterprise.shareholders.length && !enterprise.keyPeople.length ? (
                  <EmptyBlock text="当前公开来源未提供可靠的股东及主要人员详情" />
                ) : (
                  <div className="relation-columns">
                    <div>
                      <h3>股东信息 <span>{enterprise.shareholders.length}</span></h3>
                      {enterprise.shareholders.map((item, index) => (
                        <article key={`${item.name}-${index}`}><i>{item.name.slice(0, 1)}</i><div><strong>{item.name}</strong><span>{item.role}</span></div><b>{item.share ?? "—"}</b></article>
                      ))}
                    </div>
                    <div>
                      <h3>主要人员 <span>{enterprise.keyPeople.length}</span></h3>
                      {enterprise.keyPeople.map((item, index) => (
                        <article key={`${item.name}-${index}`}><i>{item.name.slice(0, 1)}</i><div><strong>{item.name}</strong><span>{item.role}</span></div></article>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <section className="detail-section">
                <header><div><Landmark size={18} /><h2>对外投资与分支机构</h2></div></header>
                {!enterprise.investments.length && !enterprise.branches.length ? (
                  <EmptyBlock text="当前公开来源未提供可靠的对外投资或分支机构详情" />
                ) : (
                  <div className="table-shell">
                    <table className="data-table">
                      <thead><tr><th>企业名称</th><th>关系</th><th>持股比例</th></tr></thead>
                      <tbody>
                        {[...enterprise.investments, ...enterprise.branches].map((item, index) => (
                          <tr key={`${item.name}-${index}`}><td><strong>{item.name}</strong></td><td>{item.role}</td><td>{item.share ?? "—"}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {tab === "finance" && (
            <>
              <section className="detail-section">
                <header>
                  <div><Banknote size={18} /><h2>开户与税务登记</h2></div>
                  <button type="button" className="inline-link" onClick={() => void copyTitle()}>复制抬头</button>
                </header>
                <div className="info-grid">
                  <div><span>公司名称</span><strong>{enterprise.name}</strong></div>
                  <div><span>企业税号</span><strong>{enterprise.unifiedCode ?? "暂无可靠公开数据"}</strong></div>
                  <div><span>开户银行</span><strong>{enterprise.origin === "demo" ? "招商银行广州分行（演示）" : "暂无可靠公开数据"}</strong></div>
                  <div><span>银行账号</span><strong>{enterprise.origin === "demo" ? "DEMO **** **** 2026" : "暂无可靠公开数据"}</strong></div>
                  <div><span>税务资质</span><strong>{enterprise.taxQualification ?? "暂无可靠公开数据"}</strong></div>
                  <div><span>税务状态</span><strong>{enterprise.taxAnomalies.length ? "存在待核验公开信号" : "未发现可靠异常数据"}</strong></div>
                </div>
              </section>

              <section className="detail-section">
                <header><div><Scale size={18} /><h2>经营异常记录</h2></div><span>{enterprise.businessAnomalies.length} 条</span></header>
                {!enterprise.businessAnomalies.length ? <EmptyBlock text="未发现可靠的经营异常记录" /> : (
                  <div className="table-shell">
                    <table className="data-table">
                      <thead><tr><th>异常原因</th><th>列入日期</th><th>状态</th><th>列入机关</th></tr></thead>
                      <tbody>{enterprise.businessAnomalies.map((item) => (
                        <tr key={item.id}><td><strong>{item.reason}</strong></td><td>{item.listedAt}</td><td><span className="status-dot status-dot--warning">{item.status}</span></td><td>{item.authority}</td></tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="detail-section">
                <header><div><Gavel size={18} /><h2>税务异常记录</h2></div><span>{enterprise.taxAnomalies.length} 条</span></header>
                {!enterprise.taxAnomalies.length ? <EmptyBlock text="未发现可靠的税务异常记录" /> : (
                  <div className="table-shell">
                    <table className="data-table">
                      <thead><tr><th>异常类型</th><th>发生日期</th><th>状态</th><th>摘要</th></tr></thead>
                      <tbody>{enterprise.taxAnomalies.map((item) => (
                        <tr key={item.id}><td><strong>{item.type}</strong></td><td>{item.occurredAt}</td><td><span className="status-dot status-dot--warning">{item.status}</span></td><td>{item.summary}</td></tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="detail-section">
                <header><div><FileBadge2 size={18} /><h2>企业年报</h2></div><span>{enterprise.annualReports.length} 年</span></header>
                {!enterprise.annualReports.length ? <EmptyBlock text="当前公开来源未提供可靠的年报详情" /> : (
                  <div className="annual-report-grid">
                    {enterprise.annualReports.map((item) => (
                      <article key={item.year}>
                        <span>{item.year}年度</span>
                        <strong>{item.status}</strong>
                        <small>{item.submittedAt ? `提交于 ${item.submittedAt}` : "暂无申报日期"}</small>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {tab === "contacts" && (
            <section className="detail-section">
              <header><div><Phone size={18} /><h2>公开联系方式</h2></div><span>{enterprise.contacts.length} 条</span></header>
              <div className="privacy-callout">
                <ShieldCheck size={18} />
                <div><strong>公开演示版已脱敏</strong><span>只展示公开业务来源或明确负责人关联的脱敏号码；不包含来源不明的私人手机号。</span></div>
              </div>
              {!enterprise.contacts.length ? <EmptyBlock text="暂无可核验的公开业务联系方式" /> : (
                <div className="contact-list">
                  {enterprise.contacts.map((contact) => (
                    <article key={contact.id}>
                      <div className="contact-type-icon">{contact.type === "邮箱" ? <Mail size={20} /> : <Phone size={20} />}</div>
                      <div className="contact-main">
                        <strong>{contact.maskedValue}</strong>
                        <span>{contact.personName ?? "公开联系人"} · {contact.role ?? "身份待核验"}</span>
                      </div>
                      <div className="confidence-score">
                        <span>{contact.confidence}可信</span>
                        <strong>{contact.score}</strong>
                        <i><b style={{ width: `${contact.score}%` }} /></i>
                      </div>
                      <div className="contact-source">
                        <strong>{contact.sourceCount} 个来源</strong>
                        <span>最后验证 {contact.lastVerifiedAt}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "ip" && (
            <section className="detail-section">
              <header><div><FileBadge2 size={18} /><h2>知识产权</h2></div><span>{enterprise.intellectualProperties.length} 条</span></header>
              {!enterprise.intellectualProperties.length ? <EmptyBlock text="当前数据集中没有可展示的知识产权记录" /> : (
                <div className="table-shell">
                  <table className="data-table">
                    <thead><tr><th>类型</th><th>名称</th><th>登记/申请号</th><th>状态</th><th>申请日期</th></tr></thead>
                    <tbody>{enterprise.intellectualProperties.map((item) => (
                      <tr key={item.id}><td><span className="category-tag">{item.category}</span></td><td><strong>{item.name}</strong></td><td>{item.registrationNo}</td><td>{item.status}</td><td>{item.filedAt}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === "bids" && (
            <section className="detail-section">
              <header><div><Gavel size={18} /><h2>招投标记录</h2></div><span>{enterprise.bids.length} 条</span></header>
              {!enterprise.bids.length ? <EmptyBlock text="当前数据集中没有可展示的招投标记录" /> : (
                <div className="bid-list">
                  {enterprise.bids.map((bid) => (
                    <article key={bid.id}>
                      <span className="category-tag">{bid.type}</span>
                      <div><strong>{bid.title}</strong><p>{bid.role} · {bid.region} · {bid.sourceLabel}</p></div>
                      <div><strong>{bid.amount ?? "金额未披露"}</strong><span>{bid.publishedAt}</span></div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "sources" && (
            <section className="detail-section">
              <header><div><ShieldCheck size={18} /><h2>数据来源与证据</h2></div><span>{allSources.length} 个来源</span></header>
              <div className="source-list">
                {allSources.map((source, index) => (
                  <article key={`${source.url}-${index}`}>
                    <div><ShieldCheck size={18} /></div>
                    <div>
                      <strong>{source.label}</strong>
                      <span>{source.note ?? "公开数据来源"}</span>
                      <small>采集时间：{source.collectedAt}{source.publishedAt ? ` · 发布时间：${source.publishedAt}` : ""}</small>
                    </div>
                    {source.url.startsWith("http") && (
                      <a href={source.url} target="_blank" rel="noreferrer">查看来源<ExternalLink size={14} /></a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>

        <aside className="detail-sidebar">
          <section>
            <p>商机概览</p>
            <div className="opportunity-score">
              <div><strong>{enterprise.segments.length ? 82 : 36}</strong><span>综合商机分</span></div>
              <i><b style={{ width: `${enterprise.segments.length ? 82 : 36}%` }} /></i>
            </div>
            <ul>
              <li><span>命中客群</span><strong>{enterprise.segments.length || 0} 个</strong></li>
              <li><span>风险等级</span><strong>{enterprise.riskLevel}</strong></li>
              <li><span>联系方式</span><strong>{enterprise.contacts.length} 条</strong></li>
              <li><span>数据属性</span><strong>{enterprise.origin === "verified-public" ? "真实主体" : "演示"}</strong></li>
            </ul>
          </section>
          <section>
            <p>企业标签</p>
            <div className="detail-tags">
              {enterprise.tags.map((tag) => <span key={tag}>{tag}</span>)}
              {enterprise.taxQualification && <span>{enterprise.taxQualification}</span>}
              <span>{enterprise.district}</span>
            </div>
          </section>
          <section className="source-summary">
            <ShieldCheck size={20} />
            <div><strong>来源留痕</strong><span>{enterprise.source.label}</span></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
