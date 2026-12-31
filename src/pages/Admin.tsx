import { lazy, Suspense, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import CmsManager from "./CmsManager";
const Studio=lazy(()=>import("../studio/Studio"));

export default function Admin() {
 const location=useLocation();
 const [email,setEmail]=useState("jamie-gough@outlook.com");
 const [password,setPassword]=useState("");
 const [session,setSession]=useState<Session|null>(null);
 const [checking,setChecking]=useState(true);
 const [message,setMessage]=useState("Sign in to manage your portfolio.");
 const [loading,setLoading]=useState(false);
 useEffect(()=>{
  if(!supabase){setChecking(false);return;}
  void supabase.auth.getSession().then(({data})=>{setSession(data.session);setChecking(false);});
  const {data:listener}=supabase.auth.onAuthStateChange((_event,nextSession)=>{setSession(nextSession);setChecking(false);});
  return()=>listener.subscription.unsubscribe();
 },[]);
 async function signIn(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase){setMessage("Supabase is not configured. Add the environment variables before signing in.");return;}setLoading(true);setMessage("");const {error}=await supabase.auth.signInWithPassword({email,password});setLoading(false);if(error)setMessage(error.message);}
 async function signOut(){if(supabase)await supabase.auth.signOut();}
 if(checking)return <main className="admin-page"><p className="admin-message">CHECKING SESSION…</p></main>;
 if(!session)return <main className="admin-page"><Link to="/" className="admin-back">← RETURN TO SITE</Link><div className="admin-card"><span className="eyebrow">JAMIE GOUGH / CONTENT MANAGEMENT</span><h1>Admin</h1><form onSubmit={signIn}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button disabled={loading}>{loading?"SIGNING IN…":"SIGN IN ↗"}</button></form><p role="status">{message}</p></div></main>;
 if(session.user.app_metadata?.role!=="admin")return <main className="admin-page"><Link to="/" className="admin-back">← RETURN TO SITE</Link><div className="admin-card"><span className="eyebrow">JAMIE GOUGH / CONTENT MANAGEMENT</span><h1>Access restricted</h1><p>Your account is signed in, but it does not have the administrator role required to edit this website.</p><button className="admin-signout" onClick={()=>void signOut()}>SIGN OUT</button></div></main>;
 if(location.pathname==="/admin/editor"||location.pathname==="/admin/editor/"||location.pathname==="/admin/studio")return <Suspense fallback={<main className="admin-page"><p>Opening Layout Studio…</p></main>}><Studio/></Suspense>;
 if(location.pathname.startsWith("/admin/cms/projects"))return <CmsManager/>;

 if(location.pathname==="/admin/cms"||location.pathname==="/admin/cms/")return <CmsManager/>;
 return <main className="admin-page"><Link to="/" className="admin-back">← RETURN TO SITE</Link><div className="admin-card"><span className="eyebrow">JAMIE GOUGH / PORTFOLIO</span><h1>Site management</h1><p>Edit the current portfolio in Layout Studio. Start with the approved design, adjust nested elements and publish only when ready.</p><Link className="admin-editor-link" to="/admin/editor">OPEN LAYOUT STUDIO ↗</Link><p>The original CMS records are archived separately and are not used by Layout Studio.</p><Link className="admin-editor-link" to="/">VIEW PORTFOLIO ↗</Link><Link className="admin-editor-link" to="/admin/cms">EXISTING CMS CONTENT ↗</Link><button className="admin-signout" onClick={()=>void signOut()}>SIGN OUT</button></div></main>;
}
