import { RotateCcw, ChevronDown, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import type { Device, Layer, StyleKey } from "./model";
import { isContainer, styleLabel, validStyle } from "./model";
import dimensions from "../site/imageDimensions.json";
export const assets=Array.from(new Set([...Object.keys(dimensions),"/assets/portfolio/hero-texture.gif","/assets/portfolio/portrait.webp"])).sort();
export type Metrics={id:string;values:Record<string,string>;width:number;height:number};
type Props={layer:Layer;device:Device;metrics:Metrics|null;update:(patch:Partial<Layer>,group?:string)=>void;setStyle:(key:StyleKey,value:string)=>void;openAssets:()=>void;resetStyles:()=>void};
type FieldProps={name:string;value:string;placeholder?:string;onChange:(v:string)=>void;options?:string[];invalid?:boolean;onReset?:()=>void;title?:string};
function Field({name,value,placeholder,onChange,options,invalid,onReset,title}:FieldProps){
  return <label className={"st-field"+(invalid?" invalid":"")} title={title||name}>
    <span>{name}</span>
    <div className="st-field-control">{options?<select aria-label={name} value={value} onChange={e=>onChange(e.target.value)}>
      <option value="">{placeholder||"Inherited"}</option>{options.map(o=><option key={o} value={o}>{o}</option>)}
      {value&&!options.includes(value)&&<option value={value}>{value}</option>}
    </select>:<input aria-label={name} value={value} placeholder={placeholder||"Auto / inherit"} onChange={e=>onChange(e.target.value)} spellCheck={false} aria-invalid={invalid||undefined}/>}
    {!!onReset&&!!value&&<button type="button" className="st-clear-field" onClick={onReset} aria-label={"Reset "+name} title="Clear override"><RotateCcw size={12}/></button>}</div>
  </label>;
}
function Group({title,children,open=false}:{title:string;children:React.ReactNode;open?:boolean}){
  return <details className="st-inspector-group" open={open||undefined}><summary>{title}<ChevronDown size={14}/></summary><div className="st-group-body">{children}</div></details>;
}
const deviceNames:Record<Device,string>={base:"All sizes",tablet:"Tablet ≤ 1024",mobile:"Phone ≤ 700"};
export default function Inspector({layer,device,metrics,update,setStyle,openAssets,resetStyles}:Props){
  const style=layer.styles?.[device]||{};
  const computed=metrics?.id===layer.id?metrics.values:{};
  const [advanced,setAdvanced]=useState(false);
  function prop(key:StyleKey,options?:string[],label?:string){
    const value=style[key]||"";
    return <Field key={key} name={label||styleLabel(key)} value={value} placeholder={computed[key]||"Inherited"} options={options} invalid={!!value&&!validStyle(key,value)} onChange={v=>setStyle(key,v)} onReset={()=>setStyle(key,"")}/>;
  }
  const field=(key:"name"|"text"|"src"|"alt"|"href"|"anchor",label:string)=> <Field name={label} value={layer[key]||""} onChange={v=>update({[key]:v},key)} placeholder={key==="src"?"https://… or /assets/…":key==="href"?"/works":""}/>;
  const hasText=layer.kind==="text"||layer.kind==="fit"||layer.kind==="link"||!!layer.text;
  return <>
    <div className="st-inspector-heading">
      <div className="st-inspector-title"><span>{layer.kind==="fit"?"Fitted text":layer.kind.replace("-"," ")}</span>{layer.hidden&&<small>Hidden</small>}</div>
      <input aria-label="Layer name" value={layer.name} onChange={e=>update({name:e.target.value},"name")}/>
      <div className="st-metrics"><span>{metrics?.id===layer.id?metrics.width+" × "+metrics.height+" px":"Not visible at this size"}</span><span>{deviceNames[device]}</span></div>
    </div>
    {hasText&&<Group title="Content" open>
      <label className="st-textarea-label">Text<textarea aria-label="Text content" value={layer.text||""} onChange={e=>update({text:e.target.value},"text")} rows={4}/></label>
      {layer.kind==="text"&&<Field name="Element" value={layer.tag||"p"} options={["h1","h2","h3","p","span","figcaption","li"]} onChange={v=>update({tag:v||"p"},"tag")}/>}
      {layer.kind==="text"&&<Field name="Line breaks" value={layer.lineBreaks||""} options={["desktop","all"]} onChange={v=>update({lineBreaks:v as Layer["lineBreaks"]||undefined},"breaks")}/>}
    </Group>}
    {layer.kind==="link"&&<Group title="Link" open>{field("href","Destination")}<label className="st-check"><input type="checkbox" checked={!!layer.newTab} onChange={e=>update({newTab:e.target.checked})}/>Open in new tab</label></Group>}
    {(layer.kind==="image"||layer.kind==="video")&&<Group title="Media" open>
      {layer.kind==="image"&&layer.src&&<img className="st-media-preview" src={layer.src} alt="" loading="lazy"/>}
      <button className="st-secondary st-full" onClick={openAssets}><ImageIcon size={15}/> Choose artwork</button>
      {field("src","Source URL")}{layer.kind==="image"&&field("alt","Alternative text")}
      {prop("objectFit",["cover","contain","fill","none","scale-down"],"Fit")}{prop("objectPosition",undefined,"Focal position")}
    </Group>}
    {layer.kind==="marquee"&&<Group title="Marquee" open>
      <label className="st-textarea-label">Items (one per line)<textarea aria-label="Marquee items" rows={6} value={(layer.items||[]).join("\n")} onChange={e=>update({items:e.target.value.split("\n")},"items")}/></label>
      <Field name="Speed (px/s)" value={layer.speed==null?"":String(layer.speed)} placeholder="Auto" onChange={v=>update({speed:v?Math.max(15,Math.min(180,Number(v)||64)):undefined},"speed")}/>
    </Group>}
    {layer.kind==="arrow"&&<Group title="Arrow" open><Field name="Direction" value={layer.direction||"up-right"} options={["down","left","right","up-right"]} onChange={v=>update({direction:(v||"up-right") as Layer["direction"]})}/></Group>}
    <Group title="Layout" open>
      {isContainer(layer)&&<>{prop("display",["block","flex","grid","inline-flex","none"],"Type")}{prop("flexDirection",["row","column","row-reverse","column-reverse"],"Direction")}{prop("flexWrap",["nowrap","wrap","wrap-reverse"],"Wrap")}{prop("gridTemplateColumns",undefined,"Columns")}{prop("alignItems",["stretch","start","center","end","baseline"],"Align")}{prop("justifyContent",["start","center","end","space-between","space-around","space-evenly"],"Distribute")}{prop("gap")}</>}
      {prop("alignSelf",["auto","stretch","start","center","end"],"Self align")}{prop("overflow",["visible","hidden","clip","auto","scroll"])}
    </Group>
    <Group title="Size" open>
      <div className="st-field-grid">{prop("width")}{prop("height")}{prop("minWidth")}{prop("minHeight")}{prop("maxWidth")}{prop("maxHeight")}</div>
      {prop("aspectRatio")}{prop("flexGrow")}{prop("flexShrink")}
    </Group>
    <Group title="Spacing" open>
      <div className="st-subhead">Padding</div><div className="st-field-grid">{prop("paddingTop",undefined,"Top")}{prop("paddingRight",undefined,"Right")}{prop("paddingBottom",undefined,"Bottom")}{prop("paddingLeft",undefined,"Left")}</div>
      <div className="st-subhead">Margin</div><div className="st-field-grid">{prop("marginTop",undefined,"Top margin")}{prop("marginRight",undefined,"Right margin")}{prop("marginBottom",undefined,"Bottom margin")}{prop("marginLeft",undefined,"Left margin")}</div>
    </Group>
    <Group title="Appearance">{prop("backgroundColor",undefined,"Fill")}{prop("color",undefined,"Colour")}{prop("opacity")}{prop("borderRadius",undefined,"Radius")}{prop("borderWidth")}{prop("borderStyle",["none","solid","dashed","dotted"])}{prop("borderColor")}</Group>
    <Group title="Typography">{prop("fontFamily",["Space Grotesk Variable","Kode Mono Variable","Arial","inherit"],"Font")}{prop("fontSize")}{prop("fontWeight",["300","400","500","600","700","800"])}{prop("lineHeight")}{prop("letterSpacing")}{prop("textAlign",["left","center","right","justify"])}</Group>
    <Group title="Position & motion">{prop("position",["static","relative","absolute","sticky","fixed"])}<div className="st-field-grid">{prop("top")}{prop("right")}{prop("bottom")}{prop("left")}</div>{prop("zIndex")}{field("anchor","Anchor ID")}
      <label className="st-check"><input type="checkbox" checked={!!layer.reveal} onChange={e=>update({reveal:e.target.checked})}/>Scroll entrance</label>
      <Field name="Parallax" value={layer.parallax||""} options={["crop","float","gallery"]} onChange={v=>update({parallax:v as Layer["parallax"]||undefined})}/>
    </Group>
    <div className="st-inspector-bottom"><button className="st-secondary st-full" onClick={resetStyles}><RotateCcw size={14}/> Reset {device==="base"?"base":device} overrides</button><button className="st-text-button" onClick={()=>setAdvanced(v=>!v)}>{advanced?"Hide":"Show"} implementation details</button>{advanced&&<><p>Layer ID: {layer.id}</p><p>Native classes: {layer.className||"None"}</p><p>Blank values inherit the original template. Set px, %, vw, rem or CSS keywords such as auto.</p></>}</div>
  </>;
}
