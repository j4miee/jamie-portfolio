import manifest from "../content/originalProjects.json";
import privacy from "../content/privacy.json";
import type { PortfolioProject, PortfolioMedia, PortfolioSection } from "../content/portfolio";

// Public editorial content is version-controlled during the design phase.
// Never merge unreviewed database layout JSON or draft projects into this list.
export const projects = (manifest as PortfolioProject[]).filter(project => project.is_published !== false);
export type Project = PortfolioProject;
export type Media = PortfolioMedia;
export type Story = PortfolioSection;
export const featured = projects.find(p => p.slug === "thekirb") || projects[0];
const selection = ["being", "pulp", "missguided", "barbour", "tfs", "runriot"];
export const selectedProjects = selection.map(slug => projects.find(p => p.slug === slug)).filter((p): p is Project => Boolean(p));
export const projectPath = (p: Project) => "/works/" + p.slug;
export const projectThumbnail = (p: Project) => p.slug === "runriot" ? "/assets/portfolio/runriot-01.webp" : p.cover_image;
export const projectYear = (p: Project) => p.year_label || p.year || "";
export const mediaFor = (p: Project): Media[] => Array.isArray(p.content?.media) ? p.content.media : [];
export const storiesFor = (p: Project): Story[] => Array.isArray(p.content?.sections) ? p.content.sections : [];
export const contact = {
  email: "hello@jamiegough.com",
  instagram: "https://www.instagram.com/jmegfx/",
  behance: "https://behance.net/jamie-goug0dda",
  cv: "https://jamie-gough.tiiny.site/"
};
export const disciplines = ["Brand identity","Motion","Digital design","Art direction","Editorial","3D","Product design"];
export const experience = [
  { role:"Junior Designer", organisation:"PerScent", year:"2026 —" },
  { role:"Junior Designer", organisation:"The Fragrance Shop", year:"2025 — 26" },
  { role:"Designer / Videographer", organisation:"Freelance", year:"2025 —" },
  { role:"Apprentice Web Developer", organisation:"LazenbyBrown", year:"2017 — 19" }
];
export const privacyPolicy = privacy;
