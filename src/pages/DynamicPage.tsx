import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Render } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { portfolioConfig } from "../editor/config";
import { supabase } from "../lib/supabase";
export default function DynamicPage(){
 const {slug=""}=useParams();const [data,setData]=useState<Data|null>(null);const [checked,setChecked]=useState(false);
 useEffect(()=>{let alive=true;setData(null);setChecked(false);if(!supabase){setChecked(true);return;}
 void Promise.all([
  supabase.from("site_pages").select("slug,is_published").eq("slug",slug).eq("is_published",true).maybeSingle(),
  supabase.from("page_layouts").select("published_data").eq("slug",slug).maybeSingle()
 ]).then(([page,layout])=>{if(!alive)return;if(page.data&&layout.data?.published_data)setData(layout.data.published_data as Data);setChecked(true);});
 return()=>{alive=false;};
 },[slug]);
 if(data)return <Render config={portfolioConfig} data={data}/>;
 if(!checked)return <main className="dynamic-page-state">LOADING PAGE…</main>;
 return <main className="dynamic-page-state"><span>404 / PAGE NOT FOUND</span><a href="/">RETURN HOME ↗</a></main>;
}
