export type LayerKind = "frame" | "stack" | "grid" | "text" | "fit" | "link" | "image" | "video" | "arrow" | "marquee" | "divider" | "break" | "menu-toggle" | "menu-panel";
export type Device = "base" | "tablet" | "mobile";
export type StyleMap = Record<string,string>;
export type Condition = "archive" | "notArchive" | "notAbout" | "hire";
export type Layer = {
  id: string;
  name: string;
  kind: LayerKind;
  tag?: string;
  className?: string;
  text?: string;
  lineBreaks?: "desktop" | "all";
  src?: string;
  alt?: string;
  href?: string;
  hireHref?: string;
  newTab?: boolean;
  anchor?: string;
  label?: string;
  decorative?: boolean;
  eager?: boolean;
  direction?: "down" | "left" | "right" | "up-right";
  condition?: Condition;
  reveal?: boolean;
  parallax?: "crop" | "float" | "gallery";
  items?: string[];
  speed?: number;
  hidden?: boolean;
  styles?: Partial<Record<Device,StyleMap>>;
  children?: Layer[];
};
export type Workspace = { version: 1; documents: Record<string, Layer[]> };
export type Located = { doc: string; layer: Layer; parent?: Layer; index: number; path: Layer[] };

export const kinds: LayerKind[] = ["frame","stack","grid","text","fit","link","image","video","arrow","marquee","divider","break","menu-toggle","menu-panel"];
export const tags = ["div","section","article","header","footer","nav","figure","figcaption","span","h1","h2","h3","p","ul","li"];
export const styleKeys = [
  "display","flexDirection","flexWrap","gridTemplateColumns","alignItems","justifyContent","alignSelf","gap","rowGap","columnGap",
  "width","minWidth","maxWidth","height","minHeight","maxHeight","aspectRatio","flexGrow","flexShrink",
  "paddingTop","paddingRight","paddingBottom","paddingLeft","marginTop","marginRight","marginBottom","marginLeft",
  "position","top","right","bottom","left","zIndex","overflow","backgroundColor","color","opacity",
  "borderWidth","borderStyle","borderColor","borderRadius","fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","textAlign",
  "objectFit","objectPosition"
] as const;
export type StyleKey = typeof styleKeys[number];
export const styleLabel = (key:string) => key.replace(/([A-Z])/g," $1").replace(/^./,c=>c.toUpperCase()).toLowerCase();
export const cssName = (key:string) => key.replace(/[A-Z]/g,c=>"-"+c.toLowerCase());
const kindSet = new Set<string>(kinds), tagSet = new Set(tags), styleSet = new Set<string>(styleKeys);
export const isContainer = (layer:Layer) => ["frame","stack","grid","link","menu-panel"].includes(layer.kind);
export const canContain = (parent:Layer, child:Layer) => isContainer(parent) && !(parent.kind==="link" && containsLink(child));
const containsLink=(layer:Layer):boolean=>layer.kind==="link" || !!layer.children?.some(containsLink);
export const uid = () => "layer-" + crypto.randomUUID();
export const safeUrl = (raw:string|undefined, media=false) => {
  const value=(raw||"").trim();
  if (!value || /[\u0000-\u001f\u007f\\]/.test(value)) return undefined;
  if (value.startsWith("/")&&!value.startsWith("//")) return value;
  if (!media && (/^#[\w-]+$/.test(value)||/^(mailto:|tel:)/i.test(value))) return value;
  try { const url=new URL(value); if(url.protocol==="https:"||url.protocol==="http:") return value; } catch { /* invalid */ }
  return undefined;
};
export const validStyle = (key:string,value:string) => styleSet.has(key) && value.length<=160 && /^[a-zA-Z0-9 .,%#()+*/-]+$/.test(value) &&
  !/url\s*\(|expression\s*\(/i.test(value) && (typeof CSS==="undefined" || CSS.supports(cssName(key),value));
export function locate(workspace:Workspace,id:string):Located|undefined {
  for(const [doc,nodes] of Object.entries(workspace.documents)){
    const visit=(layers:Layer[],parent?:Layer,path:Layer[]=[]):Located|undefined=>{
      for(let index=0;index<layers.length;index++){
        const layer=layers[index], next=[...path,layer];
        if(layer.id===id)return{doc,layer,parent,index,path:next};
        const found=visit(layer.children||[],layer,next); if(found)return found;
      }
    };
    const found=visit(nodes); if(found)return found;
  }
}
export function mutate(workspace:Workspace,id:string,update:(layer:Layer)=>Layer):Workspace {
  const found=locate(workspace,id); if(!found)return workspace;
  const visit=(layers:Layer[]):Layer[]=>layers.map(layer=>layer.id===id?update(layer):layer.children?{...layer,children:visit(layer.children)}:layer);
  return {...workspace,documents:{...workspace.documents,[found.doc]:visit(workspace.documents[found.doc])}};
}
export function remove(workspace:Workspace,id:string):Workspace {
  const found=locate(workspace,id); if(!found)return workspace;
  const visit=(layers:Layer[]):Layer[]=>layers.filter(layer=>layer.id!==id).map(layer=>layer.children?{...layer,children:visit(layer.children)}:layer);
  return {...workspace,documents:{...workspace.documents,[found.doc]:visit(workspace.documents[found.doc])}};
}
function insert(workspace:Workspace,doc:string,parentId:string|undefined,index:number,layer:Layer):Workspace {
  const append=(items:Layer[])=>{const copy=[...items];copy.splice(Math.max(0,index),0,layer);return copy;};
  return parentId?mutate(workspace,parentId,parent=>({...parent,children:append(parent.children||[])})):{...workspace,documents:{...workspace.documents,[doc]:append(workspace.documents[doc]||[])}};
}
export function add(workspace:Workspace,doc:string,parentId:string|undefined,layer:Layer):Workspace {
  const parent=parentId?locate(workspace,parentId):undefined;
  if(parentId&&(!parent||parent.doc!==doc||!canContain(parent.layer,layer)||layer.kind==="link"&&parent.path.some(item=>item.kind==="link")))return workspace;
  return insert(workspace,doc,parentId,parent?.layer.children?.length??workspace.documents[doc]?.length??0,layer);
}
export function duplicate(workspace:Workspace,id:string):{workspace:Workspace;id:string}|undefined {
  const found=locate(workspace,id);if(!found)return;
  const copy=(layer:Layer):Layer=>({...layer,id:uid(),anchor:undefined,children:layer.children?.map(copy)});
  const layer={...copy(found.layer),name:found.layer.name+" copy"};
  return{workspace:insert(workspace,found.doc,found.parent?.id,found.index+1,layer),id:layer.id};
}
export function move(workspace:Workspace,id:string,doc:string,parentId:string|undefined,index:number):Workspace {
  const found=locate(workspace,id); const parent=parentId?locate(workspace,parentId):undefined;
  if(!found||!workspace.documents[doc]||parentId&&(!parent||parent.doc!==doc||parent.path.some(node=>node.id===id)||!canContain(parent.layer,found.layer)||containsLink(found.layer)&&parent.path.some(node=>node.kind==="link")))return workspace;
  const target=found.doc===doc&&found.parent?.id===parentId&&found.index<index?index-1:index;
  return insert(remove(workspace,id),doc,parentId,target,found.layer);
}
export const newLayer=(kind:LayerKind):Layer=>{
  const common={id:uid(),kind,name:kind[0].toUpperCase()+kind.slice(1)};
  if(kind==="frame"||kind==="stack"||kind==="grid")return {...common,tag:"div",children:[],styles:{base:{display:kind==="frame"?"block":kind==="stack"?"flex":"grid",...(kind==="stack"?{flexDirection:"column",gap:"16px"}:kind==="grid"?{gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:"16px"}:{}),paddingTop:"24px",paddingRight:"24px",paddingBottom:"24px",paddingLeft:"24px",minHeight:"80px"}}};
  if(kind==="text"||kind==="fit")return {...common,tag:"p",text:kind==="fit"?"Display text":"New text",styles:{base:{fontSize:"24px",lineHeight:"1.2"}}};
  if(kind==="image")return {...common,src:"",alt:"",styles:{base:{width:"100%",height:"auto"}}};
  if(kind==="video")return {...common,src:"",styles:{base:{width:"100%"}}};
  if(kind==="link")return {...common,href:"/works",text:"View works",children:[],styles:{base:{display:"inline-flex",borderStyle:"solid",borderWidth:"1px",borderRadius:"6px",paddingTop:"10px",paddingRight:"16px",paddingBottom:"10px",paddingLeft:"16px"}}};
  if(kind==="marquee")return {...common,items:["Art Direction","Editorial","Motion","Branding"],speed:64};
  if(kind==="arrow")return {...common,direction:"down"};
  return common;
};
// Validation on both server-loaded and imported JSON. No HTML, event handlers,
// unrecognised element tags or raw CSS can be injected through a document.
export function parseWorkspace(value:unknown,defaults:Workspace):Workspace|null {
  if(!value||typeof value!=="object")return null;
  const input=value as Workspace;
  if(input.version!==1||!input.documents||typeof input.documents!=="object"||Array.isArray(input.documents))return null;
  const result:Workspace={version:1,documents:{...defaults.documents}};
  const seen=new Set<string>();
  let count=0;
  function clean(raw:unknown,depth:number):Layer {
    if(!raw||typeof raw!=="object"||depth>24||++count>3500)throw Error("Invalid layer tree");
    const n=raw as Layer;
    if(typeof n.id!=="string"||!/^[-\w]{1,150}$/.test(n.id)||seen.has(n.id)||!kindSet.has(n.kind)||typeof n.name!=="string")throw Error("Invalid layer");
    seen.add(n.id);
    const out:Layer={id:n.id,kind:n.kind,name:n.name.slice(0,120)};
    if(n.tag&&tagSet.has(n.tag))out.tag=n.tag;
    if(typeof n.className==="string"&&/^[-\w ]{0,500}$/.test(n.className))out.className=n.className;
    for(const key of ["text","alt","label"] as const)if(typeof n[key]==="string")out[key]=n[key]!.slice(0,20000);
    for(const key of ["src","href","hireHref"] as const)if(typeof n[key]==="string")out[key]=safeUrl(n[key],key==="src")||"";
    if(typeof n.anchor==="string"&&/^[-\w]{1,100}$/.test(n.anchor))out.anchor=n.anchor;
    if(n.lineBreaks==="all"||n.lineBreaks==="desktop")out.lineBreaks=n.lineBreaks;
    if(["archive","notArchive","notAbout","hire"].includes(n.condition||""))out.condition=n.condition;
    if(["down","left","right","up-right"].includes(n.direction||""))out.direction=n.direction;
    if(["crop","float","gallery"].includes(n.parallax||""))out.parallax=n.parallax;
    for(const key of ["newTab","decorative","eager","reveal","hidden"] as const)if(typeof n[key]==="boolean")out[key]=n[key];
    if(Array.isArray(n.items))out.items=n.items.filter(x=>typeof x==="string").slice(0,80).map(x=>x.slice(0,160));
    if(typeof n.speed==="number"&&Number.isFinite(n.speed))out.speed=Math.max(15,Math.min(180,n.speed));
    if(n.styles&&typeof n.styles==="object"){
      const styles:Layer["styles"]={};
      for(const device of ["base","tablet","mobile"] as Device[]){
        const rules=n.styles[device]; if(rules&&typeof rules==="object"){styles[device]=Object.fromEntries(Object.entries(rules).filter(([key,val])=>typeof val==="string"&&validStyle(key,val)));}
      }
      out.styles=styles;
    }
    if(Array.isArray(n.children)&&isContainer(out))out.children=n.children.map(c=>clean(c,depth+1));
    return out;
  }
  try{
    for(const doc of Object.keys(defaults.documents)){
      if(Object.prototype.hasOwnProperty.call(input.documents,doc)){
        if(!Array.isArray(input.documents[doc]))return null;
        result.documents[doc]=input.documents[doc].map(n=>clean(n,0));
      }else result.documents[doc]=defaults.documents[doc].map(n=>clean(n,0));
    }
    return result;
  }catch{return null;}
}
