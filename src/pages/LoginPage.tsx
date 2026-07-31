import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { Brand } from "../components/Brand";

export function LoginPage({ onLogin, onAbout }: { onLogin: () => void; onAbout: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [account, setAccount] = useState("demo@seek.local");
  const [password, setPassword] = useState("seek2026");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (account.trim() === "demo@seek.local" && password === "seek2026") {
      setError("");
      onLogin();
      return;
    }
    setError("演示账号或密码不正确，请使用页面提供的账号。");
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-story__noise" />
        <Brand />
        <div className="login-story__content">
          <p className="eyebrow">FINANCIAL LEAD INTELLIGENCE</p>
          <h1>
            从公开企业信号中，
            <br />
            找到下一笔财税商机。
          </h1>
          <p>
            聚焦代理记账、经营异常、税务异常和企业年报四类高价值场景，
            让企业筛选、证据判断与名单沉淀形成完整闭环。
          </p>
          <div className="login-proof">
            <div>
              <strong>10,000</strong>
              <span>企业演示样本</span>
            </div>
            <div>
              <strong>4</strong>
              <span>核心财税客群</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>公开版联系方式脱敏</span>
            </div>
          </div>
        </div>
        <div className="login-story__footer">
          <ShieldCheck size={17} />
          <span>真实主体与演示数据严格区分 · 每条公开数据保留来源</span>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="login-card__heading">
            <span>DEMO ACCESS</span>
            <h2>进入曦客 SEEK</h2>
            <p>使用预设演示账号，体验完整财税拓客流程。</p>
          </div>

          <label className="field">
            <span>演示账号</span>
            <div className="input-shell">
              <input value={account} onChange={(event) => setAccount(event.target.value)} autoComplete="username" />
            </div>
          </label>

          <label className="field">
            <span>演示密码</span>
            <div className="input-shell">
              <LockKeyhole size={17} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label="显示或隐藏密码">
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          <div className="demo-credentials">
            <CheckCircle2 size={16} />
            <span>
              账号 <b>demo@seek.local</b> · 密码 <b>seek2026</b>
            </span>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="primary-button primary-button--wide">
            <span>开始演示</span>
            <ArrowRight size={18} />
          </button>

          <p className="login-card__note">本页面仅为作品集演示登录，不连接真实身份系统。</p>
          <button type="button" className="text-link" onClick={onAbout}>
            先查看项目说明
          </button>
        </form>
        <p className="login-copyright">Designed & Built by 邓雨鑫（尘曦）· 2026</p>
      </section>
    </main>
  );
}
