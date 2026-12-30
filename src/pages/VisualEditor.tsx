import { useCallback, useEffect, useMemo, useState } from "react";
import { Puck } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { supabase } from "../lib/supabase";
import { portfolioConfig, starterLayouts, EditorViewportContext, hydratePortfolioLayout } from "../editor/config";
import { originalProjects } from "../content/portfolio";
import { ProjectPageContext, type ProjectPageData } from "../editor/ProjectPageBlocks";
import { starterProjectLayout, mergeProjectLayout, projectLayoutOverrides } from "../editor/projectLayout";

type PageSlug=string;
type PageOption={slug:PageSlug;label:string};
type LayoutRow={slug:string;draft_data:Data;published_data:Data|null;published_at:string|null};
type Layer={type:string;props:Record<string,any>};
const childLayers=(layer:Layer):Layer[]=>Object.values(layer.props||{}).flatMap(value=>Array.isArray(value)?value.filter((item:any)=>item&&typeof item.type==="string"&&item.props).map((item:any)=>item as Layer):[]);
const layerNames:Record<string,string>={Navigation:"Site navigation",Container:"Container",Stack:"Stack / Flex",Columns:"Columns",GridLayout:"Grid",Heading:"Heading",Paragraph:"Paragraph",Link:"Link / CTA",Media:"Image / Media",Hero:"Hero section",HeroMeta:"Text · Metadata",HeroText:"Text · Display line",HeroDescription:"Text · Paragraph",HeroScrollCue:"Text · Scroll cue",SkillsMarquee:"Scrolling skills marquee",MarqueeTag:"Marquee tag",HeroKicker:"Hero kicker",HeroDisplay:"Hero display",Statement:"Editorial statement",TextBlock:"Text block",ImageBlock:"Image",ProjectFeature:"Featured project",ProjectGrid:"Project collection",ExperienceList:"Experience",Spacer:"Spacer",Divider:"Divider",CustomEmbed:"Embed",Button:"Button",Contact:"Contact"};
const defaultPages:PageOption[]=[{slug:"home",label:"Homepage"},{slug:"about",label:"About"},{slug:"works",label:"Works"}];
const blankLayout:Data={content:[{type:"Hero",props:{id:"page-hero"}},{type:"Statement",props:{id:"page-intro"}},{type:"Contact",props:{id:"page-contact"}}],root:{props:{}}};
const layoutFor=(slug:string)=>(starterLayouts as Record<string,Data>)[slug]||blankLayout;
const hydrateLayout=(layout:Data,slug:string):Data=>{
 const components=portfolioConfig.components as Record<string,{defaultProps?:Record<string,unknown>}>;
 const content=(layout.content||[]).map((item:any)=>{
  const stored=item.props||{};
  const defaults=components[item.type]?.defaultProps||{};
  const props={...defaults,...stored};
  if(item.type==="Hero"){
   const id=String(stored.id||"hero");
   props.kicker=Array.isArray(stored.kicker)?stored.kicker:[
    {type:"HeroMeta",props:{id:id+"-meta-left",text:stored.eyebrow??"INDEPENDENT DESIGNER",align:"left"}},
    {type:"HeroMeta",props:{id:id+"-meta-right",text:stored.location??"MANCHESTER, UK",align:"right"}}
   ];
   props.display=Array.isArray(stored.display)?stored.display:[
    {type:"HeroText",props:{id:id+"-name",text:stored.firstLine??"JAMIE",weight:"light",align:"left"}},
    {type:"HeroText",props:{id:id+"-surname",text:stored.secondLine??"GOUGH",weight:"bold",align:"right"}}
   ];
   props.introduction=Array.isArray(stored.introduction)?stored.introduction:[
    {type:"HeroDescription",props:{id:id+"-description",text:stored.description??"Multimedia designer based in Manchester. Focussed on brand systems, motion, web and experience design."}},
    {type:"HeroScrollCue",props:{id:id+"-scroll-cue",label:"SCROLL TO EXPLORE ↓"}}
   ];
   delete props.eyebrow;delete props.location;delete props.firstLine;delete props.secondLine;delete props.description;
  }
  return {...item,props};
 });
 if(slug==="home"&&!content.some((item:any)=>item.type==="SkillsMarquee")){const heroIndex=content.findIndex((item:any)=>item.type==="Hero");content.splice(heroIndex>=0?heroIndex+1:0,0,{type:"SkillsMarquee",props:{id:"home-skills-marquee"}});}
 const navigation={type:"Navigation",props:{id:"site-navigation",editorPreview:true,previewPath:slug==="home"?"/":"/"+slug}};
 if(!content.some((item:any)=>item.type==="Navigation"))content.unshift(navigation);
 else {const index=content.findIndex((item:any)=>item.type==="Navigation");content[index]={...content[index],props:{...content[index].props,editorPreview:true,previewPath:slug==="home"?"/":"/"+slug}};}
 return hydratePortfolioLayout({...layout,content} as Data);
};
const presets=[
 {label:"Intro set",items:["Hero","Statement"]},
 {label:"Work set",items:["ProjectFeature","ProjectGrid"]},
 {label:"Experience set",items:["Statement","ExperienceList"]},
 {label:"Contact set",items:["Contact"]},
];
const quickAdd=["OriginalHero","OriginalProfile","OriginalWorksIndex","OriginalBanner","OriginalWorkLink","OriginalContact","Container","Stack","Columns","GridLayout","Heading","Paragraph","Link","Media","Hero","Statement","TextBlock","ImageBlock","ProjectGrid","ExperienceList","SkillsMarquee","Spacer","Divider","CustomEmbed","Button","Contact"];
const labels:Record<string,string>={Navigation:"Site navigation",Container:"Container",Stack:"Stack",Columns:"Columns",GridLayout:"Grid",Heading:"Heading",Paragraph:"Paragraph",Link:"Link",Media:"Media",Hero:"Hero",Statement:"Statement",TextBlock:"Text",ImageBlock:"Image",ProjectFeature:"Featured project",ProjectGrid:"Project collection",ExperienceList:"Experience",SkillsMarquee:"Skills marquee",Spacer:"Spacing",Divider:"Divider",CustomEmbed:"Custom code",Button:"Button",Contact:"Contact"};

