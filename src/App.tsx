import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Works from "./pages/Works";
import Admin from "./pages/Admin";\nimport DynamicPage from "./pages/DynamicPage";\nimport ProjectDetail from "./pages/ProjectDetail";
import SiteNavigation from "./components/SiteNavigation";
import PublishedPage from "./components/PublishedPage";

function SiteShell(){
  const location=useLocation();
  const navigate=useNavigate();
  useEffect(()=>{
    window.scrollTo(0,0);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes=Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if(!reduced&&"IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
      }),{threshold:.12,rootMargin:"0px 0px -5% 0px"});
      nodes.forEach(node=>observer.observe(node));
      return()=>observer.disconnect();
    }
    nodes.forEach(node=>node.classList.add("is-visible"));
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
    <SiteNavigation onBack={()=>home?document.getElementById("selected-work")?.scrollIntoView({behavior:"smooth"}):navigate(-1)}/>
    <main>
      <Routes>
        <Route path="/" element={<PublishedPage slug="home" fallback={<Home/>}/>}/>
        <Route path="/about" element={<PublishedPage slug="about" fallback={<About/>}/>}/>
        <Route path="/works/:slug" element={<ProjectDetail/>}/>\n        <Route path="/works" element={<PublishedPage slug="works" fallback={<Works/>}/>}/>\n        <Route path="/works/*" element={<PublishedPage slug="works" fallback={<Works/>}/>}/>
        <Route path="/:slug" element={<DynamicPage/>}/>\n        <Route path="*" element={<DynamicPage/>}/>
      </Routes>
    </main>
    <div className="site-grid-lines" aria-hidden="true"><span/><span/></div>
  </>;
}
export default function App(){return <SiteShell/>;}
