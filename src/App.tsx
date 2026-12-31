import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import SiteShell from "./site/SiteShell";
import HomePage from "./site/HomePage";
import WorksPage from "./site/WorksPage";
import AboutPage from "./site/AboutPage";
import ProjectPage from "./site/ProjectPage";
import { NotFound, PrivacyPage } from "./site/UtilityPages";

const StudioCanvas = lazy(() => import("./studio/Canvas"));
const Admin = lazy(() => import("./site/AdminBoundary"));
export default function App(){
 return <Routes>
   <Route path="/__studio-canvas" element={<Suspense fallback={null}><StudioCanvas/></Suspense>}/>
   <Route path="/admin/*" element={<Suspense fallback={<p role="status">Loading administration…</p>}><Admin/></Suspense>}/>
   <Route element={<SiteShell/>}>
     <Route index element={<HomePage/>}/>
     <Route path="/works" element={<WorksPage/>}/>
     <Route path="/nav" element={<Navigate to="/works" replace/>}/>
     <Route path="/about" element={<AboutPage/>}/>
     <Route path="/works/:slug" element={<ProjectPage/>}/>
     <Route path="/privacy-policy" element={<PrivacyPage/>}/>
     <Route path="*" element={<NotFound/>}/>
   </Route>
 </Routes>
}
