import { useCallback, useEffect, useMemo, useState } from "react";
import { Puck } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { supabase } from "../lib/supabase";
import { portfolioConfig, starterLayouts } from "../editor/config";

type PageSlug=string;
type PageOption={slug:PageSlug;label:string};
type LayoutRow={slug:string;draft_data:Data;published_data:Data|null;published_at:string|null};
const defaultPages:PageOption[]=[{slug:"home",label:"Homepage"},{slug:"about",label:"About"},{slug:"works",label:"Works"}];
const blankLayout:Data={content:[{type:"Hero",props:{id:"page-hero"}},{type:"Statement",props:{id:"page-intro"}},{type:"Contact",props:{id:"page-contact"}}],root:{props:{}}};
const layoutFor=(slug:string)=>(starterLayouts as Record<string,Data>)[slug]||blankLayout;

export default function VisualEditor(){
 const [page,setPage]=useState<PageSlug>("home");
 const [pages,setPages]=useState<PageOption[]>(defaultPages);
 const [data,setData]=useState<Data>(starterLayouts.home as Data);
 const [loading,setLoading]=useState(true);
 const [status,setStatus]=useState("Loading page layout…");
 const [lastSaved,setLastSaved]=useState<string|null>(null);
 useEffect(()=>{
  if(!supabase)return;let alive=true;
  void supabase.from("site_pages").select("slug,title").order("sort_order").then(({data:rows})=>{
   if(alive&&rows?.length){const options=rows.map(row=>({slug:row.slug,label:row.title}));setPages(options);if(!options.some(option=>option.slug===page))setPage("home");}
  });
  return()=>{alive=false;};
 },[]);
 const loadPage=useCallback(async(slug:PageSlug)=>{
  if(!supabase){setStatus("Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.");setData(layoutFor(slug));setLoading(false);return;}
  setLoading(true);setStatus("Loading page layout…");
  const {data:row,error}=await supabase.from("page_layouts").select("slug,draft_data,published_data,published_at").eq("slug",slug).maybeSingle();
  if(error){setStatus(error.message);setData(layoutFor(slug));}
  else if(row){const layout=row as LayoutRow;setData((layout.draft_data||layoutFor(slug)) as Data);setLastSaved(layout.published_at);setStatus("Draft loaded");}
  else{setData(layoutFor(slug));setLastSaved(null);setStatus("New layout · starter content loaded");}
  setLoading(false);
 },[]);
 useEffect(()=>{void loadPage(page);},[page,loadPage]);
 const saveDraft=useCallback(async(nextData:Data)=>{
  if(!supabase)return;
  const {error}=await supabase.from("page_layouts").upsert({slug:page,draft_data:nextData,updated_at:new Date().toISOString()},{onConflict:"slug"});
  if(error)setStatus(`Draft not saved: ${error.message}`);else setStatus("Draft saved");
 },[page]);
 const savePublished=useCallback(async(nextData:Data)=>{
  if(!supabase){setStatus("Supabase is not configured.");return;}
  const now=new Date().toISOString();
  const [layoutResult,pageResult]=await Promise.all([
   supabase.from("page_layouts").upsert({slug:page,draft_data:nextData,published_data:nextData,published_at:now,updated_at:now},{onConflict:"slug"}),
   supabase.from("site_pages").update({is_published:true,updated_at:now}).eq("slug",page)
  ]);
  if(layoutResult.error)setStatus(`Publish failed: ${layoutResult.error.message}`);
  else if(pageResult.error)setStatus(`Layout saved, but page status could not be updated: ${pageResult.error.message}`);
  else{setLastSaved(now);setStatus("Published · live page updated");}
 },[page]);
 const onChange=useCallback((nextData:Data)=>{setData(nextData);setStatus("Unsaved changes");},[]);
 const pageLabel=useMemo(()=>pages.find(item=>item.slug===page)?.label||"Page", [page,pages]);
 return <div className="visual-editor">
  <div className="editor-topbar">
   <a className="editor-brand" href="/">JG<span>/</span> EDITOR</a>
   <div className="editor-page-select"><label htmlFor="editor-page">EDIT PAGE</label><select id="editor-page" value={page} onChange={event=>setPage(event.target.value)}>{pages.map(item=><option value={item.slug} key={item.slug}>{item.label}</option>)}</select></div>
   <div className="editor-status"><span className={status.startsWith("Unsaved")?"status-dot unsaved":"status-dot"}/>{status}</div>
   <button className="editor-save" onClick={()=>void saveDraft(data)} disabled={loading}>SAVE DRAFT</button>
   <button className="editor-publish" onClick={()=>void savePublished(data)} disabled={loading}>PUBLISH ↗</button>
  </div>
  <div className="editor-workspace">{loading?<div className="editor-loading">Preparing {pageLabel.toLowerCase()}…</div>:<Puck key={page} height="100%" config={portfolioConfig} data={data} onChange={onChange} onPublish={savePublished} headerTitle={pageLabel} headerPath={page==="home"?"/":`/${page}`} viewports={[{width:1440,label:"Desktop",icon:"Monitor"},{width:768,label:"Tablet",icon:"Tablet"},{width:390,label:"Mobile",icon:"Smartphone"}]}/>}</div>
  <div className="editor-footnote">SAVE DRAFT BEFORE LEAVING · {lastSaved? `LAST PUBLISHED ${new Date(lastSaved).toLocaleDateString()}`:"NOT YET PUBLISHED"}</div>
 </div>;
}
