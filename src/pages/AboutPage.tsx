import {
  ArrowLeft,
  BookOpenCheck,
  Boxes,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  FileWarning,
  Github,
  LockKeyhole,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Brand } from "../components/Brand";

export function AboutPage({
  onBack,
  standalone = false,
}: {
  onBack: () => void;
  standalone?: boolean;
}) {
  return (
    <div className={standalone ? "about-standalone" : "page about-page"}>
      {standalone && (
        <header className="about-standalone__header">
          <Brand />
          <button type="button" className="secondary-button" onClick={onBack}><ArrowLeft size={16} />返回登录</button>
        </header>
      )}
      {!standalone && <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={17} />返回业务系统</button>}

      <section className="about-hero">
        <span><Sparkles size={15} />PORTFOLIO CASE STUDY</span>
        <h1>曦客 SEEK</h1>
        <h2>面向财税服务场景的企业商机拓客平台</h2>
        <p>
          从真实财税业务出发，将企业公开信号、条件组合筛选、商机证据和数据隐私设计整合为一套可交互的桌面端产品。
        </p>
        <div className="about-author"><UserRound size={17} /><span>产品设计与开发：邓雨鑫（尘曦）</span></div>
      </section>

      <section className="about-section">
        <header><span>01</span><div><p>PRODUCT</p><h2>解决什么问题</h2></div></header>
        <div className="about-problem-grid">
          <article><SearchCheck size={24} /><h3>找客户效率低</h3><p>通过地区、成立时间、税务资质和异常事件组合筛选，减少无效检索。</p></article>
          <article><FileWarning size={24} /><h3>商机理由不透明</h3><p>每家企业展示具体命中依据，区分公开事实、待核验信号和演示数据。</p></article>
          <article><ShieldCheck size={24} /><h3>数据边界模糊</h3><p>真实主体不附加未经核实的负面事件，公开版本始终隐藏完整个人手机号。</p></article>
        </div>
      </section>

      <section className="about-section">
        <header><span>02</span><div><p>SEGMENTS</p><h2>四个核心财税客群</h2></div></header>
        <div className="about-segments">
          <article><b>01</b><strong>代理记账新开</strong><span>新成立、尚未自建财务团队的企业</span></article>
          <article><b>02</b><strong>经营异常解除</strong><span>地址、年报与工商异常待处理企业</span></article>
          <article><b>03</b><strong>税务异常解除</strong><span>非正常户、欠税与税务处罚相关企业</span></article>
          <article><b>04</b><strong>年报客群</strong><span>年报未报、滞后及数据异常企业</span></article>
        </div>
      </section>

      <section className="about-section">
        <header><span>03</span><div><p>DATA DESIGN</p><h2>双数据集与真实性约束</h2></div></header>
        <div className="data-architecture">
          <article>
            <div><Database size={23} /></div>
            <span>公开演示数据集</span>
            <strong>100个真实主体位 + 9,900条演示数据</strong>
            <p>真实企业仅使用政府公开名单可核验字段；模拟事件明确标记。</p>
          </article>
          <i />
          <article>
            <div><LockKeyhole size={23} /></div>
            <span>本地私有数据集</span>
            <strong>合法公开业务电话的本地隔离层</strong>
            <p>私有文件不进入代码仓库，提交前由脚本扫描潜在完整手机号。</p>
          </article>
        </div>
      </section>

      <section className="about-section">
        <header><span>04</span><div><p>ENGINEERING</p><h2>技术实现</h2></div></header>
        <div className="tech-stack">
          {[
            ["React", "页面组件与交互状态"],
            ["TypeScript", "数据模型与类型安全"],
            ["Vite", "本地开发和静态构建"],
            ["Indexed storage", "收藏、名单和筛选条件"],
            ["Vitest", "客群判断与隐私规则测试"],
            ["GitHub Pages Ready", "静态公开演示架构"],
          ].map(([name, description]) => (
            <article key={name}><Code2 size={18} /><div><strong>{name}</strong><span>{description}</span></div></article>
          ))}
        </div>
      </section>

      <section className="about-section about-principles">
        <header><span>05</span><div><p>PRINCIPLES</p><h2>产品原则</h2></div></header>
        <ul>
          <li><CheckCircle2 size={17} /><span>真实企业不绑定未经核实的负面事件</span></li>
          <li><CheckCircle2 size={17} /><span>公开联系方式必须标注来源、采集时间与可信度</span></li>
          <li><CheckCircle2 size={17} /><span>公开版本只展示脱敏号码，私有数据默认不提交</span></li>
          <li><CheckCircle2 size={17} /><span>缺失字段显示“暂无可靠公开数据”，不通过猜测补全</span></li>
        </ul>
      </section>

      <footer className="about-footer">
        <Brand />
        <div><strong>曦客 SEEK</strong><span>Designed & Built by 邓雨鑫（尘曦）</span></div>
        <span>2026 · Portfolio Project</span>
      </footer>
    </div>
  );
}
