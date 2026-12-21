import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";

type NavItem={id:string;label:string;href:string;sort_order:number;opens_new_tab:boolean};
const defaults:NavItem[]=[
  {id:"works",label:"works",href:"/works",sort_order:1,opens_new_tab:false},
  {id:"about",label:"about",href:"/about",sort_order:2,opens_new_tab:false},
];

export default function SiteNavigation({onBack,previewPath}:{onBack:()=>void;previewPath?:string}){
  const [items,setItems]=useState<NavItem[]>(defaults);
  const [menuOpen,setMenuOpen]=useState(false);
  const location=useLocation();
  const currentPath=previewPath||location.pathname;
  useEffect(()=>{
    let alive=true;
    if(supabase){
      void supabase.from("site_navigation").select("id,label,href,sort_order,opens_new_tab").eq("is_visible",true).order("sort_order").then(({data})=>{
        if(alive&&data?.length)setItems(data as NavItem[]);
      });
    }
    return()=>{alive=false;};
  },[]);
  useEffect(()=>setMenuOpen(false),[currentPath]);
  return <header className="site-header">
    <button className="header-back" onClick={onBack} aria-label={location.pathname==="/"?"Scroll to selected work":"Go back"}><span className={"header-back-arrow "+(currentPath==="/"?"arrow-down":"arrow-left")} aria-hidden="true">{currentPath==="/"?"↓":"←"}</span></button>
    <div className="header-main">
      <Link className="wordmark" to="/">JAMIE GOUGH</Link>
      <nav className={menuOpen?"site-nav is-open":"site-nav"} aria-label="Main navigation">
        {items.map(item=>item.opens_new_tab
          ? <a key={item.id} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
          : <Link key={item.id} to={item.href} className={currentPath===item.href||currentPath.startsWith(item.href+"/")?"is-active":""}>{item.label}</Link>)}
      </nav>
    </div>
    <button className="nav-toggle" onClick={()=>setMenuOpen(value=>!value)} aria-expanded={menuOpen} aria-label={menuOpen?"Close navigation":"Open navigation"}><span/><span/></button>
    <a className="header-email" href="mailto:hello@jamiegough.com" aria-label="Email Jamie">@</a>
  </header>;
}
