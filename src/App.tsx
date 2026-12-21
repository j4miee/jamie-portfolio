import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Works from "./pages/Works";
import Admin from "./pages/Admin";
import DynamicPage from "./pages/DynamicPage";
import ProjectDetail from "./pages/ProjectDetail";
import SiteNavigation from "./components/SiteNavigation";
import PublishedPage from "./components/PublishedPage";
import GlobalStyles from "./components/GlobalStyles";

function SiteShell(){
  const location=useLocation();
  const navigate=useNavigate();
  useEffect(()=>{
    window.scrollTo(0,0);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observeReveals=(root:ParentNode,observer?:IntersectionObserver)=>{
      const nodes=Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
      if(reduced||!observer){nodes.forEach(node=>node.classList.add("is-visible"));return;}
      nodes.forEach(node=>observer.observe(node));
    };
    if(reduced||!("IntersectionObserver" in window)){
      observeReveals(document);
      return;
    }
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    }),{threshold:.12,rootMargin:"0px 0px -5% 0px"});
    observeReveals(document,observer);
    const mutationObserver=new MutationObserver(records=>{
      records.forEach(record=>record.addedNodes.forEach(node=>{
        if(node instanceof HTMLElement){
          if(node.matches(".reveal"))observer.observe(node);
          observeReveals(node,observer);
        }
      }));
    });
    const target=document.querySelector("main")||document.body;
    mutationObserver.observe(target,{childList:true,subtree:true});
    return()=>{observer.disconnect();mutationObserver.disconnect();};
  },[location.pathname]);
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let frame=0;
    const update=()=>{
      if(frame)cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach(node=>{
          const speed=Number(node.dataset.parallax||.02);
          const rect=node.getBoundingClientRect();
          const offset=(rect.top+rect.height/2-window.innerHeight/2)*speed;
          node.style.setProperty("--parallax-y",`${-offset}px`);
        });
      });
    };
    update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[location.pathname]);
  if(location.pathname.startsWith("/admin"))return <Admin/>;
  const home=location.pathname==="/";
  return <>
    <GlobalStyles/>
    <SiteNavigation onBack={()=>home?document.getElementById("selected-work")?.scrollIntoView({behavior:"smooth"}):navigate(-1)}/>
    <main>
      <Routes>
        <Route path="/" element={<PublishedPage slug="home" fallback={<Home/>}/>}/>
        <Route path="/about" element={<PublishedPage slug="about" fallback={<About/>}/>}/>
        <Route path="/works/:slug" element={<ProjectDetail/>}/>
        <Route path="/works" element={<PublishedPage slug="works" fallback={<Works/>}/>}/>
        <Route path="/works/*" element={<PublishedPage slug="works" fallback={<Works/>}/>}/>
        <Route path="/:slug" element={<DynamicPage/>}/>
        <Route path="*" element={<DynamicPage/>}/>
      </Routes>
    </main>
    <div className="site-grid-lines" aria-hidden="true"><span/><span/></div>
  </>;
}
export default function App(){return <SiteShell/>;}
