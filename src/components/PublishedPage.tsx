import { useEffect, useState } from "react";
import { Render } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { portfolioConfig, starterLayouts, hydratePortfolioLayout } from "../editor/config";
import { supabase } from "../lib/supabase";
import Footer from "./Footer";

export default function PublishedPage({slug}:{slug:keyof typeof starterLayouts}){
  const [published,setPublished]=useState<{slug:string;data:Data}|null>(null);
  useEffect(()=>{
    let alive=true;
    if(supabase)void supabase.from("page_layouts").select("published_data").eq("slug",slug).maybeSingle().then(({data:row})=>{
      if(alive)setPublished(row?.published_data?{slug,data:row.published_data as Data}:null);
    });
    return()=>{alive=false;};
  },[slug]);
  const layout=published?.slug===slug?published.data:starterLayouts[slug];
  const data=hydratePortfolioLayout({...layout,content:(layout.content||[]).filter(item=>item.type!=="Navigation")});
  return <><Render config={portfolioConfig} data={data}/><Footer/></>;
}
