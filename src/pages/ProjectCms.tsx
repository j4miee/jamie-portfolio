import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { ChangeEvent, FormEvent } from "react";
import { supabase } from "../lib/supabase";

type Media = { id:string; type:"image"|"video"; url:string; alt:string; caption:string; width:"normal"|"wide" };
type Section = { id:string; heading:string; body:string; mediaId:string };
type Project = { id:string; title:string; slug:string; category:string; year:string; cover_image:string; image_alt:string; description:string; challenge:string; deliverables:string[]; tags:string[]; content:any; sort_order:number; is_featured:boolean; is_published:boolean };
const blank:Omit<Project,"id">={title:"",slug:"",category:"",year:new Date().getFullYear().toString(),cover_image:"",image_alt:"",description:"",challenge:"",deliverables:[],tags:[],content:{media:[],sections:[],titleTag:"h1",titleStyle:"type-h1"},sort_order:0,is_featured:false,is_published:false};
const asList=(v:string)=>v.split(",").map(x=>x.trim()).filter(Boolean);
const slugify=(v:string)=>v.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export default function ProjectCms({embedded=false}:{embedded?:boolean}){
 const [projects,setProjects]=useState<Project[]>([]);
 const [form,setForm]=useState<any>(blank);
 const [media,setMedia]=useState<Media[]>([]);
 const [sections,setSections]=useState<Section[]>([]);
 const [editing,setEditing]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("Manage project content, media and page structure.");
 const load=useCallback(async()=>{
  if(!supabase)return;
  setBusy(true);
  const {data,error}=await supabase.from("projects").select("*").order("sort_order");
  if(error)setMessage(error.message);else setProjects((data||[]) as Project[]);
  setBusy(false);
 },[]);
 useEffect(()=>{void load();},[load]);
 const start=(p?:Project)=>{
  if(!p){setEditing(null);setForm({...blank,sort_order:projects.length+1});setMedia([]);setSections([]);return;}
  setEditing(p.id);setForm({...p,tags:p.tags||[],deliverables:p.deliverables||[]});
  set("titleTag",p.content?.titleTag||"h1");set("titleStyle",p.content?.titleStyle||"type-h1");
  setMedia(Array.isArray(p.content?.media)?p.content.media:[]);
  setSections(Array.isArray(p.content?.sections)?p.content.sections:[]);
  window.scrollTo({top:0,behavior:"smooth"});
 };
 const set=(key:string,value:any)=>setForm((f:any)=>({...f,[key]:value}));
 const upload=async(e:ChangeEvent<HTMLInputElement>)=>{
  const files=Array.from(e.target.files||[]);e.target.value="";
  if(!supabase||!files.length)return;
  setBusy(true);
  for(const file of files){
   const safe=file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,"-");
   const path=`${Date.now()}-${Math.random().toString(36).slice(2,8)}-${safe}`;
   const {error}=await supabase.storage.from("portfolio-media").upload(path,file,{upsert:false,contentType:file.type});
   if(error){setMessage(error.message);continue;}
   const {data}=supabase.storage.from("portfolio-media").getPublicUrl(path);
   const item:Media={id:crypto.randomUUID(),type:file.type.startsWith("video/")?"video":"image",url:data.publicUrl,alt:file.name.replace(/\.[^.]+$/,""),caption:"",width:"normal"};
   setMedia(current=>[...current,item]);
  }
  setBusy(false);setMessage("Upload complete. Remember to save the project.");
 };
 const uploadHero=async(e:ChangeEvent<HTMLInputElement>)=>{
  const file=e.target.files?.[0];e.target.value="";
  if(!supabase||!file)return;
  if(!file.type.startsWith("image/")){setMessage("Please choose an image file.");return;}
  setBusy(true);setMessage("Uploading project hero image…");
  try{
   const safe=file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,"-");
   const path=`projects/hero-${Date.now()}-${crypto.randomUUID().slice(0,8)}-${safe}`;
   const {error:uploadError}=await supabase.storage.from("portfolio-media").upload(path,file,{upsert:false,contentType:file.type,cacheControl:"3600"});
   if(uploadError)throw uploadError;
   const {data}=supabase.storage.from("portfolio-media").getPublicUrl(path);
   if(!data.publicUrl)throw new Error("The uploaded image URL could not be generated.");
   const alt=file.name.replace(/\.[^.]+$/,"");
   setForm((current:any)=>({...current,cover_image:data.publicUrl,image_alt:alt}));
   if(editing){
    const {error:saveError}=await supabase.from("projects").update({cover_image:data.publicUrl,image_alt:alt,updated_at:new Date().toISOString()}).eq("id",editing);
    if(saveError)throw saveError;
    setProjects(current=>current.map(project=>project.id===editing?{...project,cover_image:data.publicUrl,image_alt:alt}:project));
    setMessage("Hero image uploaded and saved to this project.");
   }else{
    setMessage("Hero image uploaded. Save the new project to attach the image.");
   }
  }catch(error){
   setMessage(error instanceof Error?error.message:"Hero image upload failed.");
  }finally{setBusy(false);}
 };
 const move=(items:any[],index:number,delta:number,update:(v:any[])=>void)=>{
  const next=[...items],target=index+delta;if(target<0||target>=next.length)return;
  [next[index],next[target]]=[next[target],next[index]];update(next);
 };
 const save=async(e:FormEvent)=>{
  e.preventDefault();if(!supabase)return;
  setBusy(true);
  const {titleTag,titleStyle,...columns}=form;
  const payload={...columns,tags:asList(Array.isArray(form.tags)?form.tags.join(","):form.tags||""),deliverables:asList(Array.isArray(form.deliverables)?form.deliverables.join(","):form.deliverables||""),content:{...(form.content||{}),media,sections,titleTag:titleTag||"h1",titleStyle:titleStyle||"type-h1"},updated_at:new Date().toISOString()};
  const q=editing?supabase.from("projects").update(payload).eq("id",editing):supabase.from("projects").insert(payload);
  const {error}=await q;
  if(error){setBusy(false);setMessage(error.message);return;}
  if(form.is_featured){
   const {error:clearError}=await supabase.from("projects").update({is_featured:false}).neq("id",editing||"00000000-0000-0000-0000-000000000000");
   if(clearError){setBusy(false);setMessage("Project saved, but the previous homepage hero could not be cleared: "+clearError.message);await load();return;}
  }
  setBusy(false);
  setMessage(editing?"Project updated.":"Project created.");start();await load();
 };
 const remove=async(id:string)=>{
  if(!supabase||!window.confirm("Delete this project? This cannot be undone."))return;
  const {error}=await supabase.from("projects").delete().eq("id",id);setMessage(error?error.message:"Project deleted.");if(!error)await load();
 };
 const addSection=()=>setSections(v=>[...v,{id:crypto.randomUUID(),heading:"New section",body:"",mediaId:""}]);
 const patchSection=(id:string,key:string,value:string)=>setSections(v=>v.map(s=>s.id===id?{...s,[key]:value}:s));
 const patchMedia=(id:string,key:string,value:string)=>setMedia(v=>v.map(m=>m.id===id?{...m,[key]:value}:m));
 return <main className="project-cms">
  {!embedded&&<header className="project-cms-header"><Link to="/admin/editor">VISUAL EDITOR</Link><span>JAMIE GOUGH / ADMIN</span><nav><Link to="/admin/cms">COLLECTIONS</Link>　<Link to="/admin/cms/projects">PROJECTS</Link>　<Link to="/admin">DASHBOARD</Link></nav></header>}
  <div className="project-cms-wrap">
   <div className="project-cms-title"><div><small>PORTFOLIO / CONTENT MANAGEMENT</small><h1>{embedded?"Projects":"Project studio"}<span>.</span></h1></div><p>{message}</p></div>
   <div className="project-cms-columns">
    <aside className="project-cms-list"><div className="cms-subhead"><h2>Projects</h2><button type="button" onClick={()=>start()}>+ NEW PROJECT</button></div>
     {projects.map(p=><article key={p.id} className={editing===p.id?"selected":""}><div><strong>{p.title}</strong><small>{p.year} · {p.category}</small><small>{p.is_published?"PUBLISHED":"DRAFT"}</small></div><button type="button" onClick={()=>start(p)}>EDIT</button><button type="button" onClick={()=>void remove(p.id)}>×</button></article>)}
    </aside>
    <form className="project-edit-form" onSubmit={save}>
     <div className="cms-subhead"><h2>{editing?"Edit project":"Create project"}</h2><span>{editing?"UPDATE RECORD":"NEW RECORD"}</span></div>
     <div className="project-fields">
      <label>Project title<input required value={form.title} onChange={e=>{set("title",e.target.value);if(!editing)set("slug",slugify(e.target.value));}}/></label>
      <label>URL slug<input required value={form.slug} onChange={e=>set("slug",slugify(e.target.value))}/></label>
      <label>Year<input value={form.year} onChange={e=>set("year",e.target.value)}/></label>
      <label>Category<input value={form.category} onChange={e=>set("category",e.target.value)} placeholder="Identity / Art Direction"/></label>
      <label className="full">Tags <span className="field-hint">Comma-separated</span><input value={(form.tags||[]).join(", ")} onChange={e=>set("tags",e.target.value)} placeholder="Branding, Editorial, Motion"/></label>
      <label className="full">Short description<textarea rows={3} value={form.description} onChange={e=>set("description",e.target.value)}/></label>
      <label className="full">Challenge<textarea rows={4} value={form.challenge} onChange={e=>set("challenge",e.target.value)}/></label>
      <label className="full">Deliverables <span className="field-hint">Comma-separated list</span><input value={(form.deliverables||[]).join(", ")} onChange={e=>set("deliverables",e.target.value)} placeholder="Visual identity, Campaign, Website"/></label>
      <label>Project title HTML level<select value={form.titleTag||"h1"} onChange={e=>set("titleTag",e.target.value)}><option value="h1">H1</option><option value="h2">H2</option><option value="h3">H3</option><option value="h4">H4</option></select></label>
      <label>Project title global style<select value={form.titleStyle||"type-h1"} onChange={e=>set("titleStyle",e.target.value)}><option value="type-display">Display</option><option value="type-h1">Heading 1</option><option value="type-h2">Heading 2</option><option value="type-h3">Heading 3</option><option value="type-h4">Heading 4</option></select></label>
      <label className="full">Project hero image <span className="field-hint">Upload an image directly to your media library</span><input type="file" accept="image/*" onChange={e=>void uploadHero(e)}/>{form.cover_image&&<img className="project-hero-preview" src={form.cover_image} alt={form.image_alt||"Project hero preview"}/>}</label>
      <label className="full">Cover image alt text<input value={form.image_alt} onChange={e=>set("image_alt",e.target.value)}/></label>
      <label className="full">Project overview<textarea rows={5} value={form.description} onChange={e=>set("description",e.target.value)}/></label>
      <label>Display order<input type="number" value={form.sort_order} onChange={e=>set("sort_order",Number(e.target.value))}/></label>
      <label className="toggle"><input type="checkbox" checked={!!form.is_featured} onChange={e=>set("is_featured",e.target.checked)}/> Homepage hero project <span className="field-hint">Displays as the full-width first project and is removed from the tiles below.</span></label>
      <label className="toggle"><input type="checkbox" checked={!!form.is_published} onChange={e=>set("is_published",e.target.checked)}/> Published</label>
     </div>
     <section className="media-editor"><div className="cms-subhead"><h3>Media library</h3><label className="upload-button">UPLOAD IMAGES / VIDEO<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple onChange={e=>void upload(e)}/></label></div>
      <p>Upload images and video directly to the portfolio media bucket. Reorder items to control their sequence on the project page.</p>
      {media.map((m,i)=><article className="media-row" key={m.id}><span className="media-order">{String(i+1).padStart(2,"0")}</span>{m.type==="video"?<video src={m.url} muted/>:<img src={m.url} alt={m.alt}/>}<div className="media-fields"><strong>{m.type.toUpperCase()}</strong><input aria-label="Alt text" placeholder="Alt text" value={m.alt} onChange={e=>patchMedia(m.id,"alt",e.target.value)}/><input aria-label="Caption" placeholder="Caption" value={m.caption} onChange={e=>patchMedia(m.id,"caption",e.target.value)}/><select aria-label="Media width" value={m.width} onChange={e=>patchMedia(m.id,"width",e.target.value as any)}><option value="normal">Half width</option><option value="wide">Full width</option></select></div><div className="media-actions"><button type="button" onClick={()=>move(media,i,-1,setMedia)}>↑</button><button type="button" onClick={()=>move(media,i,1,setMedia)}>↓</button><button type="button" onClick={()=>{set("cover_image",m.url);set("image_alt",m.alt||m.caption||form.title);}}>SET COVER</button><button type="button" onClick={()=>setMedia(v=>v.filter(x=>x.id!==m.id))}>REMOVE</button></div></article>)}
      {!media.length&&<p className="media-empty">No media added yet.</p>}
     </section>
     <section className="section-editor"><div className="cms-subhead"><h3>Page sections</h3><button type="button" onClick={addSection}>+ ADD SECTION</button></div>
      <p>Build a narrative for each project. Add as many text-led sections as needed and optionally connect a media item.</p>
      {sections.map((s,i)=><article key={s.id} className="content-section-row"><div className="section-row-head"><strong>SECTION {String(i+1).padStart(2,"0")}</strong><div><button type="button" onClick={()=>move(sections,i,-1,setSections)}>↑</button><button type="button" onClick={()=>move(sections,i,1,setSections)}>↓</button><button type="button" onClick={()=>setSections(v=>v.filter(x=>x.id!==s.id))}>REMOVE</button></div></div><label>Heading<input value={s.heading} onChange={e=>patchSection(s.id,"heading",e.target.value)}/></label><label>Body<textarea rows={4} value={s.body} onChange={e=>patchSection(s.id,"body",e.target.value)}/></label><label>Associated media<select value={s.mediaId} onChange={e=>patchSection(s.id,"mediaId",e.target.value)}><option value="">No media</option>{media.map(m=><option key={m.id} value={m.id}>{m.type} · {m.alt||m.caption||m.id}</option>)}</select></label></article>)}
     </section>
     <div className="project-save-row"><button disabled={busy}>{busy?"SAVING…":"SAVE PROJECT ↗"}</button><button type="button" onClick={()=>start()}>RESET</button></div>
    </form>
   </div>
  </div>
 </main>;
}
