import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DocumentStyles, LayerTree, NavigationTree } from "./render";
import { locate, parseWorkspace, styleKeys, cssName } from "./model";
import type { Workspace } from "./model";
import { pathFor, keyFor, seedWorkspace } from "./seed";
import useReveal from "../site/useReveal";
import useParallax from "../site/useParallax";
import "./canvas.css";

export type CanvasState={type:"studio:render";workspace:Workspace;pageKey:string;selected:string|null;preview:boolean;scrollRequest:number};
export type CanvasEvent={type:"studio:ready"}|{type:"studio:pick";ids:string[];double:boolean}|{type:"studio:metrics";id:string;values:Record<string,string>;width:number;height:number}|{type:"studio:navigate";pageKey:string};

export default function StudioCanvas(){
  const [state,setState]=useState<CanvasState>({type:"studio:render",workspace:seedWorkspace,pageKey:"home",selected:null,preview:false,scrollRequest:0});
  const shell=useRef<HTMLDivElement>(null);
  const motion=useRef<HTMLDivElement>(null);
  const previous=useRef("");
  const previousScroll=useRef(0);
  const canReceive=window.parent!==window;
  const send=(message:CanvasEvent)=>{if(canReceive)window.parent.postMessage(message,window.location.origin);};
  useEffect(()=>{
    if(!canReceive)return;
    const receive=(event:MessageEvent)=>{
      if(event.source!==window.parent||event.origin!==window.location.origin||event.data?.type!=="studio:render")return;
      const data=event.data as CanvasState;
      const workspace=parseWorkspace(data.workspace,seedWorkspace);
      if(!workspace||!seedWorkspace.documents[data.pageKey]||data.pageKey.startsWith("shared-"))return;
      setState({...data,workspace,preview:!!data.preview});
    };
    window.addEventListener("message",receive);
    send({type:"studio:ready"});
    return()=>window.removeEventListener("message",receive);
  },[canReceive]);
  const {workspace,pageKey,preview,selected,scrollRequest}=state,path=pathFor(pageKey);
  const chosen=selected?locate(workspace,selected):undefined;
  const forceMenu=!preview&&!!chosen?.path.some(n=>n.kind==="menu-panel");
  useLayoutEffect(()=>{
    if(previous.current!==pageKey){window.scrollTo({top:0,behavior:"instant"});previous.current=pageKey;}
    const root=shell.current;if(!root)return;
    root.querySelectorAll("[data-studio-selected]").forEach(e=>e.removeAttribute("data-studio-selected"));
    let element=selected?root.querySelector<HTMLElement>('[data-studio-layer="'+CSS.escape(selected)+'"]'):null;
    if(element&&!preview){
      element.setAttribute("data-studio-selected","");
      if(previousScroll.current!==scrollRequest)element.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
    }
    previousScroll.current=scrollRequest;
    function measure(){
      if(!element||!selected||!element.isConnected)return;
      const style=getComputedStyle(element),rect=element.getBoundingClientRect();
      send({type:"studio:metrics",id:selected,values:Object.fromEntries(styleKeys.map(key=>[key,style.getPropertyValue(cssName(key))])),width:Math.round(rect.width),height:Math.round(rect.height)});
    }
    const frame=requestAnimationFrame(measure);
    const resize=new ResizeObserver(measure);
    if(element)resize.observe(element);
    return()=>{cancelAnimationFrame(frame);resize.disconnect();element=null;};
  },[workspace,pageKey,selected,preview,scrollRequest,forceMenu]);
  useReveal(motion,pageKey+":"+preview);
  useParallax(motion,pageKey+":"+preview);
  useEffect(()=>{
    if(!canReceive)return;
    const handle=(e:MouseEvent)=>{
      const target=e.target instanceof Element?e.target:null;
      if(!target)return;
      const menu=target.closest(".v2-menu-toggle");
      const a=target.closest<HTMLAnchorElement>("a");
      if(preview){
        if(e.type==="click"&&a){
          const raw=a.getAttribute("href")||"";
          if(raw.startsWith("#"))return;
          const key=keyFor(raw);
          if(key){e.preventDefault();e.stopPropagation();send({type:"studio:navigate",pageKey:key});}
          else {e.preventDefault();e.stopPropagation();} // External actions are disabled in preview.
        }
        return;
      }
      if(menu&&e.type==="click"){
        // The button still opens/ closes its real menu in edit mode.
        send({type:"studio:pick",ids:[menu.getAttribute("data-studio-layer")||""],double:false});
        return;
      }
      e.preventDefault();e.stopPropagation();
      const ids:string[]=[];
      for(let el:Element|null=target;el&&el!==shell.current;el=el.parentElement){const id=el.getAttribute("data-studio-layer");if(id)ids.unshift(id);}
      if(ids.length)send({type:"studio:pick",ids,double:e.type==="dblclick"});
    };
    document.addEventListener("click",handle,true);
    document.addEventListener("dblclick",handle,true);
    return()=>{document.removeEventListener("click",handle,true);document.removeEventListener("dblclick",handle,true);};
  },[preview,canReceive]);
  if(!canReceive)return <p style={{fontFamily:"system-ui",padding:24}}>Open this canvas from the portfolio editor.</p>;
  return <div ref={el=>{shell.current=el;motion.current=preview?el:null;}} className={"portfolio-v2 studio-canvas "+(preview?"studio-preview ":"studio-edit ")+(path==="/"?"is-home":"is-inner")+(path==="/works"?" is-archive":"")} id="top">
    <DocumentStyles workspace={workspace} pageKey={pageKey}/>
    <div className="v2-grid-lines" aria-hidden="true"><i/><i/></div>
    <NavigationTree layers={workspace.documents["shared-nav"]} path={path} forceOpen={forceMenu}/>
    <main id="main-content"><div className="v2-route-content" key={pageKey}><LayerTree layers={workspace.documents[pageKey]} path={path}/></div></main>
    <LayerTree layers={workspace.documents["shared-footer"]} path={path}/>
  </div>;
}
