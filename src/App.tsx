import { useEffect, useMemo, useState } from "react";
import { ListPlus, ShieldCheck } from "lucide-react";
import { Layout } from "./components/Layout";
import { Modal } from "./components/Modal";
import { Toast } from "./components/Toast";
import { generateEnterprises } from "./data/generateData";
import { buildCsv, downloadCsv } from "./lib/csv";
import { loadLocalPrivateContacts, mergePrivateContacts } from "./lib/privateDataset";
import {
  exportStore,
  favoriteStore,
  listStore,
  privacyStore,
  savedFilterStore,
  sessionStore,
} from "./lib/storage";
import { AboutPage } from "./pages/AboutPage";
import { ExportsPage, FavoritesPage, ListsPage } from "./pages/CollectionsPages";
import { DashboardPage } from "./pages/DashboardPage";
import { EnterpriseDetailPage } from "./pages/EnterpriseDetailPage";
import { ExplorePage } from "./pages/ExplorePage";
import { LoginPage } from "./pages/LoginPage";
import type {
  AppPage,
  CustomList,
  Enterprise,
  ExportRecord,
  SavedFilter,
  SegmentKey,
} from "./types";

interface RouteState {
  page: AppPage;
  segment?: SegmentKey;
  id?: string;
  query?: string;
}

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (!hash) return { page: "dashboard" };
  const [path, queryString] = hash.split("?");
  const [page, value] = path.split("/");
  const params = new URLSearchParams(queryString ?? "");
  if (page === "segment" && value) return { page: "segment", segment: value as SegmentKey };
  if (page === "detail" && value) return { page: "detail", id: value };
  if (page === "search") return { page: "search", query: params.get("q") ?? "" };
  if (["dashboard", "favorites", "lists", "exports", "about"].includes(page)) return { page: page as AppPage };
  return { page: "dashboard" };
}

function setRoute(next: RouteState) {
  let hash = next.page;
  if (next.page === "segment" && next.segment) hash += `/${next.segment}`;
  if (next.page === "detail" && next.id) hash += `/${next.id}`;
  if (next.page === "search" && next.query) hash += `?q=${encodeURIComponent(next.query)}`;
  window.location.hash = hash;
}

