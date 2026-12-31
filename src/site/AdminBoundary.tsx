import { useLayoutEffect } from "react";
import Admin from "../pages/Admin";
import legacyCss from "../styles.css?inline";
import migratedCss from "../portfolio-migrated.css?inline";

// The old admin stylesheet is deliberately isolated from the portfolio.
// Remove the style node on exit so navigation never inherits legacy rules.
export default function AdminBoundary(){
 useLayoutEffect(()=>{
   const style=document.createElement("style");
   style.dataset.adminStyles="legacy";
   style.textContent=legacyCss+"\n"+migratedCss;
   document.head.append(style);
   return()=>style.remove();
 },[]);
 return <Admin/>;
}
