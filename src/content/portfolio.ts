import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import imported from "./originalProjects.json";

export type PortfolioMedia = { id: string; type: "image" | "video"; url: string; alt?: string; caption?: string; width?: "normal" | "wide" };
export type PortfolioSection = { id: string; heading: string; body: string; mediaId?: string };
export type PortfolioProject = {
  id: string; title: string; slug: string; category: string; year: string; year_label?: string | null;
  subtitle?: string | null; summary?: string | null; categories?: string[] | null; tags?: string[];
  cover_image: string; image_alt: string; description: string; project_url: string;
  challenge?: string; deliverables?: string[]; content: any; sort_order: number; is_featured?: boolean; is_published?: boolean;
};
export const originalProjects = imported as PortfolioProject[];
export const originalExperience = [
  { id: "perscent", role: "Junior Designer", organisation: "PerScent", date_label: "2026 —" },
  { id: "tfs", role: "Junior Designer", organisation: "TFS", date_label: "2025 — 26" },
  { id: "freelance", role: "Designer / Videographer", organisation: "Freelance", date_label: "2025 —" },
  { id: "lazenbybrown", role: "Apprentice Web Developer", organisation: "LazenbyBrown", date_label: "2017 — 19" },
];
export const originalProfile = {
  intro: "Multidisciplinary designer based in Manchester.",
  bio: "Focussed on brand systems, motion and web but my practice extends into product design, editorial and art direction.",
  profile_text: "In my current role, I have worked with a range of high visibility brands such as Barbour, Belstaff, Missguided and others.",
};
export const disciplines = ["MOTION","BRANDING","WEB / UX","ART DIRECTION","EDITORIAL","3D","PRODUCT DESIGN"];
export const projectFields = "id,title,slug,subtitle,summary,category,categories,tags,year,year_label,cover_image,image_alt,description,project_url,challenge,deliverables,content,sort_order,is_featured,is_published";

export function usePortfolioProjects() {
  const [items, setItems] = useState<PortfolioProject[]>(supabase ? [] : originalProjects);
  const [loading, setLoading] = useState(Boolean(supabase));
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    void supabase.from("projects").select(projectFields).eq("is_published", true).order("sort_order").then(({data,error}) => {
      if (!alive) return;
      // A successful empty collection is intentional: never resurrect unpublished projects.
      if (!error) setItems((data || []) as PortfolioProject[]);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);
  return {items,loading};
}
export function usePortfolioExperience() {
  const [items,setItems] = useState(supabase ? [] as typeof originalExperience : originalExperience);
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    void supabase.from("experience").select("id,role,organisation,date_label").eq("is_visible",true).order("sort_order").then(({data,error}) => {
      if (alive && !error) setItems(data || []);
    });
    return () => { alive = false; };
  }, []);
  return items;
}