export default function App() {
  const generatedEnterprises = useMemo(() => generateEnterprises(), []);
  const [enterprises, setEnterprises] = useState<Enterprise[]>(generatedEnterprises);
  const [loggedIn, setLoggedIn] = useState(() => sessionStore.isLoggedIn());
  const [route, setRouteState] = useState<RouteState>(() => parseHash());
  const [favorites, setFavorites] = useState<string[]>(() => favoriteStore.read());
  const [lists, setLists] = useState<CustomList[]>(() => listStore.read());
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(() => savedFilterStore.read());
  const [exports, setExports] = useState<ExportRecord[]>(() => exportStore.read());
  const [toast, setToast] = useState("");
  const [privacyOpen, setPrivacyOpen] = useState(() => !privacyStore.hasSeen());
  const [listModalIds, setListModalIds] = useState<string[]>([]);
  const [newListName, setNewListName] = useState("");
  const [targetListId, setTargetListId] = useState("");

  useEffect(() => {
    const handleHash = () => setRouteState(parseHash());
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  useEffect(() => {
    let active = true;
    loadLocalPrivateContacts().then((entries) => {
      if (active && entries.length) {
        setEnterprises(mergePrivateContacts(generatedEnterprises, entries));
      }
    });
    return () => {
      active = false;
    };
  }, [generatedEnterprises]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => favoriteStore.write(favorites), [favorites]);
  useEffect(() => listStore.write(lists), [lists]);
  useEffect(() => savedFilterStore.write(savedFilters), [savedFilters]);
  useEffect(() => exportStore.write(exports), [exports]);

  function navigate(page: AppPage, options?: { segment?: SegmentKey; id?: string; query?: string }) {
    setRoute({ page, ...options });
  }

  function login() {
    sessionStore.login();
    setLoggedIn(true);
    navigate("dashboard");
  }

  function logout() {
    sessionStore.logout();
    setLoggedIn(false);
    window.location.hash = "";
  }

  function toggleFavorite(id: string) {
    setFavorites((items) => {
      const exists = items.includes(id);
      setToast(exists ? "已取消收藏" : "企业已加入收藏");
      return exists ? items.filter((item) => item !== id) : [...items, id];
    });
  }

  function openListModal(ids: string[]) {
    if (!ids.length) return;
    setListModalIds(ids);
    setTargetListId(lists[0]?.id ?? "");
    setNewListName("");
  }

  function confirmAddToList() {
    const ids = Array.from(new Set(listModalIds));
    if (newListName.trim()) {
      const next: CustomList = {
        id: `list-${Date.now()}`,
        name: newListName.trim(),
        enterpriseIds: ids,
        createdAt: new Date().toISOString(),
      };
      setLists((items) => [next, ...items]);
      setToast(`已创建名单“${next.name}”并加入${ids.length}家企业`);
    } else if (targetListId) {
      setLists((items) =>
        items.map((list) =>
          list.id === targetListId
            ? { ...list, enterpriseIds: Array.from(new Set([...list.enterpriseIds, ...ids])) }
            : list,
        ),
      );
      const list = lists.find((item) => item.id === targetListId);
      setToast(`已加入名单“${list?.name ?? "企业名单"}”`);
    } else {
      setToast("请输入新名单名称");
      return;
    }
    setListModalIds([]);
  }

  function exportEnterprises(items: Enterprise[], scope: string) {
    if (!items.length) {
      setToast("当前没有可导出的企业");
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    const fileName = `曦客SEEK-${scope}-${stamp}.csv`;
    downloadCsv(buildCsv(items), fileName);
    const record: ExportRecord = {
      id: `export-${Date.now()}`,
      fileName,
      count: items.length,
      createdAt: new Date().toISOString(),
      scope,
    };
    setExports((records) => [record, ...records]);
    setToast(`已导出${items.length}家企业（公开脱敏字段）`);
  }

  const detailEnterprise = route.page === "detail" ? enterprises.find((item) => item.id === route.id) : undefined;

  if (!loggedIn) {
    if (route.page === "about") {
      return <AboutPage standalone onBack={() => { window.location.hash = ""; setRouteState({ page: "dashboard" }); }} />;
    }
    return <LoginPage onLogin={login} onAbout={() => navigate("about")} />;
  }

  let content: React.ReactNode;
  if (route.page === "dashboard") {
    content = (
      <DashboardPage
        enterprises={enterprises}
        onOpenSegment={(segment) => navigate("segment", { segment })}
        onOpenEnterprise={(id) => navigate("detail", { id })}
      />
    );
  } else if (route.page === "segment" && route.segment) {
    content = (
      <ExplorePage
        segment={route.segment}
        enterprises={enterprises}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onOpenEnterprise={(id) => navigate("detail", { id })}
        onExport={exportEnterprises}
        onAddToList={openListModal}
        savedFilters={savedFilters}
        onSaveFilter={(filter) => setSavedFilters((items) => [filter, ...items])}
        onToast={setToast}
      />
    );
  } else if (route.page === "search") {
    content = (
      <ExplorePage
        initialQuery={route.query}
        enterprises={enterprises}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onOpenEnterprise={(id) => navigate("detail", { id })}
        onExport={exportEnterprises}
        onAddToList={openListModal}
        savedFilters={savedFilters}
        onSaveFilter={(filter) => setSavedFilters((items) => [filter, ...items])}
        onToast={setToast}
      />
    );
  } else if (route.page === "detail" && detailEnterprise) {
    content = (
      <EnterpriseDetailPage
        enterprise={detailEnterprise}
        isFavorite={favorites.includes(detailEnterprise.id)}
        onBack={() => window.history.length > 1 ? window.history.back() : navigate("search")}
        onToggleFavorite={() => toggleFavorite(detailEnterprise.id)}
        onToast={setToast}
      />
    );
  } else if (route.page === "favorites") {
    content = (
      <FavoritesPage
        enterprises={enterprises}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onOpenEnterprise={(id) => navigate("detail", { id })}
        onExport={exportEnterprises}
        onAddToList={openListModal}
      />
    );
  } else if (route.page === "lists") {
    content = (
      <ListsPage
        enterprises={enterprises}
        lists={lists}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onOpenEnterprise={(id) => navigate("detail", { id })}
        onExport={exportEnterprises}
        onAddToList={openListModal}
        onDeleteList={(id) => {
          setLists((items) => items.filter((item) => item.id !== id));
          setToast("名单已删除");
        }}
      />
    );
  } else if (route.page === "exports") {
    content = <ExportsPage exports={exports} onClear={() => { setExports([]); setToast("导出记录已清空"); }} />;
  } else if (route.page === "about") {
    content = <AboutPage onBack={() => navigate("dashboard")} />;
  } else {
    content = (
      <DashboardPage
        enterprises={enterprises}
        onOpenSegment={(segment) => navigate("segment", { segment })}
        onOpenEnterprise={(id) => navigate("detail", { id })}
      />
    );
  }

  return (
    <>
      <Layout
        page={route.page}
        segment={route.segment}
        navigate={navigate}
        onLogout={logout}
        onGlobalSearch={(query) => navigate("search", { query })}
        favoritesCount={favorites.length}
      >
        {content}
      </Layout>

      {privacyOpen && (
        <Modal
          title="公开演示数据说明"
          width={580}
          onClose={() => {
            privacyStore.markSeen();
            setPrivacyOpen(false);
          }}
          footer={
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                privacyStore.markSeen();
                setPrivacyOpen(false);
              }}
            >
              我已了解，进入系统
            </button>
          }
        >
          <div className="privacy-modal-content">
            <div><ShieldCheck size={24} /></div>
            <p>
              本项目同时包含可核验的真实企业主体名称与明确标识的虚构演示数据。
              真实企业不会绑定未经核实的税务、经营异常或个人手机号。
            </p>
            <ul>
              <li>公开演示版只展示脱敏联系方式</li>
              <li>演示企业和演示事件均有醒目标识</li>
              <li>缺失信息不会通过猜测补全</li>
            </ul>
          </div>
        </Modal>
      )}

      {listModalIds.length > 0 && (
        <Modal
          title={`将${listModalIds.length}家企业加入名单`}
          onClose={() => setListModalIds([])}
          footer={
            <>
              <button type="button" className="secondary-button" onClick={() => setListModalIds([])}>取消</button>
              <button type="button" className="primary-button" onClick={confirmAddToList}><ListPlus size={16} />确认加入</button>
            </>
          }
        >
          <label className="field">
            <span>选择已有名单</span>
            <select value={targetListId} disabled={Boolean(newListName.trim())} onChange={(event) => setTargetListId(event.target.value)}>
              <option value="">请选择</option>
              {lists.map((list) => <option value={list.id} key={list.id}>{list.name}（{list.enterpriseIds.length}家）</option>)}
            </select>
          </label>
          <div className="or-divider"><span>或</span></div>
          <label className="field">
            <span>创建新名单</span>
            <div className="input-shell">
              <input value={newListName} onChange={(event) => setNewListName(event.target.value)} placeholder="例如：天河区新设企业" />
            </div>
          </label>
        </Modal>
      )}

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </>
  );
}
