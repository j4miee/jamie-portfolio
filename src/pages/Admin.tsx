import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Admin() {
  const [email,setEmail] = useState("jamie-gough@outlook.com");
  const [password,setPassword] = useState("");
  const [message,setMessage] = useState("Sign in to manage portfolio content.");
  const [loading,setLoading] = useState(false);
  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) { setMessage("Supabase is not configured. Add the environment variables before signing in."); return; }
    setLoading(true); setMessage("");
    const { error } = await supabase.auth.signInWithPassword({email,password});
    setLoading(false);
    setMessage(error ? error.message : "Signed in. CMS dashboard is the next implementation step.");
  }
  return <main className="admin-page"><a href="/" className="admin-back">← RETURN TO SITE</a><div className="admin-card"><span className="eyebrow">JAMIE GOUGH / CONTENT MANAGEMENT</span><h1>Admin</h1><form onSubmit={signIn}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label><button disabled={loading}>{loading?"SIGNING IN…":"SIGN IN ↗"}</button></form><p role="status">{message}</p></div></main>;
}
