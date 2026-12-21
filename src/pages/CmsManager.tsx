import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { FormEvent } from "react";
import { supabase } from "../lib/supabase";

type Collection="site_navigation"|"projects"|"experience"|"site_pages";
type Row=Record<string,any>;
const collections:{id:Collection;label:string;fields:{key:string;label:string;type?:"text"|"textarea"|"number"|"checkbox"}[]}[]=[
 {id:"site_navigation",label:"Navigation",fields:[{key:"label",label:"Label"},{key:"href",label:"Link / URL"},{key:"sort_order",label:"Order",type:"number"},{key:"is_visible",label:"Visible",type:"checkbox"},{key:"opens_new_tab",label:"Open in new tab",type:"checkbox"}]},
 {id:"projects",label:"Projects",fields:[{key:"title",label:"Project title"},{key:"slug",label:"Slug"},{key:"category",label:"Category"},{key:"year",label:"Year"},{key:"cover_image",label:"Cover image URL"},{key:"image_alt",label:"Image description"},{key:"project_url",label:"Project URL"},{key:"description",label:"Description",type:"textarea"},{key:"sort_order",label:"Order",type:"number"},{key:"is_featured",label:"Featured",type:"checkbox"},{key:"is_published",label:"Published",type:"checkbox"}]},
 {id:"experience",label:"Experience",fields:[{key:"role",label:"Role"},{key:"organisation",label:"Organisation"},{key:"date_label",label:"Date label"},{key:"description",label:"Description",type:"textarea"},{key:"sort_order",label:"Order",type:"number"},{key:"is_visible",label:"Visible",type:"checkbox"}]},
 {id:"site_pages",label:"Pages",fields:[{key:"title",label:"Page title"},{key:"slug",label:"Page slug"},{key:"route",label:"Page URL"},{key:"sort_order",label:"Order",type:"number"},{key:"is_published",label:"Published",type:"checkbox"}]},
];
const empty=(collection:typeof collections[number])=>Object.fromEntries(collection.fields.map(f=>[f.key,f.type==="checkbox"?false:f.type==="number"?0:""]));
export default function CmsManager(){
 const [active,setActive]=useState<Collection>("projects");
 const [rows,setRows]=useState<Row[]>([]);
 const [form,setForm]=useState<Row>({});
 const [editing,setEditing]=useState<string|null>(null);
 const [loading,setLoading]=useState(false);
 const [message,setMessage]=useState("Select a collection to manage your site content.");
 const collection=collections.find(c=>c.id===active)!;
 const load=useCallback(async()=>{
  if(!supabase){setMessage("Supabase is not configured.");return;}
  setLoading(true);
  const {data,error}=await supabase.from(active).select("*").order("sort_order");
  if(error)setMessage(error.message);else{setRows(data||[]);setMessage(`${data?.length||0} items loaded`);}
  setLoading(false);
 },[active]);
 useEffect(()=>{void load();setForm(empty(collection));setEditing(null);},[load,active]);
 const update=(key:string,value:any)=>setForm(current=>({...current,[key]:value}));
 const save=async(event:FormEvent)=>{
  event.preventDefault();if(!supabase)return;
  setLoading(true);
  const payload={...form,updated_at:new Date().toISOString()};
  const query=editing
    ?supabase.from(active).update(payload).eq("id",editing)
    :supabase.from(active).insert(payload);
  const {error}=await query;
  setLoading(false);
  if(error){setMessage(error.message);return;}
  setMessage(editing?"Changes saved":"Item created");
  setEditing(null);setForm(empty(collection));await load();
 };
 const edit=(row:Row)=>{setEditing(row.id);setForm(Object.fromEntries(collection.fields.map(f=>[f.key,row[f.key]??(f.type==="checkbox"?false:"")])));};
 const remove=async(id:string)=>{
  if(!supabase||!window.confirm("Delete this item? This cannot be undone."))return;
  const {error}=await supabase.from(active).delete().eq("id",id);
  setMessage(error?error.message:"Item deleted");if(!error)await load();
 };
 return <main className="cms-manager">
  <header className="cms-header"><Link to="/admin/editor">VISUAL EDITOR</Link><span>JAMIE GOUGH / ADMIN</span><nav><Link to="/admin/editor">PAGES</Link>　<Link to="/admin/cms/projects">PROJECTS</Link>　<Link to="/admin/cms">COLLECTIONS</Link>　<Link to="/admin">DASHBOARD</Link></nav></header>
  <section className="cms-content">
   <div className="cms-title-row"><div><span className="cms-kicker">SITE CONTENT / CMS</span><h1>Collections<span>.</span></h1></div><span className="cms-status">{message}</span></div>
   <div className="cms-tabs">{collections.map(item=><button key={item.id} className={active===item.id?"active":""} onClick={()=>setActive(item.id)}>{item.label}<span>{item.id===active?rows.length:""}</span></button>)}</div>
   <div className="cms-layout">
    <section className="cms-list"><div className="cms-list-head"><span>{collection.label.toUpperCase()}</span><span>{rows.length} ITEMS</span></div>
     {loading?<p className="cms-empty">Loading collection…</p>:rows.length?rows.map(row=><article className="cms-row" key={row.id}><div><strong>{row.title||row.label||row.role||"Untitled"}</strong><small>{row.href||row.category||row.organisation||row.date_label||""}</small></div><div className="cms-row-actions"><button onClick={()=>edit(row)}>EDIT</button><button onClick={()=>void remove(row.id)}>DELETE</button></div></article>):<p className="cms-empty">No items yet. Add your first {collection.label.toLowerCase()} item.</p>}
    </section>
    <form className="cms-form" onSubmit={save}><div className="cms-form-heading"><span>{editing?"EDIT ITEM":"NEW ITEM"}</span><span>{editing?"UPDATE":"CREATE"}</span></div>
     {collection.fields.map(field=><label className={field.type==="checkbox"?"cms-check":""} key={field.key}>{field.type==="checkbox"?<><input type="checkbox" checked={!!form[field.key]} onChange={e=>update(field.key,e.target.checked)}/>{field.label}</>:<>{field.label}{field.type==="textarea"?<textarea value={form[field.key]??""} onChange={e=>update(field.key,e.target.value)} rows={3}/>:<input type={field.type==="number"?"number":"text"} value={form[field.key]??""} onChange={e=>update(field.key,field.type==="number"?Number(e.target.value):e.target.value)} required={!["description","image_alt"].includes(field.key)}/>}</>}</label>)}
     <div className="cms-form-actions"><button type="submit" disabled={loading}>{loading?"SAVING…":editing?"SAVE CHANGES ↗":"ADD TO COLLECTION ↗"}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setForm(empty(collection));}}>CANCEL</button>}</div>
    </form>
   </div>
  </section>
 </main>;
}
