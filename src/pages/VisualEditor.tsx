import { useCallback, useEffect, useMemo, useState } from "react";
import { Puck } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { supabase } from "../lib/supabase";
import { portfolioConfig, starterLayouts } from "../editor/config";

type PageSlug = keyof typeof starterLayouts;
type LayoutRow = { slug: string; draft_data: Data; published_data: Data | null; published_at: string | null };

const pages: { slug: PageSlug; label: string }[] = [
  { slug: "home", label: "Homepage" },
  { slug: "about", label: "About" },
  { slug: "works", label: "Works" },
];

export default function VisualEditor() {
  const [page, setPage] = useState<PageSlug>("home");
  const [data, setData] = useState<Data>(starterLayouts.home as Data);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Loading page layout…");
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const loadPage = useCallback(async (slug: PageSlug) => {
    if (!supabase) { setStatus("Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables."); setLoading(false); return; }
    setLoading(true);
    setStatus("Loading page layout…");
    const { data: row, error } = await supabase.from("page_layouts").select("slug,draft_data,published_data,published_at").eq("slug", slug).maybeSingle();
    if (error) {
      setStatus(error.message);
      setData(starterLayouts[slug] as Data);
    } else if (row) {
      const layout = row as LayoutRow;
      setData((layout.draft_data || starterLayouts[slug]) as Data);
      setLastSaved(layout.published_at);
      setStatus("Draft loaded");
    } else {
      setData(starterLayouts[slug] as Data);
      setLastSaved(null);
      setStatus("New layout · starter content loaded");
    }
    setLoading(false);
  }, []);

  useEffect(() => { void loadPage(page); }, [page, loadPage]);

  const saveDraft = useCallback(async (nextData: Data) => {
    if (!supabase) return;
    const { error } = await supabase.from("page_layouts").upsert({ slug: page, draft_data: nextData, updated_at: new Date().toISOString() }, { onConflict: "slug" });
    if (error) setStatus(`Draft not saved: ${error.message}`);
    else setStatus("Draft saved");
  }, [page]);

  const savePublished = useCallback(async (nextData: Data) => {
    if (!supabase) { setStatus("Supabase is not configured."); return; }
    const now = new Date().toISOString();
    const { error } = await supabase.from("page_layouts").upsert({ slug: page, draft_data: nextData, published_data: nextData, published_at: now, updated_at: now }, { onConflict: "slug" });
    if (error) setStatus(`Publish failed: ${error.message}`);
    else { setLastSaved(now); setStatus("Published layout saved. The public site will use it once its renderer is connected."); }
  }, [page]);

  const onChange = useCallback((nextData: Data) => {
    setData(nextData);
    setStatus("Unsaved changes");
  }, []);

  const pageLabel = useMemo(() => pages.find((item) => item.slug === page)?.label || "Page", [page]);

  return (
    <div className="visual-editor">
      <div className="editor-topbar">
        <a className="editor-brand" href="/">JG<span>/</span> EDITOR</a>
        <div className="editor-page-select">
          <label htmlFor="editor-page">EDIT PAGE</label>
          <select id="editor-page" value={page} onChange={(event) => setPage(event.target.value as PageSlug)}>
            {pages.map((item) => <option value={item.slug} key={item.slug}>{item.label}</option>)}
          </select>
        </div>
        <div className="editor-status"><span className={status.startsWith("Unsaved") ? "status-dot unsaved" : "status-dot"} />{status}</div>
        <button className="editor-save" onClick={() => void saveDraft(data)} disabled={loading}>SAVE DRAFT</button>
        <button className="editor-publish" onClick={() => void savePublished(data)} disabled={loading}>PUBLISH ↗</button>
      </div>
      <div className="editor-workspace">
        {loading ? <div className="editor-loading">Preparing {pageLabel.toLowerCase()}…</div> : (
          <Puck
            key={page}
            height="100%"
            config={portfolioConfig}
            data={data}
            onChange={onChange}
            onPublish={savePublished}
            headerTitle={pageLabel}
            headerPath={`/${page === "home" ? "" : page}`}
            viewports={[
              { width: 1440, label: "Desktop", icon: "Monitor" },
              { width: 768, label: "Tablet", icon: "Tablet" },
              { width: 390, label: "Mobile", icon: "Smartphone" },
            ]}
          />
        )}
      </div>
      <div className="editor-footnote">AUTOSAVE IS NOT ENABLED YET · SAVE DRAFT BEFORE LEAVING · {lastSaved ? `LAST PUBLISHED ${new Date(lastSaved).toLocaleDateString()}` : "NOT YET PUBLISHED"}</div>
    </div>
  );
}
