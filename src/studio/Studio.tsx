import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowDown, ArrowUp, ArrowLeft, ChevronRight, Copy, Eye, EyeOff, Frame, Grid2X2, Image as ImageIcon, Layers, LayoutList, Link2, Menu, Monitor, Plus, Redo2, Search, Smartphone, Tablet, Trash2, Type, Undo2, Video, X, Minus, PanelLeftClose, PanelRightClose, FolderOpen, CirclePlay, RotateCcw, ExternalLink, Check, MoveLeft, MoveRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { add, canContain, duplicate, isContainer, locate, move, mutate, newLayer, remove, safeUrl, validStyle } from "./model";
import type { Device, Layer, LayerKind, StyleKey, Workspace } from "./model";
import { docLabel, pageOptions, seedWorkspace, visibleDocs } from "./seed";
import { readLayout, writeLayout } from "./storage";
import type { CanvasEvent, CanvasState } from "./Canvas";
import Inspector, { assets } from "./Inspector";
import type { Metrics } from "./Inspector";
import "./studio.css";

const iconMap:Record<LayerKind,LucideIcon>={frame:Frame,stack:LayoutList,grid:Grid2X2,text:Type,fit:Type,link:Link2,image:ImageIcon,video:Video,arrow:ArrowDown,marquee:MoveRight,divider:Minus,break:Minus,"menu-toggle":Menu,"menu-panel":Menu};
const inserts:LayerKind[]=["frame","stack","grid","text","fit","image","video","link","marquee","divider","arrow"];
const breakpoints:Record<Device,{label:string;width:number;icon:LucideIcon}>={base:{label:"Desktop",width:1440,icon:Monitor},tablet:{label:"Tablet",width:985,icon:Tablet},mobile:{label:"Phone",width:390,icon:Smartphone}};
const fingerprint=(value:Workspace)=>JSON.stringify(value);
const equal=(a:Workspace,b:Workspace)=>a===b||fingerprint(a)===fingerprint(b);
const errorText=(err:unknown)=>err instanceof Error?err.message:String(err);
function IconButton({label,children,onClick,disabled=false,active=false}:{label:string;children:ReactNode;onClick:()=>void;disabled?:boolean;active?:boolean}){
 return <button type="button" className={"st-icon-button"+(active?" active":"")} title={label} aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>;
}
function invalidWorkspace(workspace:Workspace):string|undefined{
 function visit(layers:Layer[]):string|undefined{
  for(const layer of layers){
   for(const styles of Object.values(layer.styles||{}))for(const [key,val] of Object.entries(styles))if(val&&!validStyle(key,val))return layer.name+": invalid "+key;
   for(const key of ["src","href","hireHref"] as const)if(layer[key]&&!safeUrl(layer[key],key==="src"))return layer.name+": invalid "+key;
   const child=visit(layer.children||[]);if(child)return child;
  }
 }
 for(const layers of Object.values(workspace.documents)){const error=visit(layers);if(error)return error;}
}

