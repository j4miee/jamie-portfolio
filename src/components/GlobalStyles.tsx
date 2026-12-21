import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Tokens={blue:string;ink:string;displaySize:string;h1Size:string;h2Size:string;h3Size:string;h4Size:string;bodySize:string;bodyLargeSize:string;lineHeight:string;letterSpacing:string;buttonRadius:string;monoSize:string};
export const defaultTokens:Tokens={blue:"#101df5",ink:"#111111",displaySize:"13vw",h1Size:"9vw",h2Size:"5.5vw",h3Size:"3.6vw",h4Size:"2.4vw",bodySize:"16px",bodyLargeSize:"2.4vw",lineHeight:"1.5",letterSpacing:"-0.04em",buttonRadius:"0px",monoSize:"10px"};
export default function GlobalStyles(){
 const [tokens,setTokens]=useState<Tokens>(defaultTokens);
 useEffect(()=>{
  let alive=true;
  if(supabase)void supabase.from("page_layouts").select("draft_data,published_data").eq("slug","global-styles").maybeSingle().then(({data})=>{
   if(alive){const tokens=data?.published_data?.tokens||data?.draft_data?.tokens;if(tokens)setTokens({...defaultTokens,...tokens});}
  });
  return()=>{alive=false;};
 },[]);
 useEffect(()=>{
  const safe=(value:string,fallback:string)=>/^[#(),.%\w\s-]+$/.test(value)?value:fallback;
  const css=`
   :root{
    --blue:${safe(tokens.blue,defaultTokens.blue)};
    --ink:${safe(tokens.ink,defaultTokens.ink)};
    --global-display-size:clamp(76px, ${safe(tokens.displaySize,defaultTokens.displaySize)}, 190px);
    --global-h1-size:clamp(58px, ${safe(tokens.h1Size,defaultTokens.h1Size)}, 132px);
    --global-h2-size:clamp(38px, ${safe(tokens.h2Size,defaultTokens.h2Size)}, 76px);
    --global-h3-size:clamp(28px, ${safe(tokens.h3Size,defaultTokens.h3Size)}, 48px);
    --global-h4-size:clamp(20px, ${safe(tokens.h4Size,defaultTokens.h4Size)}, 30px);
    --global-body-size:${safe(tokens.bodySize,defaultTokens.bodySize)};
    --global-body-large-size:${safe(tokens.bodyLargeSize,defaultTokens.bodyLargeSize)};
    --global-line-height:${safe(tokens.lineHeight,defaultTokens.lineHeight)};
    --global-letter-spacing:${safe(tokens.letterSpacing,defaultTokens.letterSpacing)};
    --global-button-radius:${safe(tokens.buttonRadius,defaultTokens.buttonRadius)};
    --global-mono-size:${safe(tokens.monoSize,defaultTokens.monoSize)};
   }
   .type-display{font-size:var(--global-display-size)}
   .type-h1{font-size:var(--global-h1-size)}
   .type-h2{font-size:var(--global-h2-size)}
   .type-h3{font-size:var(--global-h3-size)}
   .type-h4{font-size:var(--global-h4-size)}
   .type-body{font-size:var(--global-body-size);line-height:var(--global-line-height)}
   .type-body-large{font-size:var(--global-body-large-size);line-height:var(--global-line-height)}
   .type-label{font-size:var(--global-mono-size)}
   .editor-button{border-radius:var(--global-button-radius)}
  `;
  let node=document.getElementById("site-global-design-tokens") as HTMLStyleElement|null;
  if(!node){node=document.createElement("style");node.id="site-global-design-tokens";document.head.appendChild(node);}
  node.textContent=css;
 },[tokens]);
 return null;
}