export default function VisualEditor(){
 const [page,setPage]=useState<PageSlug>("home");
 const [pages,setPages]=useState<PageOption[]>(defaultPages);
 const [projectRecords,setProjectRecords]=useState<ProjectPageData[]>(supabase?[]:originalProjects);
 const [editorViewportWidth,setEditorViewportWidth]=useState(1440);
 const [data,setData]=useState<Data>(starterLayouts.home);
 const [editorRevision,setEditorRevision]=useState(0);
 const [loading,setLoading]=useState(true);
 const [status,setStatus]=useState("Loading page layout…");
 const [lastSaved,setLastSaved]=useState<string|null>(null);
 const [activePanel,setActivePanel]=useState<"pages"|"layers"|"add">("layers");
 const [addSearch,setAddSearch]=useState("");
 const [expandedLayers,setExpandedLayers]=useState<Set<string>>(new Set());
 useEffect(()=>{
  if(!supabase)return;let alive=true;
  void supabase.from("site_pages").select("slug,title").order("sort_order").then(({data:rows})=>{
   if(alive&&rows?.length){const options=rows.map(row=>({slug:row.slug,label:row.title}));setPages(options);if(!options.some(option=>option.slug===page))setPage("home");}
  });
  void supabase.from("projects").select("id,title,slug,year,year_label,category,tags,categories,cover_image,image_alt,description,summary,challenge,deliverables,content").order("sort_order").then(({data:rows})=>{if(alive)setProjectRecords((rows||[]) as ProjectPageData[]);});
  return()=>{alive=false;};
 },[]);
 const loadPage=useCallback(async(slug:PageSlug)=>{
  if(!supabase){setStatus("Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.");setData(hydrateLayout(layoutFor(slug),slug));setLoading(false);return;}
  setLoading(true);setStatus("Loading page layout…");
  if(slug==="project-master"||slug.startsWith("project:")){
   const masterResult=await supabase.from("page_layouts").select("draft_data,published_at").eq("slug","project-master").maybeSingle();
   const master=(masterResult.data?.draft_data||starterProjectLayout) as Data;
   if(slug==="project-master"){setData(master);setLastSaved(masterResult.data?.published_at||null);setStatus("Project master loaded");}
   else{
    const projectSlug=slug.slice(8);
    const overrideResult=await supabase.from("page_layouts").select("draft_data,published_at").eq("slug","project:"+projectSlug).maybeSingle();
    setData(mergeProjectLayout(master,(overrideResult.data?.draft_data||null) as Data|null));
    setLastSaved(overrideResult.data?.published_at||masterResult.data?.published_at||null);
    setStatus(overrideResult.data?"Project-specific overrides loaded":"Using project master · no local overrides");
   }
   setLoading(false);return;
  }
  const {data:row,error}=await supabase.from("page_layouts").select("slug,draft_data,published_data,published_at").eq("slug",slug).maybeSingle();
  if(error){setStatus(error.message);setData(hydrateLayout(layoutFor(slug),slug));}
  else if(row){const layout=row as LayoutRow;setData(hydrateLayout((layout.draft_data||layoutFor(slug)) as Data,slug));setLastSaved(layout.published_at);setStatus("Draft loaded");}
  else{setData(hydrateLayout(layoutFor(slug),slug));setLastSaved(null);setStatus("New layout · starter content loaded");}
  setLoading(false);
 },[]);
 useEffect(()=>{void loadPage(page);},[page,loadPage]);
 const saveDraft=useCallback(async(nextData:Data)=>{
  if(!supabase)return;
  let storedData=nextData;
  if(page.startsWith("project:")){
   const masterResult=await supabase.from("page_layouts").select("draft_data").eq("slug","project-master").maybeSingle();
   storedData=projectLayoutOverrides((masterResult.data?.draft_data||starterProjectLayout) as Data,nextData);
  }
  const {error}=await supabase.from("page_layouts").upsert({slug:page,draft_data:storedData,updated_at:new Date().toISOString()},{onConflict:"slug"});
  if(error)setStatus(`Draft not saved: ${error.message}`);else setStatus("Draft saved");
 },[page]);
 const savePublished=useCallback(async(nextData:Data)=>{
  if(!supabase){setStatus("Supabase is not configured.");return;}
  const now=new Date().toISOString();
  let storedData=nextData;
  if(page.startsWith("project:")){
   const masterResult=await supabase.from("page_layouts").select("draft_data").eq("slug","project-master").maybeSingle();
   storedData=projectLayoutOverrides((masterResult.data?.draft_data||starterProjectLayout) as Data,nextData);
  }
  const layoutResult=await supabase.from("page_layouts").upsert({slug:page,draft_data:storedData,published_data:storedData,published_at:now,updated_at:now},{onConflict:"slug"});
  const pageResult=page.startsWith("project:")||page==="project-master"?{error:null}:await supabase.from("site_pages").update({is_published:true,updated_at:now}).eq("slug",page);
  if(layoutResult.error)setStatus(`Publish failed: ${layoutResult.error.message}`);
  else if(pageResult.error)setStatus(`Layout saved, but page status could not be updated: ${pageResult.error.message}`);
  else{setLastSaved(now);setStatus("Published · live page updated");}
 },[page]);
 const onChange=useCallback((nextData:Data)=>{setData(nextData);setStatus("Unsaved changes");},[]);
 const layers=(data.content||[]) as Layer[];
 useEffect(()=>{
  if(loading)return;
  const expanded=new Set<string>();
  const visit=(items:Layer[],depth=0)=>{
   items.forEach((layer,index)=>{
    const id=String(layer.props?.id||`${depth}-${index}-${layer.type}`);
    const children=childLayers(layer);
    if(children.length){expanded.add(id);visit(children,depth+1);}
   });
  };
  visit(layers);
  setExpandedLayers(expanded);
 },[page,loading]);
 const toggleLayer=(id:string)=>setExpandedLayers(current=>{const next=new Set(current);if(next.has(id))next.delete(id);else next.add(id);return next;});
 const renderLayerTree=(items:Layer[],depth=0):any=>items.map((layer,index)=>{const id=String(layer.props?.id||`${depth}-${index}-${layer.type}`);const children=childLayers(layer);const expanded=expandedLayers.has(id);return <div className="editor-tree-node" key={id}><div className={`editor-tree-row ${depth===0?"root":""}`} style={{"--tree-depth":depth} as React.CSSProperties}><button className="editor-tree-disclosure" aria-label={expanded?"Collapse layer":"Expand layer"} disabled={!children.length} onClick={()=>toggleLayer(id)}>{children.length?(expanded?"⌄":"›"):""}</button><span className="editor-tree-type">{layer.type==="Container"||layer.type==="Stack"||layer.type==="Columns"||layer.type==="GridLayout"?"▱":layer.type==="HeroText"||layer.type==="HeroMeta"||layer.type==="Paragraph"||layer.type==="Heading"||layer.type==="HeroDescription"?"T":layer.type==="Media"||layer.type==="ImageBlock"?"▧":"◇"}</span><span className="editor-tree-name">{layerNames[layer.type]||layer.type}</span><small>{children.length?`${children.length}`:""}</small>{depth===0&&<span className="editor-tree-actions"><button title="Move up" disabled={index===0} onClick={()=>moveLayer(index,-1)}>↑</button><button title="Move down" disabled={index===layers.length-1} onClick={()=>moveLayer(index,1)}>↓</button><button title="Duplicate" onClick={()=>duplicateLayer(index)}>＋</button><button title="Delete" onClick={()=>removeLayer(index)}>×</button></span>}</div>{expanded&&children.length>0&&<div className="editor-tree-children">{renderLayerTree(children,depth+1)}</div>}</div>;});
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
 const pageLabel=useMemo(()=>page==="project-master"?"Project master":page.startsWith("project:")?(projectRecords.find(p=>p.slug===page.slice(8))?.title||"Project page"):pages.find(item=>item.slug===page)?.label||"Page", [page,pages,projectRecords]);
 const isProjectPage=page==="project-master"||page.startsWith("project:");
 const previewProject=page.startsWith("project:")?projectRecords.find(p=>p.slug===page.slice(8))||null:projectRecords[0]||null;
 return <div className="visual-editor editor-v2">
  <header className="editor-topbar">
   <a className="editor-brand" href="/" aria-label="Return to website">JG<span>/</span><small>STUDIO</small></a>
   <div className="editor-breadcrumb"><span>WEBSITE</span><i>/</i><strong>{pageLabel}</strong></div>
   <div className="editor-status"><span className={status.startsWith("Unsaved")?"status-dot unsaved":"status-dot"}/>{status}</div>
   <div className="editor-actions">{!isProjectPage&&page in starterLayouts&&<button className="editor-save" disabled={loading} onClick={()=>{if(window.confirm("Load the migrated original-site layout into the editor? This replaces the current unsaved canvas only. Save draft or Publish when ready.")){setData(hydrateLayout(layoutFor(page),page));setEditorRevision(r=>r+1);setStatus("Unsaved · original site layout loaded");}}}>Load original layout</button>}<a className="editor-exit" href="/admin">EXIT</a><button className="editor-save" onClick={()=>void saveDraft(data)} disabled={loading}>Save draft</button><button className="editor-publish" onClick={()=>void savePublished(data)} disabled={loading}>Publish ↗</button></div>
  </header>
  <div className="editor-shell">
   <aside className="editor-sidebar">
    <div className="editor-sidebar-tabs" role="tablist" aria-label="Editor panels">
     <button className={activePanel==="pages"?"active":""} onClick={()=>setActivePanel("pages")}><span>01</span> Pages</button>
     <button className={activePanel==="layers"?"active":""} onClick={()=>setActivePanel("layers")}><span>02</span> Layers <em>{layers.length}</em></button>
     <button className={activePanel==="add"?"active":""} onClick={()=>setActivePanel("add")}><span>03</span> Add</button>
    </div>
    <div className="editor-sidebar-content">
     {activePanel==="pages"&&<section className="editor-panel"><div className="editor-panel-heading"><span>WEBSITE</span><small>{pages.length} PAGES</small></div><p className="editor-panel-intro">Choose a page to edit.</p>
      {pages.map(item=><button key={item.slug} className={"editor-page-row "+(page===item.slug?"selected":"")} onClick={()=>setPage(item.slug)}><span>{item.label}</span><small>/{item.slug==="home"?"":item.slug}</small><b>↗</b></button>)}
      <div className="editor-panel-note">Page structure and content are edited independently. Global styles apply across the site.</div>
      <div className="editor-project-pages">
       <div className="editor-panel-heading"><span>PROJECT PAGES</span><small>{projectRecords.length} ITEMS</small></div>
       <button className={"editor-page-row "+(page==="project-master"?"selected":"")} onClick={()=>setPage("project-master")}><span>Project master</span><small>Applies to all</small><b>↗</b></button>
       <label className="editor-project-select">EDIT INDIVIDUAL PROJECT
        <select value={page.startsWith("project:")?page.slice(8):""} onChange={e=>e.target.value&&setPage("project:"+e.target.value)}>
         <option value="">Choose a project…</option>
         {projectRecords.map(project=><option key={project.slug} value={project.slug}>{project.title}</option>)}
        </select>
       </label>
       {page.startsWith("project:")&&<button className="editor-page-row selected" onClick={()=>setPage("project-master")}>← Back to master template</button>}
      </div><a className="editor-panel-link" href="/admin/styles">Open global styles ↗</a>
     </section>}
     {activePanel==="layers"&&<section className="editor-panel"><div className="editor-panel-heading"><span>LAYERS</span><small>{layers.length} ROOT ITEMS</small></div><p className="editor-panel-intro">Expand containers and sections to inspect their individual elements. Select an element on the canvas to edit its properties.</p>
      <div className="editor-layer-tree">{renderLayerTree(layers)}</div>
      {!layers.length&&<p className="editor-empty">No elements yet. Add an element to start building.</p>}
     </section>}
     {activePanel==="add"&&<section className="editor-panel"><div className="editor-panel-heading"><span>INSERT ELEMENT</span><small>BUILD</small></div><input className="editor-add-search" value={addSearch} onChange={event=>setAddSearch(event.target.value)} placeholder="Search elements…" aria-label="Search elements"/>
      <div className="editor-add-group"><span>LAYOUT</span>{quickAdd.filter(type=>["Container","Stack","Columns","GridLayout","Spacer","Divider"].includes(type)).filter(type=>(labels[type]||type).toLowerCase().includes(addSearch.toLowerCase())).map(type=><button key={type} onClick={()=>addLayer(type)}><b>＋</b>{labels[type]||type}<small>Layout</small></button>)}</div>
      <div className="editor-add-group"><span>CONTENT</span>{quickAdd.filter(type=>["Heading","Paragraph","Link","Media","TextBlock","ImageBlock","Button","CustomEmbed"].includes(type)).filter(type=>(labels[type]||type).toLowerCase().includes(addSearch.toLowerCase())).map(type=><button key={type} onClick={()=>addLayer(type)}><b>＋</b>{labels[type]||type}<small>Content</small></button>)}</div>
      <div className="editor-add-group"><span>PORTFOLIO</span>{quickAdd.filter(type=>["Hero","Statement","ProjectFeature","ProjectGrid","ExperienceList","Contact"].includes(type)).filter(type=>(labels[type]||type).toLowerCase().includes(addSearch.toLowerCase())).map(type=><button key={type} onClick={()=>addLayer(type)}><b>＋</b>{labels[type]||type}<small>Portfolio</small></button>)}</div>
      <div className="editor-presets"><span>START WITH A PRESET</span>{presets.map(preset=><button key={preset.label} onClick={()=>addPreset(preset.items)}>＋ {preset.label}</button>)}</div>
     </section>}
    </div>
    <footer className="editor-sidebar-footer"><span>JG / PORTFOLIO BUILDER</span><small>V 02.01</small></footer>
   </aside>
   <main className="editor-canvas-area">
    <div className="editor-canvas-toolbar"><div><span className="canvas-live-dot"/><strong>{pageLabel}</strong><small>/{page==="home"?"":page}</small></div><span>CANVAS PREVIEW</span><div className="canvas-toolbar-right"><span>{lastSaved?"PUBLISHED "+new Date(lastSaved).toLocaleDateString():"NOT PUBLISHED"}</span></div></div>
    <div className="editor-workspace">{loading?<div className="editor-loading">Preparing {pageLabel.toLowerCase()}…</div>:<EditorViewportContext.Provider value={editorViewportWidth}><ProjectPageContext.Provider value={isProjectPage?previewProject:null}><Puck key={page+":"+editorRevision} height="100%" config={portfolioConfig} data={data} onChange={onChange} onPublish={savePublished} onAction={(_action:any,appState:any)=>setEditorViewportWidth(Number(appState?.ui?.viewports?.current?.width)||1440)} headerTitle={pageLabel} headerPath={page==="home"?"/":isProjectPage?"/works/"+(previewProject?.slug||"project"): "/"+page} viewports={[{width:1440,label:"Desktop",icon:"Monitor"},{width:1024,label:"Tablet",icon:"Tablet"},{width:390,label:"Mobile",icon:"Smartphone"}]}/></ProjectPageContext.Provider></EditorViewportContext.Provider>}</div>
   </main>
  </div>
  <div className="editor-footnote">SAVE DRAFT BEFORE LEAVING · {lastSaved?"LAST PUBLISHED "+new Date(lastSaved).toLocaleDateString():"NOT YET PUBLISHED"}</div>
 </div>;
}
