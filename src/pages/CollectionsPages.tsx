import { useMemo, useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Download,
  FileDown,
  FileSpreadsheet,
  FolderOpen,
  ListChecks,
  Search,
  Trash2,
} from "lucide-react";
import { EnterpriseResults } from "../components/EnterpriseResults";
import { PageTitle } from "../components/Layout";
import type { CustomList, Enterprise, ExportRecord } from "../types";

export function FavoritesPage({
  enterprises,
  favorites,
  onToggleFavorite,
  onOpenEnterprise,
  onExport,
  onAddToList,
}: {
  enterprises: Enterprise[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenEnterprise: (id: string) => void;
  onExport: (items: Enterprise[], scope: string) => void;
  onAddToList: (ids: string[]) => void;
}) {
  const favoriteItems = useMemo(() => {
    const set = new Set(favorites);
    return enterprises.filter((item) => set.has(item.id));
  }, [enterprises, favorites]);

  return (
    <div className="page">
      <PageTitle
        eyebrow="拓客工具"
        title="我的收藏"
        description="收藏保存在当前浏览器中，不会上传或同步到服务器。"
      />
      <EnterpriseResults
        enterprises={favoriteItems}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        onOpenEnterprise={onOpenEnterprise}
        onExport={onExport}
        onAddToList={onAddToList}
      />
    </div>
  );
}

export function ListsPage({
  enterprises,
  lists,
  favorites,
  onToggleFavorite,
  onOpenEnterprise,
  onExport,
  onAddToList,
  onDeleteList,
}: {
  enterprises: Enterprise[];
  lists: CustomList[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenEnterprise: (id: string) => void;
  onExport: (items: Enterprise[], scope: string) => void;
  onAddToList: (ids: string[]) => void;
  onDeleteList: (id: string) => void;
}) {
  const [activeId, setActiveId] = useState(lists[0]?.id ?? "");
  const active = lists.find((item) => item.id === activeId) ?? lists[0];
  const activeItems = useMemo(() => {
    if (!active) return [];
    const ids = new Set(active.enterpriseIds);
    return enterprises.filter((item) => ids.has(item.id));
  }, [active, enterprises]);

  return (
    <div className="page">
      <PageTitle
        eyebrow="拓客工具"
        title="企业名单"
        description="把不同筛选结果沉淀为可复用的企业名单。"
      />
      {!lists.length ? (
        <section className="collection-empty">
          <div><FolderOpen size={30} /></div>
          <h2>还没有企业名单</h2>
          <p>在企业结果页勾选企业并点击“加入名单”，即可创建第一个名单。</p>
        </section>
      ) : (
        <>
          <section className="list-overview">
            {lists.map((list) => (
              <button
                type="button"
                key={list.id}
                className={active?.id === list.id ? "is-active" : ""}
                onClick={() => setActiveId(list.id)}
              >
                <div><ListChecks size={20} /></div>
                <span>{list.name}</span>
                <strong>{list.enterpriseIds.length}</strong>
                <small>{new Date(list.createdAt).toLocaleDateString("zh-CN")}</small>
              </button>
            ))}
          </section>
          {active && (
            <section className="active-list-heading">
              <div><strong>{active.name}</strong><span>{active.enterpriseIds.length} 家企业</span></div>
              <button type="button" className="danger-link" onClick={() => onDeleteList(active.id)}><Trash2 size={15} />删除名单</button>
            </section>
          )}
          <EnterpriseResults
            enterprises={activeItems}
            favorites={favorites}
            onToggleFavorite={onToggleFavorite}
            onOpenEnterprise={onOpenEnterprise}
            onExport={onExport}
            onAddToList={onAddToList}
          />
        </>
      )}
    </div>
  );
}

export function ExportsPage({
  exports,
  onClear,
}: {
  exports: ExportRecord[];
  onClear: () => void;
}) {
  return (
    <div className="page">
      <PageTitle
        eyebrow="数据管理"
        title="导出记录"
        description="公开演示版导出内容始终使用脱敏联系方式。"
        actions={exports.length ? <button type="button" className="secondary-button" onClick={onClear}><Trash2 size={15} />清空记录</button> : undefined}
      />

      <section className="panel export-summary">
        <div><FileSpreadsheet size={22} /><span>累计导出</span><strong>{exports.length}</strong><small>次</small></div>
        <div><FileDown size={22} /><span>累计企业</span><strong>{exports.reduce((sum, item) => sum + item.count, 0)}</strong><small>家</small></div>
        <div><Bookmark size={22} /><span>隐私策略</span><strong>已脱敏</strong><small>公开模式</small></div>
      </section>

      {!exports.length ? (
        <section className="collection-empty">
          <div><Download size={30} /></div>
          <h2>还没有导出记录</h2>
          <p>在企业结果页选择“导出本页”或勾选企业后导出。</p>
        </section>
      ) : (
        <section className="panel">
          <div className="table-shell">
            <table className="data-table">
              <thead><tr><th>文件名称</th><th>企业数量</th><th>导出范围</th><th>时间</th><th>状态</th></tr></thead>
              <tbody>{exports.map((record) => (
                <tr key={record.id}>
                  <td><strong>{record.fileName}</strong></td>
                  <td>{record.count} 家</td>
                  <td>{record.scope}</td>
                  <td>{new Date(record.createdAt).toLocaleString("zh-CN")}</td>
                  <td><span className="status-dot status-dot--success">已完成</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