export default function Studio(){
 useLayoutEffect(()=>{
  const legacy=document.querySelector<HTMLStyleElement>("style[data-admin-styles=legacy]");
  if(!legacy)return;
  legacy.disabled=true;
  return()=>{legacy.disabled=false;};
 },[]);
 const [workspace,setWorkspace]=useState<Workspace>(seedWorkspace);
 const current=useRef(workspace);
 const [page,setPage]=useState("home");
 const [selected,setSelected]=useState<string|null>(null);
 const [scope,setScope]=useState<string|null>(null);
 const [expanded,setExpanded]=useState<Set<string>>(new Set());
 const [panel,setPanel]=useState<"layers"|"pages"|"insert"|"assets">("layers");
 const [query,setQuery]=useState("");
 const [device,setDevice]=useState<Device>("base");
 const [zoom,setZoom]=useState("fit");
 const [preview,setPreview]=useState(false);
 const [leftOpen,setLeftOpen]=useState(true);
 const [rightOpen,setRightOpen]=useState(true);
 const [metrics,setMetrics]=useState<Metrics|null>(null);
 const [scrollRequest,setScrollRequest]=useState(0);
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [loadError,setLoadError]=useState("");
 const [saved,setSaved]=useState(fingerprint(seedWorkspace));
 const [revision,setRevision]=useState(0);
 const [publishedRevision,setPublishedRevision]=useState<number|null>(null);
 const [notice,setNotice]=useState("");
 const [drag,setDrag]=useState<{id:string;target?:string;position?:"before"|"after"|"inside"}|null>(null);
 const past=useRef<Workspace[]>([]);
 const future=useRef<Workspace[]>([]);
 const lastGroup=useRef<{key:string;time:number}|null>(null);
 const [historyVersion,setHistoryVersion]=useState(0);
 const iframe=useRef<HTMLIFrameElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const [size,setSize]=useState({width:800,height:600});
 const dirty=useMemo(()=>fingerprint(workspace)!==saved,[workspace,saved]);
 const found=selected?locate(workspace,selected):undefined;
 const currentPage=pageOptions.find(p=>p.key===page)||pageOptions[0];
 const viewportWidth=breakpoints[device].width;
 const fit=Math.max(.15,Math.min(1,(size.width-32)/viewportWidth));
 const scale=zoom==="fit"?fit:Math.max(.15,Math.min(1,Number(zoom)/100));
 const canvasHeight=Math.max(250,Math.floor((size.height-32)/scale));

 const setDocument=(next:Workspace)=>{current.current=next;setWorkspace(next);};
 const commit=useCallback((next:Workspace,group?:string)=>{
  if(equal(next,current.current))return;
  const now=Date.now(),last=lastGroup.current;
  if(!group||!last||last.key!==group||now-last.time>800)past.current=[...past.current.slice(-49),current.current];
  lastGroup.current=group?{key:group,time:now}:null;
  future.current=[];current.current=next;setWorkspace(next);setHistoryVersion(v=>v+1);setNotice("");
 },[]);
 const undo=useCallback(()=>{
  const next=past.current.pop();if(!next)return;
  future.current.push(current.current);lastGroup.current=null;current.current=next;setWorkspace(next);setHistoryVersion(v=>v+1);
 },[]);
 const redo=useCallback(()=>{
  const next=future.current.pop();if(!next)return;
  past.current.push(current.current);lastGroup.current=null;current.current=next;setWorkspace(next);setHistoryVersion(v=>v+1);
 },[]);
 const load=useCallback(async()=>{
  setLoading(true);setLoadError("");setNotice("");
  try{
   const [draft,published]=await Promise.all([readLayout("draft"),readLayout("published")]);
   const next=draft?.workspace||published?.workspace||seedWorkspace;
   setDocument(next);setSaved(fingerprint(next));setRevision(draft?.revision||0);setPublishedRevision(published?.revision||null);
   past.current=[];future.current=[];setHistoryVersion(v=>v+1);setSelected(null);setScope(null);
  }catch(err){setLoadError(errorText(err));}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{
  const el=stage.current;if(!el)return;
  const observer=new ResizeObserver(()=>setSize({width:el.clientWidth,height:el.clientHeight}));
  observer.observe(el);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!dirty)return;
  const prevent=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
  window.addEventListener("beforeunload",prevent);
  return()=>window.removeEventListener("beforeunload",prevent);
 },[dirty]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.target instanceof HTMLElement&&(e.target.matches("input,textarea,select")||e.target.isContentEditable))return;
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="z"){e.preventDefault();if(e.shiftKey)redo();else undo();}
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="y"){e.preventDefault();redo();}
   if(e.key==="Escape"){setScope(null);setSelected(null);}
  };
  window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
 },[undo,redo]);
 const changePage=useCallback((key:string)=>{
  setPage(key);setSelected(null);setScope(null);setMetrics(null);setExpanded(new Set());setNotice("");
 },[]);
 function selectLayer(id:string|null,scroll=true){
  setSelected(id);setMetrics(null);
  if(!id)return;
  const item=locate(current.current,id);
  if(!item)return;
  setExpanded(old=>new Set([...old,...item.path.slice(0,-1).map(l=>l.id)]));
  if(scroll)setScrollRequest(v=>v+1);
  setRightOpen(true);
 }
 const selectTree=(id:string)=>{setScope(locate(current.current,id)?.parent?.id||null);selectLayer(id);};
 function expand(id:string){setExpanded(old=>{const next=new Set(old);if(next.has(id))next.delete(id);else next.add(id);return next;});}
 const state:CanvasState={type:"studio:render",workspace,pageKey:page,selected,preview,scrollRequest};
 const stateRef=useRef(state);stateRef.current=state;
 const send=()=>iframe.current?.contentWindow?.postMessage(stateRef.current,window.location.origin);
 useEffect(()=>send(),[workspace,page,selected,preview,scrollRequest]);
 const receiveRef=useRef<(message:CanvasEvent)=>void>(()=>{});
 receiveRef.current=message=>{
  if(message.type==="studio:ready"){send();return;}
  if(message.type==="studio:metrics"){if(message.id===selected)setMetrics(message);return;}
  if(message.type==="studio:navigate"){if(pageOptions.some(p=>p.key===message.pageKey))changePage(message.pageKey);return;}
  if(message.type==="studio:pick"&&!preview){
   const ids=message.ids.filter(id=>!!locate(current.current,id));
   if(!ids.length)return;
   const idx=scope?ids.indexOf(scope):-1;
   const next=ids[Math.min(ids.length-1,idx+1)]||ids[0];
   if(message.double){
    const at=ids.indexOf(next),layer=locate(current.current,next)?.layer;
    if(layer&&isContainer(layer)){setScope(next);setExpanded(old=>new Set([...old,next]));selectLayer(ids[at+1]||next,false);}
    else{selectLayer(next,false);setNotice("Edit the selected element in Properties.");}
   }else{if(scope&&idx<0)setScope(null);selectLayer(next,false);}
  }
 };
 useEffect(()=>{
  const handle=(e:MessageEvent)=>{if(e.origin!==window.location.origin||e.source!==iframe.current?.contentWindow||!e.data||!String(e.data.type).startsWith("studio:"))return;receiveRef.current(e.data as CanvasEvent);};
  window.addEventListener("message",handle);return()=>window.removeEventListener("message",handle);
 },[]);
 const updateLayer=(patch:Partial<Layer>,group?:string)=>{
  if(!selected)return;commit(mutate(current.current,selected,layer=>({...layer,...patch})),group?selected+":"+group:undefined);
 };
 function setStyle(key:StyleKey,value:string){
  if(!selected)return;commit(mutate(current.current,selected,layer=>{
   const rules={...layer.styles?.[device]};
   if(value.trim())rules[key]=value;else delete rules[key];
   return{...layer,styles:{...layer.styles,[device]:rules}};
  }),selected+":"+device+":"+key);
 }
 function insertLayer(kind:LayerKind,src?:string){
  const layer=newLayer(kind);
  if(src){layer.src=src;layer.alt=src.split("/").pop()?.replace(/\.[^.]+$/,"").replaceAll("-"," ")||"";layer.name="Image · "+layer.alt;}
  const item=selected?locate(current.current,selected):undefined;
  const doc=item?.doc||page;
  let parent=item&&canContain(item.layer,layer)?item.layer.id:item?.parent?.id;
  let next=add(current.current,doc,parent,layer);
  if(next===current.current){parent=undefined;next=add(current.current,doc,undefined,layer);}
  if(!locate(next,layer.id))return;
  commit(next);setScope(parent||null);selectLayer(layer.id);setPanel("layers");setQuery("");
 }
 function relocate(direction:-1|1){
  if(!found)return;const siblings=found.parent?.children||workspace.documents[found.doc];
  if(found.index+direction<0||found.index+direction>=siblings.length)return;
  commit(move(current.current,found.layer.id,found.doc,found.parent?.id,found.index+(direction===1?2:-1)));
 }
 function outdent(){
  if(!found?.parent)return;const parent=locate(current.current,found.parent.id);if(!parent)return;
  commit(move(current.current,found.layer.id,found.doc,parent.parent?.id,parent.index+1));setScope(parent.parent?.id||null);
 }
 function makeCopy(){if(!selected)return;const result=duplicate(current.current,selected);if(result){commit(result.workspace);selectLayer(result.id);}}
 function deleteSelected(){
  if(!selected||!found)return;
  commit(remove(current.current,selected));setScope(found.parent?.id||null);selectLayer(found.parent?.id||null);
 }
 function wrapSelected(){
  if(!selected||!found)return;
  const container=newLayer("stack");container.name="Stack · "+found.layer.name;
  let next=add(current.current,found.doc,found.parent?.id,container);
  if(!locate(next,container.id))return;
  next=move(next,container.id,found.doc,found.parent?.id,found.index);
  next=move(next,selected,found.doc,container.id,0);
  commit(next);setScope(container.id);selectLayer(selected);setExpanded(v=>new Set([...v,container.id]));
 }
 function setAsset(src:string){
  if(found?.layer.kind==="image"||found?.layer.kind==="video"){updateLayer({src});setPanel("layers");setQuery("");}
  else insertLayer("image",src);
 }
 async function saveLayout(publish:boolean){
  if(loading||loadError||busy)return;
  const error=invalidWorkspace(current.current);if(error){setNotice("Fix before saving: "+error);return;}
  if(publish&&!window.confirm("Publish this workspace to the live portfolio? All page and shared navigation changes will become public."))return;
  setBusy(true);
  try{
   const snapshot=current.current;const result=await writeLayout(snapshot,revision,publish);
   setSaved(fingerprint(snapshot));setRevision(result.revision);
   if(publish)setPublishedRevision(result.revision);
   setNotice(publish?"Published successfully. The live site will load this version.":"Draft saved. The public site is unchanged.");
  }catch(err){setNotice("Save failed: "+errorText(err));}
  finally{setBusy(false);}
 }
 const reset=()=>{
  const doc=found?.doc||page;
  if(!window.confirm("Restore "+docLabel(doc)+" to the original design? You can undo before saving."))return;
  commit({...current.current,documents:{...current.current.documents,[doc]:seedWorkspace.documents[doc]}});
  selectLayer(null);setScope(null);
 };
 function dropOn(e:DragEvent,layer:Layer,doc:string){
  e.preventDefault();e.stopPropagation();
  const id=e.dataTransfer.getData("text/plain")||drag?.id;if(!id||id===layer.id){setDrag(null);return;}
  const target=locate(current.current,layer.id);if(!target)return;
  const pos=drag?.position||"after";
  const next=move(current.current,id,doc,pos==="inside"?layer.id:target.parent?.id,pos==="inside"?(layer.children?.length||0):target.index+(pos==="after"?1:0));
  if(!equal(next,current.current)){commit(next);setScope(locate(next,id)?.parent?.id||null);selectLayer(id);if(pos==="inside")setExpanded(old=>new Set([...old,layer.id]));}
  else setNotice("That layer cannot be moved into this position.");
  setDrag(null);
 }
 function renderTree(layers:Layer[],doc:string,depth=0):ReactNode{
  return layers.filter(layer=>!query||matches(layer,query)).map(layer=>{
   const Icon=iconMap[layer.kind],hasChildren=!!layer.children?.length,open=expanded.has(layer.id)||!!query;
   const active=selected===layer.id;
   const rowClass="st-tree-row"+(active?" selected":"")+(layer.hidden?" hidden-layer":"")+(drag?.target===layer.id?" drop-"+drag.position:"");
   return <div key={layer.id} className="st-tree-branch">
    <div className={rowClass} style={{paddingLeft:8+depth*15}} draggable onDragStart={e=>{e.dataTransfer.setData("text/plain",layer.id);e.dataTransfer.effectAllowed="move";setDrag({id:layer.id});}} onDragEnd={()=>setDrag(null)}
      onDragOver={e=>{if(!drag)return;e.preventDefault();e.dataTransfer.dropEffect="move";const box=e.currentTarget.getBoundingClientRect(),y=(e.clientY-box.top)/box.height;const item=locate(current.current,drag.id);const position=y<.28?"before":y>.72?"after":item&&canContain(layer,item.layer)?"inside":"after";if(drag.target!==layer.id||drag.position!==position)setDrag({...drag,target:layer.id,position});}} onDrop={e=>dropOn(e,layer,doc)}>
      <button className="st-disclosure" tabIndex={hasChildren?0:-1} disabled={!hasChildren} aria-label={(open?"Collapse ":"Expand ")+layer.name} onClick={()=>expand(layer.id)}>{hasChildren&&<ChevronRight className={open?" rotated":""} size={13}/>}</button>
      <button type="button" className="st-layer-button" aria-label={"Select "+layer.name} onClick={()=>selectTree(layer.id)} onDoubleClick={()=>{if(isContainer(layer)){setScope(layer.id);setExpanded(old=>new Set([...old,layer.id]));}}}><Icon size={15}/><span>{layer.name}</span></button>
      {layer.hidden&&<EyeOff size={13}/>}
      {active&&<span className="st-selected-dot"/>}
    </div>
    {hasChildren&&open&&renderTree(layer.children!,doc,depth+1)}
   </div>;
  });
 }
 function matches(layer:Layer,q:string):boolean{return layer.name.toLowerCase().includes(q.toLowerCase())||!!layer.children?.some(child=>matches(child,q));}
 const status=loading?"Loading workspace":loadError?"Storage unavailable":busy?"Saving…":dirty?"Unsaved changes":revision?(publishedRevision===revision?"Published":"Draft saved"):"Original layout";
 const undoAvailable=historyVersion>=0&&past.current.length>0,redoAvailable=future.current.length>0;
 return <div className={"st-app"+(preview?" st-preview-mode":"")}>
  <header className="st-top">
   <div className="st-brand"><RouterLink to="/admin" title="Back to admin" aria-label="Back to admin" onClick={e=>{if(dirty&&!window.confirm("Leave without saving your draft?"))e.preventDefault();}}><ArrowLeft size={17}/></RouterLink><span className="st-monogram">JG</span><span>Layout studio</span></div>
   <div className="st-page-menu"><select aria-label="Page" value={page} onChange={e=>changePage(e.target.value)}>{pageOptions.map(p=><option key={p.key} value={p.key}>{p.label}</option>)}</select></div>
   <div className="st-top-right"><span className={"st-status"+(dirty?" dirty":"")} role="status"><span/>{status}</span>
    <button className="st-secondary" onClick={()=>void saveLayout(false)} disabled={loading||busy||!!loadError}>Save draft</button>
    <button className="st-primary" onClick={()=>void saveLayout(true)} disabled={loading||busy||!!loadError}>Publish <ArrowUp size={15}/></button>
   </div>
  </header>
  <div className="st-toolbar">
   <div className="st-toolbar-group"><IconButton label={leftOpen?"Hide layers":"Show layers"} active={leftOpen} onClick={()=>setLeftOpen(v=>!v)}><PanelLeftClose size={17}/></IconButton><span className="st-separator"/><IconButton label="Undo" disabled={!undoAvailable} onClick={undo}><Undo2 size={18}/></IconButton><IconButton label="Redo" disabled={!redoAvailable} onClick={redo}><Redo2 size={18}/></IconButton><IconButton label="Insert layer" onClick={()=>{setLeftOpen(true);setPanel("insert");setQuery("");}}><Plus size={18}/></IconButton></div>
   <div className="st-toolbar-group st-device-group">{(Object.entries(breakpoints) as [Device,typeof breakpoints[Device]][]).map(([key,bp])=><IconButton key={key} label={bp.label+" viewport"} active={device===key} onClick={()=>{setDevice(key);setZoom("fit");}}><bp.icon size={18}/></IconButton>)}<span className="st-separator"/><select aria-label="Canvas zoom" className="st-zoom" value={zoom} onChange={e=>setZoom(e.target.value)}><option value="fit">Fit · {Math.round(fit*100)}%</option><option value="100">100%</option><option value="75">75%</option><option value="50">50%</option><option value="25">25%</option></select></div>
   <div className="st-toolbar-group"><button className={"st-preview-btn"+(preview?" active":"")} onClick={()=>setPreview(v=>!v)}><CirclePlay size={16}/>{preview?"Edit layout":"Preview"}</button><IconButton label={rightOpen?"Hide properties":"Show properties"} active={rightOpen} onClick={()=>setRightOpen(v=>!v)}><PanelRightClose size={17}/></IconButton><a href={currentPage.path} target="_blank" rel="noopener noreferrer" className="st-live-link" title="Open live page"><ExternalLink size={16}/></a></div>
  </div>
  {(notice||loadError)&&<div className={"st-banner"+(loadError||notice.startsWith("Save failed")?" error":"")} role="status">{loadError?"Layout storage could not be loaded: "+loadError:notice}{loadError&&<button onClick={()=>void load()}>Retry</button>}<button aria-label="Dismiss message" disabled={!!loadError} onClick={()=>setNotice("")}><X size={15}/></button></div>}
  <div className="st-workspace" style={{gridTemplateColumns:(leftOpen&&!preview?"254px ":"0px ")+"minmax(0,1fr) "+(rightOpen&&!preview?"300px":"0px")}}>
    <aside className="st-left" aria-label="Layers panel" hidden={!leftOpen||preview}>
      <nav className="st-tabs">{([{id:"layers",icon:Layers,label:"Layers"},{id:"pages",icon:FolderOpen,label:"Pages"},{id:"insert",icon:Plus,label:"Insert"},{id:"assets",icon:ImageIcon,label:"Assets"}] as const).map(p=><button key={p.id} title={p.label} className={panel===p.id?"active":""} onClick={()=>{setPanel(p.id);setQuery("");}}><p.icon size={15}/>{p.label}</button>)}</nav>
      <div className="st-search"><Search size={15}/><input aria-label={"Search "+panel} value={query} placeholder={"Search "+panel} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery("")}><X size={14}/></button>}</div>
      {panel==="layers"&&<>
       <div className="st-layer-toolbar"><span>{found?found.layer.kind:"Layers"}</span><IconButton label="Move layer up" disabled={!found} onClick={()=>relocate(-1)}><ArrowUp size={14}/></IconButton><IconButton label="Move layer down" disabled={!found} onClick={()=>relocate(1)}><ArrowDown size={14}/></IconButton><IconButton label="Duplicate layer" disabled={!found} onClick={makeCopy}><Copy size={14}/></IconButton><IconButton label={found?.layer.hidden?"Show layer":"Hide layer"} disabled={!found} onClick={()=>updateLayer({hidden:!found?.layer.hidden})}>{found?.layer.hidden?<EyeOff size={14}/>:<Eye size={14}/>}</IconButton><IconButton label="Delete layer" disabled={!found} onClick={deleteSelected}><Trash2 size={14}/></IconButton></div>
       <div className="st-tree-scroll">{visibleDocs(page).map(doc=><section className="st-doc-group" key={doc}><div className="st-doc-heading"><span>{docLabel(doc)}</span><button title="Add frame to document" aria-label={"Add frame to "+docLabel(doc)} onClick={()=>{const layer=newLayer("frame");commit(add(current.current,doc,undefined,layer));selectLayer(layer.id);setScope(null);}}><Plus size={14}/></button></div>{renderTree(workspace.documents[doc]||[],doc)}</section>)}</div>
       <div className="st-left-bottom"><button disabled={!found} onClick={wrapSelected}><Layers size={14}/> Wrap in stack</button><button disabled={!found?.parent} onClick={outdent}><MoveLeft size={14}/> Move out</button><button onClick={reset}><RotateCcw size={14}/> Reset {found?.doc.startsWith("shared-")?"shared":"page"} layout</button></div>
      </>}
      {panel==="pages"&&<div className="st-panel-scroll">{pageOptions.filter(p=>p.label.toLowerCase().includes(query.toLowerCase())).map(p=><button key={p.key} className={"st-page-item"+(page===p.key?" active":"")} onClick={()=>changePage(p.key)}><span>{p.label}</span>{page===p.key&&<Check size={15}/>}</button>)}</div>}
      {panel==="insert"&&<div className="st-panel-scroll"><p className="st-panel-note">Insert into the selected frame, or the current page.</p><div className="st-insert-grid">{inserts.filter(k=>k.includes(query.toLowerCase())).map(kind=>{const Icon=iconMap[kind];return <button key={kind} onClick={()=>insertLayer(kind)}><Icon size={25}/><span>{kind==="fit"?"Fitted text":kind}</span></button>;})}</div></div>}
      {panel==="assets"&&<div className="st-panel-scroll"><p className="st-panel-note">Select a bundled artwork to replace the current image, or add an image layer.</p><div className="st-assets-grid">{assets.filter(src=>src.toLowerCase().includes(query.toLowerCase())).map(src=><button key={src} onClick={()=>setAsset(src)} title={src}><img src={src} alt="" loading="lazy"/><span>{src.split("/").pop()}</span></button>)}</div></div>}
    </aside>
    <main className="st-canvas-area">
      <div className="st-canvas-breadcrumb"><button onClick={()=>{setScope(null);selectLayer(null);}}>{currentPage.label}</button>{found?.path.map(layer=><span key={layer.id}><ChevronRight size={12}/><button onClick={()=>{setScope(locate(current.current,layer.id)?.parent?.id||null);selectLayer(layer.id);}}>{layer.name}</button></span>)}<small>{viewportWidth}px · {Math.round(scale*100)}%</small></div>
      <div className="st-stage" ref={stage}><div className="st-frame-wrap" style={{width:viewportWidth*scale,height:canvasHeight*scale}}><iframe title="Live portfolio canvas" ref={iframe} src="/__studio-canvas" onLoad={send} style={{width:viewportWidth,height:canvasHeight,transform:"scale("+scale+")"}}/></div></div>
      <div className="st-canvas-footer">{preview?"Interactive preview · internal links and scrolling enabled":"Click a block to select · double-click to enter its frames · drag layers to reorder"}<span>{device==="base"?"Base styles":device==="tablet"?"Tablet overrides":"Phone overrides"}</span></div>
    </main>
    <aside className="st-right" aria-label="Properties" hidden={!rightOpen||preview}>
      <div className="st-properties-title"><span>Properties</span><small>{device.toUpperCase()==="BASE"?"BASE":device.toUpperCase()}</small></div>
      <div className="st-inspector-scroll">{found?<Inspector key={found.layer.id} layer={found.layer} device={device} metrics={metrics} update={updateLayer} setStyle={setStyle} openAssets={()=>{setLeftOpen(true);setPanel("assets");setQuery("");}} resetStyles={()=>updateLayer({styles:{...found.layer.styles,[device]:{}}})}/>:<div className="st-empty"><Frame size={28}/><h3>Select a layer</h3><p>Click the canvas or a layer in the tree. Double-click a section to edit its nested frames.</p></div>}</div>
    </aside>
  </div>
 </div>;
}
