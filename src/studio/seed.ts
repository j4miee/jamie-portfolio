// Native layer document derived from the approved public templates. No Puck
// records, legacy components, or screenshots feed the new visual editor.
import { caseStudies, contact, disciplines, experience, featured, mediaFor, privacyPolicy, projects, projectPath, projectThumbnail, projectYear, selectedProjects, storiesFor } from "../site/content";
import type { Project } from "../site/content";
import type { Layer, LayerKind, Workspace } from "./model";

export const pageOptions=[{key:"home",label:"Homepage",path:"/"},{key:"works",label:"Works",path:"/works"},{key:"about",label:"About",path:"/about"},{key:"privacy",label:"Privacy policy",path:"/privacy-policy"},...projects.map(p=>({key:"project:"+p.slug,label:p.title,path:projectPath(p)}))];
export const pathFor=(key:string)=>pageOptions.find(p=>p.key===key)?.path||"/";
export const keyFor=(path:string)=>pageOptions.find(p=>p.path===path)?.key;
export const docLabel=(key:string)=>key==="shared-nav"?"Navigation · shared":key==="shared-footer"?"Footer · shared":pageOptions.find(p=>p.key===key)?.label||key;
type Options=Omit<Partial<Layer>,"id"|"name"|"kind">;
function factory(doc:string) {
  let count=0;
  const node=(kind:LayerKind,name:string,options:Options={}):Layer=>({id:doc.replace(":","-")+"-"+(++count),name,kind,...options});
  const box=(name:string,className:string,children:Layer[],options:Options={})=>node("frame",name,{tag:"div",className,children,...options});
  const stack=(name:string,className:string,children:Layer[],options:Options={})=>node("stack",name,{tag:"div",className,children,...options});
  const grid=(name:string,className:string,children:Layer[],options:Options={})=>node("grid",name,{tag:"div",className,children,...options});
  const text=(name:string,value:string,tag="span",className="",options:Options={})=>node("text",name,{tag,text:value,className,...options});
  const fit=(name:string,value:string,className="")=>node("fit",name,{text:value,className});
  const img=(name:string,src:string,alt:string,className="",options:Options={})=>node("image",name,{src,alt,className,...options});
  const link=(name:string,href:string,className:string,options:Options={})=>node("link",name,{href,className,...options});
  const arrow=(direction:Layer["direction"]="up-right")=>node("arrow","Arrow",{direction,decorative:true});
  const marquee=()=>node("marquee","Disciplines marquee",{items:[...disciplines]});
  return {node,box,stack,grid,text,fit,img,link,arrow,marquee};
}
function header():Layer[]{
  const {node,grid,stack,link,arrow}=factory("shared-nav");
  return [grid("Site navigation","v2-header",[
    stack("Menu cell","v2-header-edge",[
      link("Works menu","/works","v2-edge-link v2-work-menu-link",{label:"Open works navigation",condition:"notArchive",children:[arrow("down")]}),
      link("Return home","/","v2-edge-link",{label:"Return home",condition:"archive",children:[arrow("left")]})
    ]),
    stack("Navigation centre","v2-header-center",[
      link("Wordmark","/","v2-wordmark",{text:"JAMIE GOUGH",label:"Jamie Gough, home"}),
      stack("Page links","v2-nav",[
        link("Works","/works","",{text:"works",condition:"notArchive"}),
        link("About","/about","",{text:"about",condition:"notAbout"})
      ],{tag:"nav",label:"Primary navigation"})
    ]),
    link("Contact","mailto:"+contact.email,"v2-header-edge v2-edge-link v2-header-contact",{text:"@",hireHref:"#contact",label:"Contact Jamie"}),
    node("menu-toggle","Mobile menu toggle"),
    node("menu-panel","Mobile & tablet menu",{tag:"nav",className:"v2-compact-menu",label:"Compact navigation",anchor:"compact-nav",children:[
      link("About","/about","v2-compact-nav-row",{text:"about"}),
      link("Selected works","/works","v2-compact-nav-row",{text:"selected works"}),
      stack("Social and CV buttons","v2-compact-social",[
        link("Instagram",contact.instagram,"v2-pill",{text:"instagram",newTab:true}),
        link("Behance",contact.behance,"v2-pill",{text:"behance",newTab:true}),
        link("CV",contact.cv,"v2-pill",{text:"cv",newTab:true})
      ])
    ]})
  ],{tag:"header"})];
}
function footer():Layer[]{
  const {box,stack,text,fit,link}=factory("shared-footer");
  return [box("Site footer","v2-footer",[
    box("Hire me","v2-frame v2-footer-main",[
      link("Hire me title","mailto:"+contact.email,"v2-footer-title",{children:[fit("Display wordmark","HIRE ME")]}),
      link("Email","mailto:"+contact.email,"v2-email",{text:contact.email}),
      stack("Contact links","v2-footer-links",[
        stack("External links","",[link("CV",contact.cv,"v2-pill",{text:"CV",newTab:true}),link("Behance",contact.behance,"v2-pill",{text:"BEHANCE",newTab:true})],{tag:"nav",label:"External links"}),
        text("Credit","SITE DESIGNED & BUILT BY ME")
      ])
    ],{condition:"hire",reveal:true}),
    box("Copyright row","v2-footer-line",[box("Copyright frame","v2-frame",[text("Copyright","(C) JAMIE GOUGH")])]),
    box("Privacy row","v2-footer-privacy",[box("Privacy frame","v2-frame",[link("Privacy policy","/privacy-policy","",{text:"PRIVACY POLICY"})])])
  ],{tag:"footer",anchor:"contact"})];
}
function home():Layer[]{
  const {box,stack,grid,text,fit,img,link,arrow,marquee}=factory("home");
  function card(p:Project,isFeatured=false):Layer {
    return link(p.title,projectPath(p),"v2-project-card"+(isFeatured?" v2-featured-card":""),{label:"View "+p.title,reveal:true,children:[
      box("Artwork frame","v2-card-artwork",[
        img("Artwork",isFeatured?p.cover_image:projectThumbnail(p),p.image_alt||p.title,"",{eager:isFeatured}),
        stack("Hover caption","v2-card-hover",[arrow()],{tag:"span",text:p.title,decorative:true})
      ],{parallax:"crop"})
    ]});
  }
  return [
    box("Hero","v2-hero",[
      box("Wordmark frame","v2-hero-wordmark",[
        stack("Name stack","v2-hero-name",[
          fit("First name","JAMIE","v2-name-first"),
          box("Surname","v2-name-last",[
            text("Animated name label","GOUGH","span","v2-sr-only v2-animated-name-label"),
            img("Animated surname","/assets/portfolio/hero-texture.gif","","v2-name-animation",{eager:true}),
            fit("Reduced motion name","GOUGH","v2-still-name")
          ],{tag:"span"})
        ],{tag:"h1"})
      ]),
      link("Hero scroll arrow","#intro","v2-scroll-circle",{label:"Scroll to introduction",children:[box("Oval badge","v2-scroll-badge",[arrow("down")],{tag:"span"})]})
    ],{tag:"section"}),
    stack("Introduction","v2-frame v2-intro",[
      text("Heading","MULTIMEDIA DESIGNER","h2"),
      text("Description","Focussed on brand systems, motion, web\n and experience design.","p","",{lineBreaks:"desktop"}),
      link("CV button",contact.cv,"v2-pill v2-cv-link",{text:"CV",newTab:true})
    ],{tag:"section",anchor:"intro",reveal:true}),
    ...(featured?[box("Featured project","v2-bleed v2-featured",[card(featured,true)],{tag:"section",label:"Featured project"})]:[]),
    stack("Experience","v2-experience",experience.map(item=>box(item.organisation,"v2-experience-row",[
      grid("Experience row","v2-frame",[text("Role",item.role),text("Organisation",item.organisation),text("Year",item.year)],{reveal:true})
    ])),{tag:"section",label:"Experience"}),
    stack("Selected works","v2-work-section",[
      box("Works heading","v2-work-title",[box("Title frame","v2-frame",[text("Title","/ WORKS","h2")])],{tag:"header"}),
      box("Works description","v2-work-intro",[stack("Description and year","v2-frame",[
        text("Description","My work focusses primarily on brand identity, motion design but also extends into campaign, 3D design and web development.","p"),
        text("Year","2023-26")
      ],{reveal:true})]),
      grid("Project grid","v2-bleed v2-project-grid",selectedProjects.map(p=>card(p)))
    ],{tag:"section",anchor:"work"}),
    marquee(),
    box("All works panel","v2-frame v2-all-work",[link("All works link","/works","v2-all-work-panel",{label:"View all works",children:[text("Button label","All Works")]})],{tag:"section",reveal:true})
  ];
}
function works():Layer[]{
  const {box,stack,text,link,arrow,img}=factory("works");
  return [box("Works index","v2-works-page",[
    text("Accessible page title","Works","h1","v2-sr-only"),
    stack("Project list","v2-index-list",projects.map(p=>link(p.title,projectPath(p),"v2-index-row",{children:[
      stack("Title","v2-frame v2-index-title",[arrow("right"),text("Project name",p.title,"h2")]),
      box("Hover preview","v2-index-preview",[img("Preview artwork",projectThumbnail(p),"")],{tag:"span",decorative:true})
    ]})))
  ],{tag:"section"})];
}
function about():Layer[]{
  const {box,stack,grid,text,img,marquee}=factory("about");
  return [box("About page","v2-about",[
    text("Accessible page title","About","h1","v2-sr-only"),
    grid("About introduction","v2-frame v2-about-intro",[
      stack("Biography","v2-about-copy",[
        text("Intro","Multidisciplinary designer based in Manchester.","p"),
        text("Practice","Focussed on brand systems, motion and web\n but my practice extends into product design,\n editorial and art direction.","p","",{lineBreaks:"desktop"})
      ]),
      stack("Qualification","v2-qualification",[text("Degree","BA (Hons) Graphic Design","p"),text("School","Manchester School of Art","p"),text("Result","First Class","p")]),
      text("Brands","In my current role, I have worked with a range of high visibility brands such as Barbour, Belstaff, Missguided and others.","p","v2-about-brands")
    ],{tag:"section"}),
    marquee(),
    box("Portrait row","v2-about-portrait-row",[box("Portrait frame","v2-frame",[box("Portrait artwork","v2-portrait",[img("Portrait","/assets/portfolio/portrait.webp","Portrait of Jamie Gough")],{tag:"figure",reveal:true,parallax:"crop"})])])
  ],{tag:"article"})];
}
function project(p:Project,index:number):Layer[]{
  const {node,box,stack,grid,text,link,img}=factory("project:"+p.slug);
  const previous=caseStudies[(index+caseStudies.length-1)%caseStudies.length],next=caseStudies[(index+1)%caseStudies.length];
  const media=mediaFor(p),stories=storiesFor(p);
  return [box("Case study","v2-project-detail",[
    stack("Project information","v2-detail-header",[
      box("Title row","v2-detail-title-row",[box("Title frame","v2-frame",[text("Project title",p.title,"h1")])]),
      box("Description row","v2-detail-description",[box("Description frame","v2-frame",[text("Summary",p.summary||p.description||"","p")])]),
      box("Metadata row","v2-detail-meta",[stack("Disciplines and year","v2-frame",[text("Disciplines",p.category.replaceAll(" / "," | ")),...(projectYear(p)?[text("Year",projectYear(p))]:[])])]),
      stack("Previous and next","v2-frame v2-neighbours",[link("Previous project",projectPath(previous),"",{text:"< "+previous.title}),link("Next project",projectPath(next),"",{text:next.title+" >"})],{tag:"nav",label:"Other projects"})
    ],{tag:"header"}),
    box("Hero cover","v2-bleed v2-detail-cover",[img("Cover image",p.cover_image,p.image_alt||p.title,"",{eager:true})],{tag:"figure",anchor:"project-artwork",parallax:"float"}),
    ...(p.challenge||p.deliverables?.length||stories.length?[stack("Case study story","v2-project-story",[
      ...(p.challenge||p.deliverables?.length?[box("Project overview","v2-story-section",[grid("Overview frame","v2-frame",[
        text("Section title","Project","h2"),
        box("Overview content","",[
          ...(p.challenge?[text("Challenge",p.challenge,"p")]:[]),
          ...(p.deliverables?.length?[stack("Deliverables","v2-deliverables",p.deliverables.map(d=>text("Deliverable",d,"li")),{tag:"ul",label:"Deliverables"})]:[])
        ])
      ])],{tag:"section"})]:[]),
      ...stories.map(s=>box(s.heading||"Overview","v2-story-section",[grid("Story frame","v2-frame",[text("Section title",s.heading||"Overview","h2"),text("Body",s.body,"p")])],{tag:"section"}))
    ])]:[]),
    ...(media.length?[grid("Gallery","v2-frame v2-gallery",media.map((m,i)=>box("Artwork "+(i+1),"v2-gallery-item"+(p.slug!=="missguided"&&m.width==="wide"?" is-wide":""),[
      box("Media frame","v2-gallery-art",[m.type==="video"?node("video","Video",{src:m.url}):img("Gallery image",m.url,m.alt||p.title+" — artwork "+(i+1))]),
      ...(m.caption?[text("Caption",m.caption,"figcaption")]:[])
    ],{tag:"figure",reveal:true,parallax:m.type==="video"?undefined:"gallery"})),{tag:"section",label:"Project gallery"})]:[])
  ],{tag:"article"})];
}
function privacy():Layer[]{
  const {box,text,link}=factory("privacy");
  return [box("Privacy page","v2-frame v2-privacy",[
    text("Page title","Privacy policy.","h1"),
    box("Policy text","v2-privacy-copy",privacyPolicy.map((line,i)=>/^\d+\. /.test(line)?text("Heading "+(i+1),line,"h2"):line.startsWith("https://")?box("Policy link","",[link("Link",line,"",{text:line})],{tag:"p"}):text("Paragraph "+(i+1),line,"p")))
  ],{tag:"article"})];
}
export const seedWorkspace:Workspace={version:1,documents:{"shared-nav":header(),"shared-footer":footer(),home:home(),works:works(),about:about(),privacy:privacy(),...Object.fromEntries(caseStudies.map((p,i)=>["project:"+p.slug,project(p,i)]))}};
export const visibleDocs=(key:string)=>["shared-nav",key,"shared-footer"];
