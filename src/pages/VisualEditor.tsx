import { useCallback, useEffect, useMemo, useState } from "react";
import { Puck } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { supabase } from "../lib/supabase";
import { portfolioConfig, starterLayouts } from "../editor/config";

type PageSlug=string;
type PageOption={slug:PageSlug;label:string};
type LayoutRow={slug:string;draft_data:Data;published_data:Data|null;published_at:string|null};
type Layer={type:string;props:Record<string,unknown>};
const defaultPages:PageOption[]=[{slug:"home",label:"Homepage"},{slug:"about",label:"About"},{slug:"works",label:"Works"}];
const blankLayout:Data={content:[{type:"Hero",props:{id:"page-hero"}},{type:"Statement",props:{id:"page-intro"}},{type:"Contact",props:{id:"page-contact"}}],root:{props:{}}};
const layoutFor=(slug:string)=>(starterLayouts as Record<string,Data>)[slug]||blankLayout;
const hydrateLayout=(layout:Data):Data=>{
 const components=portfolioConfig.components as Record<string,{defaultProps?:Record<string,unknown>}>;
 return {...layout,content:(layout.content||[]).map((item:any)=>{
  const defaults=components[item.type]?.defaultProps||{};
  return {...item,props:{...defaults,...(item.props||{})}};
 })} as Data;
};
const presets=[
 {label:"Intro set",items:["Hero","Statement"]},
 {label:"Work set",items:["ProjectFeature","ProjectGrid"]},
 {label:"Experience set",items:["Statement","ExperienceList"]},
 {label:"Contact set",items:["Contact"]},
];
const quickAdd=["Container","Stack","Columns","GridLayout","Heading","Paragraph","Link","Media","Hero","Statement","TextBlock","ImageBlock","ProjectGrid","ExperienceList","Spacer","Divider","CustomEmbed","Button","Contact"];
const labels:Record<string,string>={Container:"Container",Stack:"Stack",Columns:"Columns",GridLayout:"Grid",Heading:"Heading",Paragraph:"Paragraph",Link:"Link",Media:"Media",Hero:"Hero",Statement:"Statement",TextBlock:"Text",ImageBlock:"Image",ProjectFeature:"Featured project",ProjectGrid:"Project collection",ExperienceList:"Experience",Spacer:"Spacing",Divider:"Divider",CustomEmbed:"Custom code",Button:"Button",Contact:"Contact"};

