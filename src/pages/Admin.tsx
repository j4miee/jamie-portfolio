import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import VisualEditor from "./VisualEditor";
import CmsManager from "./CmsManager";
import GlobalStylesPage from "./GlobalStylesPage";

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
 if(location.pathname.startsWith("/admin/cms/projects"))return <CmsManager/>;
 if(location.pathname==="/admin/styles"||location.pathname==="/admin/styles/")return <GlobalStylesPage/>;
 if(location.pathname==="/admin/editor"||location.pathname==="/admin/editor/")return <VisualEditor/>;
 if(location.pathname==="/admin/cms"||location.pathname==="/admin/cms/")return <CmsManager/>;
 return <main className="admin-page"><Link to="/" className="admin-back">← RETURN TO SITE</Link><div className="admin-card"><span className="eyebrow">JAMIE GOUGH / CONTENT MANAGEMENT</span><h1>Dashboard</h1><p>Signed in as {session.user.email}</p><Link className="admin-editor-link" to="/admin/editor">OPEN VISUAL EDITOR ↗</Link><Link className="admin-editor-link" to="/admin/cms">MANAGE SITE CONTENT ↗</Link><Link className="admin-editor-link" to="/admin/styles">GLOBAL STYLES / DESIGN SYSTEM ↗</Link><Link className="admin-editor-link" to="/admin/cms">PROJECTS / SITE CONTENT CMS ↗</Link><button className="admin-signout" onClick={()=>void signOut()}>SIGN OUT</button></div></main>;
}
