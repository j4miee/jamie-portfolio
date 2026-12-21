import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { defaultTokens } from "../components/GlobalStyles";

const fields:{key:keyof typeof defaultTokens;label:string;type?:"color"|"text"}[]=[
 {key:"blue",label:"Primary blue",type:"color"},{key:"ink",label:"Primary text",type:"color"},
 {key:"displaySize",label:"Display size"},{key:"h1Size",label:"Heading 1 size"},{key:"h2Size",label:"Heading 2 size"},{key:"h3Size",label:"Heading 3 size"},{key:"h4Size",label:"Heading 4 size"},
 {key:"bodySize",label:"Body size"},{key:"bodyLargeSize",label:"Large body size"},{key:"lineHeight",label:"Body line height"},{key:"letterSpacing",label:"Heading letter spacing"},{key:"buttonRadius",label:"Global button radius"},{key:"monoSize",label:"Mono label size"}
];
export default function GlobalStylesPage(){
 const [tokens,setTokens]=useState({...defaultTokens});
 const [status,setStatus]=useState("These values apply across every published page.");
 const [saved,setSaved]=useState(false);
 const [busy,setBusy]=useState(false);
 useEffect(()=>{if(!supabase)return;void supabase.from("page_layouts").select("draft_data,published_data").eq("slug","global-styles").maybeSingle().then(({data,error})=>{if(error){setStatus(error.message);return;}const stored=data?.draft_data?.tokens||data?.published_data?.tokens;if(stored){setTokens({...defaultTokens,...stored});setSaved(true);}});},[]);
 const update=(key:keyof typeof defaultTokens,value:string)=>setTokens(current=>({...current,[key]:value}));
 const save=async(publish:boolean)=>{if(!supabase)return;setBusy(true);const now=new Date().toISOString();const payload={slug:"global-styles",draft_data:{tokens},published_data:publish?{tokens}:undefined,published_at:publish?now:undefined,updated_at:now};const {error}=await supabase.from("page_layouts").upsert(payload,{onConflict:"slug"});setBusy(false);if(error){setStatus(error.message);return;}setSaved(true);setStatus(publish?"Global styles published across the site.":"Global style draft saved.");};
 return <main className="global-styles-page"><header className="cms-header"><Link to="/admin/editor">VISUAL EDITOR</Link><span>JAMIE GOUGH / DESIGN SYSTEM</span><nav><Link to="/admin/editor">PAGES</Link>　<Link to="/admin/styles">STYLES</Link>　<Link to="/admin/cms">CMS</Link>　<Link to="/admin">ADMIN</Link></nav></header><section className="global-styles-content"><span className="cms-kicker">SITE-WIDE DESIGN SYSTEM</span><h1>Global styles<span>.</span></h1><p className="global-style-status">{status}</p><div className="global-style-grid">{fields.map(field=><label key={field.key}>{field.label}<div className="global-style-input">{field.type==="color"&&<input type="color" value={tokens[field.key]} onChange={e=>update(field.key,e.target.value)}/>}<input type="text" value={tokens[field.key]} onChange={e=>update(field.key,e.target.value)}/></div></label>)}</div><div className="global-style-preview"><span>LIVE STYLE PREVIEW</span><h2 className="type-h2">A considered approach.</h2><p className="type-body">Changes to these named styles cascade to every element using the corresponding global class.</p><a className="editor-button editor-button-outline">BUTTON PREVIEW ↗</a></div><div className="global-style-actions"><button disabled={busy} onClick={()=>void save(false)}>SAVE DRAFT</button><button disabled={busy} onClick={()=>void save(true)}>PUBLISH SITE-WIDE ↗</button></div></section></main>;
}
