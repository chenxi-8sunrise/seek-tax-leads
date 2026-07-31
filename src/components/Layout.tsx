import type { ReactNode } from "react";
import {
  BadgeInfo,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CircleUserRound,
  FileDown,
  FileWarning,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  ReceiptText,
  Search,
  ShieldAlert,
  Sparkles,
  WalletCards,
} from "lucide-react";
import type { AppPage, SegmentKey } from "../types";
import { Brand } from "./Brand";

type Navigate = (page: AppPage, options?: { segment?: SegmentKey; id?: string; query?: string }) => void;

const segmentItems: Array<{ key: SegmentKey; label: string; icon: typeof ReceiptText }> = [
  { key: "bookkeeping", label: "代理记账新开", icon: WalletCards },
  { key: "business-anomaly", label: "经营异常解除", icon: FileWarning },
  { key: "tax-anomaly", label: "税务异常解除", icon: ShieldAlert },
  { key: "annual-report", label: "年报客群", icon: ReceiptText },
];

export function Layout({
  children,
  page,
  segment,
  navigate,
  onLogout,
  onGlobalSearch,
  favoritesCount,
}: {
  children: ReactNode;
  page: AppPage;
  segment?: SegmentKey;
  navigate: Navigate;
  onLogout: () => void;
  onGlobalSearch: (query: string) => void;
  favoritesCount: number;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <Brand />
        </div>

        <nav className="sidebar__nav" aria-label="业务导航">
          <button
            type="button"
            className={`nav-item ${page === "dashboard" ? "is-active" : ""}`}
            onClick={() => navigate("dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>商机驾驶舱</span>
          </button>

          <p className="nav-label">财税客群</p>
          {segmentItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.key}
                className={`nav-item ${page === "segment" && segment === item.key ? "is-active" : ""}`}
                onClick={() => navigate("segment", { segment: item.key })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <p className="nav-label">拓客工具</p>
          <button
            type="button"
            className={`nav-item ${page === "search" ? "is-active" : ""}`}
            onClick={() => navigate("search")}
          >
            <Search size={18} />
            <span>企业高级查询</span>
          </button>
          <button
            type="button"
            className={`nav-item ${page === "favorites" ? "is-active" : ""}`}
            onClick={() => navigate("favorites")}
          >
            <Bookmark size={18} />
            <span>我的收藏</span>
            {favoritesCount > 0 && <b className="nav-count">{favoritesCount}</b>}
          </button>
          <button
            type="button"
            className={`nav-item ${page === "lists" ? "is-active" : ""}`}
            onClick={() => navigate("lists")}
          >
            <ListChecks size={18} />
            <span>企业名单</span>
          </button>
          <button
            type="button"
            className={`nav-item ${page === "exports" ? "is-active" : ""}`}
            onClick={() => navigate("exports")}
          >
            <FileDown size={18} />
            <span>导出记录</span>
          </button>
        </nav>

        <div className="sidebar__footer">
          <button type="button" onClick={() => navigate("about")}>
            <BadgeInfo size={17} />
            <span>项目说明</span>
          </button>
          <div className="sidebar__mode">
            <i />
            <span>公开演示模式</span>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <button type="button" className="topbar__menu" aria-label="菜单">
            <Menu size={20} />
          </button>
          <form
            className="global-search"
            onSubmit={(event) => {
              event.preventDefault();
              const query = new FormData(event.currentTarget).get("q");
              onGlobalSearch(String(query ?? ""));
            }}
          >
            <Search size={18} />
            <input name="q" aria-label="全局搜索" placeholder="搜索企业名称、法人、统一社会信用代码" />
            <span>Enter</span>
          </form>
          <div className="topbar__spacer" />
          <div className="data-status">
            <Sparkles size={15} />
            <span>10,000 家企业样本</span>
          </div>
          <button type="button" className="profile-button">
            <div className="profile-avatar">尘</div>
            <div>
              <strong>尘曦</strong>
              <span>项目演示账号</span>
            </div>
            <ChevronDown size={15} />
          </button>
          <button type="button" className="icon-button" onClick={onLogout} title="退出演示">
            <LogOut size={18} />
          </button>
        </header>

        <div className="workspace__content">{children}</div>
      </div>
    </div>
  );
}

export function PageTitle({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-title">
      <div>
        {eyebrow && <p>{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <span>{description}</span>}
      </div>
      {actions && <div className="page-title__actions">{actions}</div>}
    </header>
  );
}
