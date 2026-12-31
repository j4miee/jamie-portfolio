import { createElement, Fragment } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "../site/Icons";
import FitText from "../site/FitText";
import Marquee from "../site/Marquee";
import { imageDimensions } from "../site/content";
import { cssName, safeUrl, tags, validStyle } from "./model";
import type { Layer, Workspace, Device } from "./model";
import { visibleDocs } from "./seed";
import { MenuToggle, ResponsiveNav, useResponsiveNav } from "./ResponsiveNav";

export function visible(layer:Layer,path:string) {
  const archive=path==="/works"||path==="/nav", hire=path==="/"||path==="/about";
  return !layer.hidden && (!layer.condition ||
    layer.condition==="archive"&&archive || layer.condition==="notArchive"&&!archive ||
    layer.condition==="notAbout"&&path!=="/about" || layer.condition==="hire"&&hire);
}
function textContent(layer:Layer):ReactNode {
  if(!layer.lineBreaks)return layer.text;
  return (layer.text||"").split("\n").map((line,i)=><Fragment key={i}>{i>0&&<br className={layer.lineBreaks==="desktop"?"v2-desktop-break":undefined}/ >}{line}</Fragment>);
}
export function LayerTree({layers,path}:{layers:Layer[];path:string}){
  return <>{layers.map(layer=><LayerView key={layer.id} layer={layer} path={path}/>)}</>;
}
function LayerView({layer,path}:{layer:Layer;path:string}){
  const nav=useResponsiveNav();
  if(!visible(layer,path))return null;
  const props={
    "data-studio-layer":layer.id,
    className:layer.className||undefined,
    id:layer.anchor,
    "aria-label":layer.label,
    "aria-hidden":layer.decorative?true:undefined,
    "data-reveal":layer.reveal?"":undefined,
    "data-parallax":layer.parallax
  };
  const {kind}=layer;
  const children=<>{textContent(layer)}<LayerTree layers={layer.children||[]} path={path}/></>;
  switch(kind){
    case "menu-toggle":return <MenuToggle layerId={layer.id} className={layer.className}/>;
    case "menu-panel":return <nav {...props} data-open={nav.open}>{children}</nav>;
    case "fit":return <FitText {...props}>{layer.text||""}</FitText>;
    case "arrow":return <Arrow {...props} direction={layer.direction||"up-right"}/>;
    case "marquee":return <Marquee layerId={layer.id} items={layer.items} speed={layer.speed} className={layer.className}/>;
    case "break":return <br {...props}/>;
    case "divider":return <hr {...props} style={{border:0,borderTop:"1px solid currentColor",margin:0}}/>;
    case "image":{
      const src=safeUrl(layer.src,true);
      if(!src)return <div {...props} className={"studio-empty-media "+(layer.className||"")}>Select an image</div>;
      return <img {...props} {...imageDimensions(src)} {...(src.endsWith("hero-texture.gif")?{width:1162,height:313}:src.endsWith("portrait.webp")?{width:596,height:596}:{})} src={src} alt={layer.alt||""} loading={layer.eager?"eager":"lazy"} fetchPriority={layer.eager?"high":"auto"} decoding="async"/>;
    }
    case "video":return safeUrl(layer.src,true)?<video {...props} src={safeUrl(layer.src,true)} controls playsInline preload="metadata"/>:<div {...props} className="studio-empty-media">Select a video</div>;
    case "link":{
      const hire=path==="/"||path==="/about";
      const href=safeUrl(hire&&layer.hireHref?layer.hireHref:layer.href);
      if(!href)return <span {...props}>{children}</span>;
      if(href.startsWith("/")&&!layer.newTab)return <Link {...props} to={href} onClick={nav.close}>{children}</Link>;
      return <a {...props} href={href} target={layer.newTab?"_blank":undefined} rel={layer.newTab?"noopener noreferrer":undefined}>{children}</a>;
    }
    default:{
      const tag=layer.tag&&tags.includes(layer.tag)?layer.tag:kind==="text"?"p":"div";
      return createElement(tag,props,children);
    }
  }
}
export function layoutCss(workspace:Workspace,key:string){
  const buckets:Record<Device,string[]>={base:[],tablet:[],mobile:[]};
  function visit(layers:Layer[]){
    for(const layer of layers){
      for(const bp of ["base","tablet","mobile"] as Device[]){
        const styles=layer.styles?.[bp];
        if(!styles)continue;
        const declarations=Object.entries(styles).filter(([k,v])=>validStyle(k,v)).map(([k,v])=>cssName(k)+":"+v+"!important").join(";");
        if(declarations&&/^[-\w]+$/.test(layer.id))buckets[bp].push('.portfolio-v2 [data-studio-layer="'+layer.id+'"]{'+declarations+'}');
      }
      visit(layer.children||[]);
    }
  }
  for(const doc of visibleDocs(key))visit(workspace.documents[doc]||[]);
  return buckets.base.join("\n")+"\n@media(max-width:1024px){"+buckets.tablet.join("\n")+"}\n@media(max-width:700px){"+buckets.mobile.join("\n")+"}";
}

export function DocumentStyles({workspace,pageKey}:{workspace:Workspace;pageKey:string}){
  return <style>{layoutCss(workspace,pageKey)}</style>;
}

export function NavigationTree({layers,path,forceOpen=false}:{layers:Layer[];path:string;forceOpen?:boolean}){return <ResponsiveNav path={path} forceOpen={forceOpen}><LayerTree layers={layers} path={path}/></ResponsiveNav>;}
