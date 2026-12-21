import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Render } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { portfolioConfig } from "../editor/config";
import { supabase } from "../lib/supabase";

export default function PublishedPage({slug,fallback}:{slug:string;fallback:ReactNode}){
  const [data,setData]=useState<Data|null>(null);
  useEffect(()=>{
    let alive=true;
    setData(null);
    if(!supabase)return;
    void supabase.from("page_layouts").select("published_data").eq("slug",slug).maybeSingle().then(({data:row})=>{
      if(alive&&row?.published_data){
        const published=row.published_data as Data;
        setData({...published,content:(published.content||[]).map((item:any)=>item.type==="Navigation"?{...item,props:{...item.props,editorPreview:false}}:item)} as Data);
      }
    });
    return()=>{alive=false;};
  },[slug]);
  return data?<Render config={portfolioConfig} data={data}/>:<>{fallback}</>;
}
