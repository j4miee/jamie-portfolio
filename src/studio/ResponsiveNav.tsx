import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
const NavContext=createContext({open:false,toggle:()=>{},close:()=>{}});
export const useResponsiveNav=()=>useContext(NavContext);
export function ResponsiveNav({children,path,forceOpen=false}:{children:ReactNode;path:string;forceOpen?:boolean}){
  const [open,setOpen]=useState(false);
  useEffect(()=>{setOpen(false);},[path]);
  useEffect(()=>{
    const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    const media=window.matchMedia("(max-width: 1024px)");
    const resize=()=>{if(!media.matches)setOpen(false);};
    window.addEventListener("keydown",close);
    media.addEventListener("change",resize);
    return()=>{window.removeEventListener("keydown",close);media.removeEventListener("change",resize);};
  },[]);
  return <NavContext.Provider value={{open:forceOpen||open,toggle:()=>setOpen(v=>!v),close:()=>setOpen(false)}}>{children}</NavContext.Provider>;
}
export function MenuToggle({layerId,className}:{layerId:string;className?:string}){
  const nav=useResponsiveNav();
  return <button type="button" data-studio-layer={layerId} className={"v2-menu-toggle "+(className||"")} aria-expanded={nav.open} aria-controls="compact-nav" aria-label={nav.open?"Close menu":"Open menu"} onClick={nav.toggle}>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">{nav.open?<path d="M5 5l14 14M19 5 5 19"/>:<path d="M3 5h18M9 12h12M15 19h6"/>}</svg>
  </button>;
}
