import type { Config } from "@puckeditor/core";

export const nestedComponents = {
  Container: {
    label: "Container / Frame",
    fields: {
      content: { type: "slot" },
      width: { type: "select", label: "Width", options: [{label:"Full",value:"100%"},{label:"Wide",value:"92%"},{label:"Narrow",value:"min(100%, 820px)"}] },
      padding: { type: "number", label: "Padding (px)" },
      gap: { type: "number", label: "Child gap (px)" },
      direction: { type: "select", label: "Child direction", options: [{label:"Vertical",value:"column"},{label:"Horizontal",value:"row"}] },
      background: { type: "text", label: "Background colour" },
      tag: { type: "select", label: "Element", options: [{label:"Section",value:"section"},{label:"Div",value:"div"},{label:"Article",value:"article"}] }
    },
    defaultProps: { width:"100%", padding:24, gap:0, direction:"column", background:"transparent", tag:"section" },
    render: ({ content: Content, width, padding, gap, direction, background, tag }) => {
      const Tag = (["section","div","article"].includes(tag) ? tag : "section") as any;
      return <Tag style={{width:width||"100%",maxWidth:"100%",margin:"0 auto",padding:Number(padding)||0,background:background||"transparent",boxSizing:"border-box",display:"flex",flexDirection:direction||"column",gap:Math.max(0,Number(gap)||0)}}><Content /></Tag>;
    }
  },
  Stack: {
    label: "Stack / Flex",
    fields: {
      content: { type: "slot" },
      direction: { type: "select", label: "Direction", options: [{label:"Vertical",value:"column"},{label:"Horizontal",value:"row"}] },
      gap: { type: "number", label: "Gap (px)" },
      align: { type: "select", label: "Align", options: [{label:"Start",value:"flex-start"},{label:"Centre",value:"center"},{label:"End",value:"flex-end"},{label:"Stretch",value:"stretch"}] },
      justify: { type: "select", label: "Justify", options: [{label:"Start",value:"flex-start"},{label:"Centre",value:"center"},{label:"End",value:"flex-end"},{label:"Space between",value:"space-between"}] },
      wrap: { type: "checkbox", label: "Allow wrapping" }
    },
    defaultProps: { direction:"column", gap:24, align:"stretch", justify:"flex-start", wrap:false },
    render: ({ content: Content, direction, gap, align, justify, wrap }) => <div style={{display:"flex",flexDirection:direction||"column",gap:Number(gap)||0,alignItems:align||"stretch",justifyContent:justify||"flex-start",flexWrap:wrap?"wrap":"nowrap",minWidth:0}}><Content /></div>
  },
  Columns: {
    label: "Columns",
    fields: {
      left: { type: "slot" },
      right: { type: "slot" },
      ratio: { type: "select", label: "Column ratio", options: [{label:"50 / 50",value:"1fr 1fr"},{label:"60 / 40",value:"3fr 2fr"},{label:"40 / 60",value:"2fr 3fr"},{label:"70 / 30",value:"7fr 3fr"}] },
      gap: { type: "number", label: "Gap (px)" },
      mobile: { type: "select", label: "Mobile behaviour", options: [{label:"Stack",value:"stack"},{label:"Keep columns",value:"keep"}] }
    },
    defaultProps: { ratio:"1fr 1fr", gap:32, mobile:"stack" },
    render: ({ left: Left, right: Right, ratio, gap, mobile }) => <div className={`builder-columns builder-mobile-${mobile||"stack"}`} style={{display:"grid",gridTemplateColumns:ratio||"1fr 1fr",gap:Number(gap)||0,minWidth:0}}><div><Left /></div><div><Right /></div></div>
  },
  GridLayout: {
    label: "Grid",
    fields: { content:{type:"slot"}, minWidth:{type:"number",label:"Minimum item width (px)"}, gap:{type:"number",label:"Gap (px)"} },
    defaultProps: { minWidth:220, gap:20 },
    render: ({content:Content,minWidth,gap}) => <div style={{display:"grid",gridTemplateColumns:`repeat(auto-fit,minmax(min(100%,${Math.max(120,Number(minWidth)||220)}px),1fr))`,gap:Number(gap)||0,minWidth:0}}><Content /></div>
  },
  Heading: {
    label: "Heading",
    fields: { text:{type:"text",label:"Text"}, level:{type:"select",label:"HTML level",options:[{label:"H1",value:"h1"},{label:"H2",value:"h2"},{label:"H3",value:"h3"},{label:"H4",value:"h4"}]}, style:{type:"select",label:"Global style",options:[{label:"Display",value:"type-display"},{label:"H1",value:"type-h1"},{label:"H2",value:"type-h2"},{label:"H3",value:"type-h3"},{label:"H4",value:"type-h4"}]}, color:{type:"text",label:"Colour override"} },
    defaultProps: { text:"Add a heading", level:"h2", style:"type-h2", color:"" },
    render: ({text,level,style,color}) => { const Tag=(["h1","h2","h3","h4"].includes(level)?level:"h2") as any; return <Tag className={style||"type-h2"} style={{color:color||undefined}}>{text}</Tag>; }
  },
  Paragraph: {
    label: "Paragraph",
    fields: { text:{type:"textarea",label:"Text"}, style:{type:"select",label:"Global style",options:[{label:"Body",value:"type-body"},{label:"Large body",value:"type-body-large"},{label:"Mono label",value:"type-label"}]}, maxWidth:{type:"number",label:"Maximum width (px)"} },
    defaultProps: { text:"Add your text here.", style:"type-body", maxWidth:720 },
    render: ({text,style,maxWidth}) => <p className={style||"type-body"} style={{maxWidth:Number(maxWidth)||720}}>{text}</p>
  },
  Link: {
    label: "Link / CTA",
    fields: { label:{type:"text",label:"Label"}, href:{type:"text",label:"URL"}, target:{type:"select",label:"Open in",options:[{label:"Same tab",value:"_self"},{label:"New tab",value:"_blank"}]}, style:{type:"select",label:"Style",options:[{label:"Text",value:"text"},{label:"Outline",value:"outline"},{label:"Solid",value:"solid"}]}, icon:{type:"text",label:"Icon / suffix"} },
    defaultProps: { label:"Explore",href:"/",target:"_self",style:"text",icon:"↗" },
    render: ({label,href,target,style,icon}) => <a className={`editor-button editor-button-${style||"text"}`} href={href||"#"} target={target||"_self"} rel={target==="_blank"?"noreferrer":undefined}>{label} {icon}</a>
  },
  Media: {
    label: "Image / Media",
    fields: { src:{type:"text",label:"Image URL"}, alt:{type:"text",label:"Alt text"}, caption:{type:"text",label:"Caption"}, fit:{type:"select",label:"Image fit",options:[{label:"Cover",value:"cover"},{label:"Contain",value:"contain"}]}, ratio:{type:"select",label:"Aspect ratio",options:[{label:"Auto",value:"auto"},{label:"16:9",value:"16/9"},{label:"4:3",value:"4/3"},{label:"Square",value:"1/1"},{label:"Portrait",value:"3/4"}]} },
    defaultProps: { src:"",alt:"",caption:"",fit:"cover",ratio:"auto" },
    render: ({src,alt,caption,fit,ratio}) => <figure style={{margin:0,minWidth:0}}>{src?<img src={src} alt={alt||""} style={{display:"block",width:"100%",height:"auto",objectFit:fit||"cover",aspectRatio:ratio==="auto"?undefined:ratio}}/>:<div className="editor-image-placeholder">ADD AN IMAGE URL</div>}{caption&&<figcaption>{caption}</figcaption>}</figure>
  }
} satisfies Config["components"];
