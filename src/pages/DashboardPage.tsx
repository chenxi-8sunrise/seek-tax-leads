import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  ContactRound,
  FileWarning,
  MapPinned,
  ReceiptText,
  ShieldAlert,
  Sparkles,
  WalletCards,
} from "lucide-react";
import type { Enterprise, SegmentKey } from "../types";
import { segmentMeta } from "../data/generateData";
import { PageTitle } from "../components/Layout";

const icons: Record<SegmentKey, typeof WalletCards> = {
  bookkeeping: WalletCards,
  "business-anomaly": FileWarning,
  "tax-anomaly": ShieldAlert,
  "annual-report": ReceiptText,
};

export function DashboardPage({
  enterprises,
  onOpenSegment,
  onOpenEnterprise,
}: {
  enterprises: Enterprise[];
  onOpenSegment: (segment: SegmentKey) => void;
  onOpenEnterprise: (id: string) => void;
}) {
  const verifiedCount = enterprises.filter((item) => item.origin === "verified-public").length;
  const contactsCount = enterprises.filter((item) => item.contacts.length > 0).length;
  const highConfidence = enterprises.filter((item) => item.contacts.some((contact) => contact.confidence === "高")).length;
  const segmentCounts = (Object.keys(segmentMeta) as SegmentKey[]).reduce(
    (result, key) => ({ ...result, [key]: enterprises.filter((item) => item.segments.includes(key)).length }),
    {} as Record<SegmentKey, number>,
  );
  const districtStats = ["天河区", "番禺区", "白云区", "黄埔区", "海珠区", "越秀区"].map((district) => ({
    district,
    count: enterprises.filter((item) => item.district === district).length,
  }));
  const districtMax = Math.max(...districtStats.map((item) => item.count));
  const recentVerified = enterprises.filter((item) => item.origin === "verified-public").slice(0, 6);

  return (
    <div className="page dashboard-page">
      <PageTitle
        eyebrow="财税商机驾驶舱"
        title="早上好，尘曦"
        description="从企业公开信号中发现高价值财税服务机会。"
        actions={
          <div className="date-chip">
            <CalendarClock size={16} />
            <span>数据快照：2026-07-29</span>
          </div>
        }
      />

      <section className="dashboard-hero">
        <div className="dashboard-hero__copy">
          <span className="hero-badge">
            <Sparkles size={15} />
            SEEK OPPORTUNITY RADAR
          </span>
          <h2>四类核心客群，覆盖财税服务的关键成交窗口</h2>
          <p>真实企业主体与演示信号分层呈现，所有异常类信息均可追溯或明确标记为演示数据。</p>
          <div className="dashboard-hero__actions">
            <button type="button" className="light-button" onClick={() => onOpenSegment("bookkeeping")}>
              开始拓客
              <ArrowRight size={17} />
            </button>
            <span>
              <CheckCircle2 size={15} />
              公开版隐私检查已开启
            </span>
          </div>
        </div>
        <div className="radar-visual" aria-hidden="true">
          <div className="radar-ring radar-ring--1" />
          <div className="radar-ring radar-ring--2" />
          <div className="radar-ring radar-ring--3" />
          <div className="radar-sweep" />
          <div className="radar-core">SEEK</div>
          <i className="radar-dot radar-dot--1" />
          <i className="radar-dot radar-dot--2" />
          <i className="radar-dot radar-dot--3" />
        </div>
      </section>

      <section className="metric-grid">
        <article className="metric-card">
          <div className="metric-card__icon"><Building2 size={21} /></div>
          <div>
            <span>企业样本总量</span>
            <strong>{enterprises.length.toLocaleString()}</strong>
            <small>含 {verifiedCount} 家官方名单主体</small>
          </div>
        </article>
        <article className="metric-card">
          <div className="metric-card__icon"><CircleDollarSign size={21} /></div>
          <div>
            <span>财税商机企业</span>
            <strong>{enterprises.filter((item) => item.segments.length > 0).length.toLocaleString()}</strong>
            <small>按四类客群规则命中</small>
          </div>
        </article>
        <article className="metric-card">
          <div className="metric-card__icon"><ContactRound size={21} /></div>
          <div>
            <span>联系方式覆盖</span>
            <strong>{Math.round((contactsCount / enterprises.length) * 100)}%</strong>
            <small>{contactsCount.toLocaleString()} 家含脱敏联系方式</small>
          </div>
        </article>
        <article className="metric-card">
          <div className="metric-card__icon"><CheckCircle2 size={21} /></div>
          <div>
            <span>高可信联系线索</span>
            <strong>{highConfidence.toLocaleString()}</strong>
            <small>基于多来源评分的演示结果</small>
          </div>
        </article>
      </section>

      <section className="segment-grid">
        {(Object.keys(segmentMeta) as SegmentKey[]).map((key) => {
          const meta = segmentMeta[key];
          const Icon = icons[key];
          return (
            <button
              type="button"
              key={key}
              className="segment-card"
              onClick={() => onOpenSegment(key)}
              style={{ "--segment-accent": meta.accent } as React.CSSProperties}
            >
              <div className="segment-card__top">
                <span><Icon size={20} /></span>
                <ArrowRight size={18} />
              </div>
              <p>{meta.title}</p>
              <strong>{segmentCounts[key].toLocaleString()}</strong>
              <small>{meta.subtitle}</small>
            </button>
          );
        })}
      </section>

      <div className="dashboard-columns">
        <section className="panel">
          <header className="panel__header">
            <div>
              <p>区域分布</p>
              <h3>广州重点区域商机密度</h3>
            </div>
            <MapPinned size={20} />
          </header>
          <div className="district-chart">
            {districtStats.map((item) => (
              <div className="district-row" key={item.district}>
                <span>{item.district}</span>
                <div><i style={{ width: `${(item.count / districtMax) * 100}%` }} /></div>
                <b>{item.count.toLocaleString()}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="panel signal-panel">
          <header className="panel__header">
            <div>
              <p>近6月趋势</p>
              <h3>新增商机信号</h3>
            </div>
            <span className="trend-up">+18.6%</span>
          </header>
          <div className="mini-chart">
            {[42, 54, 48, 66, 74, 88, 82, 106, 118, 112, 136, 148].map((height, index) => (
              <i key={index} style={{ height }} />
            ))}
          </div>
          <div className="chart-legend">
            <span>2月</span><span>3月</span><span>4月</span><span>5月</span><span>6月</span><span>7月</span>
          </div>
        </section>
      </div>

      <section className="panel verified-panel">
        <header className="panel__header">
          <div>
            <p>官方公开主体</p>
            <h3>最近收录的真实企业样例</h3>
          </div>
          <span className="source-chip">来源可追溯</span>
        </header>
        <div className="verified-list">
          {recentVerified.map((enterprise) => (
            <button type="button" key={enterprise.id} onClick={() => onOpenEnterprise(enterprise.id)}>
              <div className="company-avatar company-avatar--verified">{enterprise.shortName}</div>
              <div>
                <strong>{enterprise.name}</strong>
                <span>{enterprise.source.label}</span>
              </div>
              <ArrowRight size={17} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
