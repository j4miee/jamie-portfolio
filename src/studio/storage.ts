import { supabase } from "../lib/supabase";
import { parseWorkspace } from "./model";
import type { Workspace } from "./model";
import { seedWorkspace } from "./seed";

type RecordRow={document:unknown;revision:number;updated_at:string;kind:"draft"|"published"};
export type StoredDocument={workspace:Workspace;revision:number;updatedAt:string|null};
export const emptyDocument=():StoredDocument=>({workspace:seedWorkspace,revision:0,updatedAt:null});

export async function readLayout(kind:"draft"|"published"):Promise<StoredDocument|null>{
  if(!supabase)throw Error("Supabase is not configured.");
  const {data,error}=await supabase.from("portfolio_studio_layouts").select("document,revision,updated_at,kind").eq("kind",kind).maybeSingle<RecordRow>();
  if(error)throw Error(error.message);
  if(!data)return null;
  const workspace=parseWorkspace(data.document,seedWorkspace);
  if(!workspace)throw Error("The saved layout is invalid. It has not been replaced.");
  return{workspace,revision:Number(data.revision),updatedAt:data.updated_at};
}

export async function writeLayout(workspace:Workspace,revision:number,publish:boolean):Promise<StoredDocument>{
  if(!supabase)throw Error("Supabase is not configured.");
  const document=parseWorkspace(workspace,seedWorkspace);
  if(!document)throw Error("The layout cannot be saved: invalid tree.");
  const {data,error}=await supabase.rpc("portfolio_studio_save",{p_document:document,p_expected_revision:revision,p_publish:publish});
  if(error)throw Error(error.message);
  if(!data||typeof data.revision!=="number")throw Error("Save could not be confirmed.");
  return{workspace:document,revision:data.revision,updatedAt:data.updated_at||null};
}
