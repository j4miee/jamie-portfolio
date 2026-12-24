import type { Data } from "@puckeditor/core";

export const starterProjectLayout:Data={
 content:[
  {type:"ProjectHero",props:{id:"project-hero",showMeta:true,titleScale:"display",imageFit:"cover"}},
  {type:"ProjectOverview",props:{id:"project-overview",heading:"PROJECT OVERVIEW",showFacts:true}},
  {type:"ProjectChallenge",props:{id:"project-challenge",heading:"THE CHALLENGE",showDeliverables:true}},
  {type:"ProjectStory",props:{id:"project-story",showMedia:true}},
  {type:"ProjectGallery",props:{id:"project-gallery",heading:"PROJECT MEDIA",columns:"two"}},
 ],
 root:{props:{}}
};
export function mergeProjectLayout(master:Data,overrides?:Data|null):Data{
 if(!overrides?.content?.length)return master;
 const overrideById=new Map((overrides.content as any[]).map(item=>[String(item.props?.id||""),item]));
 return {...master,content:(master.content||[]).map((item:any)=>{
  const override=overrideById.get(String(item.props?.id||"")) as any;
  return override?{...item,props:{...item.props,...override.props}}:item;
 })} as Data;
}
const same=(a:any,b:any)=>JSON.stringify(a)===JSON.stringify(b);
export function projectLayoutOverrides(master:Data,edited:Data):Data{
 const editedById=new Map((edited.content||[] as any[]).map((item:any)=>[String(item.props?.id||""),item]));
 return {...edited,content:(master.content||[]).flatMap((item:any)=>{
  const changed=editedById.get(String(item.props?.id||"")) as any;
  if(!changed)return [];
  const props:Record<string,any>={id:item.props?.id};
  Object.entries(changed.props||{}).forEach(([key,value])=>{
   if(key!=="id"&&!same(value,item.props?.[key]))props[key]=value;
  });
  return Object.keys(props).length>1?[{type:item.type,props}]:[];
 })} as Data;
}