export default function VisualEditor(){
 const [page,setPage]=useState<PageSlug>("home");
 const [pages,setPages]=useState<PageOption[]>(defaultPages);
 const [data,setData]=useState<Data>(starterLayouts.home as Data);
 const [loading,setLoading]=useState(true);
 const [status,setStatus]=useState("Loading page layout…");
 const [lastSaved,setLastSaved]=useState<string|null>(null);
 const [showLayers,setShowLayers]=useState(true);
 useEffect(()=>{
  if(!supabase)return;let alive=true;
  void supabase.from("site_pages").select("slug,title").order("sort_order").then(({data:rows})=>{
   if(alive&&rows?.length){const options=rows.map(row=>({slug:row.slug,label:row.title}));setPages(options);if(!options.some(option=>option.slug===page))setPage("home");}
  });
  return()=>{alive=false;};
 },[]);
 const loadPage=useCallback(async(slug:PageSlug)=>{
  if(!supabase){setStatus("Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.");setData(hydrateLayout(layoutFor(slug)));setLoading(false);return;}
  setLoading(true);setStatus("Loading page layout…");
  const {data:row,error}=await supabase.from("page_layouts").select("slug,draft_data,published_data,published_at").eq("slug",slug).maybeSingle();
  if(error){setStatus(error.message);setData(hydrateLayout(layoutFor(slug)));}
  else if(row){const layout=row as LayoutRow;setData(hydrateLayout((layout.draft_data||layoutFor(slug)) as Data));setLastSaved(layout.published_at);setStatus("Draft loaded");}
  else{setData(hydrateLayout(layoutFor(slug)));setLastSaved(null);setStatus("New layout · starter content loaded");}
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
 const layers=(data.content||[]) as Layer[];
 const updateLayers=(next:Layer[])=>{const nextData={...data,content:next} as Data;setData(nextData);setStatus("Unsaved changes");};
 const addLayer=(type:string)=>{
  const component=(portfolioConfig.components as Record<string,{defaultProps?:Record<string,unknown>}>)[type];
  if(!component)return;
  const props={...(component.defaultProps||{}),id:`section-${Date.now()}-${Math.random().toString(36).slice(2,7)}`};
  updateLayers([...layers,{type,props}]);
 };
 const addPreset=(items:string[])=>{
  const additions=items.flatMap((type,index)=>{
   const component=(portfolioConfig.components as Record<string,{defaultProps?:Record<string,unknown>}>)[type];
   return component?[{type,props:{...(component.defaultProps||{}),id:`section-${Date.now()}-${index}`}}]:[];
  });
  updateLayers([...layers,...additions]);
 };
 const moveLayer=(index:number,direction:-1|1)=>{
  const next=[...layers];const target=index+direction;if(target<0||target>=next.length)return;
  [next[index],next[target]]=[next[target],next[index]];updateLayers(next);
 };
 const removeLayer=(index:number)=>updateLayers(layers.filter((_,i)=>i!==index));
 const duplicateLayer=(index:number)=>{
  const item=layers[index];if(!item)return;
  const copy={type:item.type,props:{...item.props,id:`section-${Date.now()}`}};
  const next=[...layers];next.splice(index+1,0,copy);updateLayers(next);
 };
 const pageLabel=useMemo(()=>pages.find(item=>item.slug===page)?.label||"Page", [page,pages]);
 return <div className="visual-editor">
  <div className="editor-topbar">
   <a className="editor-brand" href="/">JG<span>/</span> EDITOR</a><nav className="admin-global-nav"><a href="/admin/editor">PAGES</a><a href="/admin/styles" className="editor-global-styles-link">GLOBAL STYLES ↗</a><a href="/admin/cms/projects">PROJECTS</a><a href="/admin/cms">COLLECTIONS</a><a href="/admin">ADMIN</a></nav>
   <div className="editor-page-select"><label htmlFor="editor-page">EDIT PAGE</label><select id="editor-page" value={page} onChange={event=>setPage(event.target.value)}>{pages.map(item=><option value={item.slug} key={item.slug}>{item.label}</option>)}</select></div>
   <div className="editor-status"><span className={status.startsWith("Unsaved")?"status-dot unsaved":"status-dot"}/>{status}</div>
   <button className="editor-save" onClick={()=>void saveDraft(data)} disabled={loading}>SAVE DRAFT</button>
   <button className="editor-publish" onClick={()=>void savePublished(data)} disabled={loading}>PUBLISH ↗</button>
  </div>
  <div className="editor-insertbar">
   <span>ADD SECTION</span>
   {quickAdd.map(type=><button key={type} onClick={()=>addLayer(type)}>+ {labels[type]||type}</button>)}
   <i/>
   <span>PRESETS</span>
   {presets.map(preset=><button className="preset-button" key={preset.label} onClick={()=>addPreset(preset.items)}>+ {preset.label}</button>)}
  </div>
  <div className="editor-layers">
   <button className="layers-toggle" onClick={()=>setShowLayers(value=>!value)}>{showLayers?"HIDE":"SHOW"} LAYERS <span>{layers.length}</span></button>
   {showLayers&&<div className="layers-list">{layers.map((layer,index)=><div className="layer-item" key={String(layer.props.id||index)}>
    <span className="layer-index">{String(index+1).padStart(2,"0")}</span><strong>{labels[layer.type]||layer.type}</strong>
    <button title="Move up" aria-label="Move up" disabled={index===0} onClick={()=>moveLayer(index,-1)}>↑</button>
    <button title="Move down" aria-label="Move down" disabled={index===layers.length-1} onClick={()=>moveLayer(index,1)}>↓</button>
    <button title="Duplicate section" aria-label="Duplicate section" onClick={()=>duplicateLayer(index)}>＋</button>
    <button title="Remove section" aria-label="Remove section" onClick={()=>removeLayer(index)}>×</button>
   </div>)}</div>}
  </div>
  <div className="editor-workspace">{loading?<div className="editor-loading">Preparing {pageLabel.toLowerCase()}…</div>:<Puck key={page} height="100%" config={portfolioConfig} data={data} onChange={onChange} onPublish={savePublished} headerTitle={pageLabel} headerPath={page==="home"?"/":`/${page}`} viewports={[{width:1440,label:"Desktop",icon:"Monitor"},{width:1024,label:"Tablet",icon:"Tablet"},{width:390,label:"Mobile",icon:"Smartphone"}]}/>}</div>
  <div className="editor-footnote">SAVE DRAFT BEFORE LEAVING · {lastSaved? `LAST PUBLISHED ${new Date(lastSaved).toLocaleDateString()}`:"NOT YET PUBLISHED"}</div>
 </div>;
}
