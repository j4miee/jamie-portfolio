import manifest from "../content/originalProjects.json";
import privacy from "../content/privacy.json";
import dimensions from "./imageDimensions.json";
import type { PortfolioProject, PortfolioMedia, PortfolioSection } from "../content/portfolio";

// Keep the public design independent of the archived visual-editor records.
const published = (manifest as PortfolioProject[]).filter(project => project.is_published !== false);
export type Project = PortfolioProject;
export type Media = PortfolioMedia;
export type Story = PortfolioSection;
const ordered = (slugs: string[]) => slugs.map(slug => published.find(p => p.slug === slug)).filter((p): p is Project => Boolean(p));
const indexOrder = ["barbour", "missguided", "thekirb", "tfs", "runriot", "being", "pulp", "framer", "mon", "myscript", "kitchen-sink", "barkandbloom"];
export const projects = [...ordered(indexOrder), ...published.filter(p => !indexOrder.includes(p.slug))];
export const featured = published.find(p => p.slug === "thekirb") || projects[0];
export const selectedProjects = ordered(["barbour", "missguided", "tfs", "runriot", "being", "pulp", "framer", "mon", "myscript", "kitchen-sink"]);
// The reference Missguided case study links from Web Design to Barbour.
const caseStudyOrder = ["thekirb", "being", "pulp", "framer", "missguided", "barbour", "tfs", "runriot", "mon", "myscript", "kitchen-sink", "barkandbloom"];
export const caseStudies = [...ordered(caseStudyOrder), ...published.filter(p => !caseStudyOrder.includes(p.slug))];
export const projectPath = (p: Project) => "/works/" + p.slug;
export const projectThumbnail = (p: Project) => p.slug === "runriot" ? "/assets/portfolio/runriot-01.webp" : p.cover_image;
export const imageDimensions = (src: string): {width?: number; height?: number} => (dimensions as Record<string, {width: number; height: number}>)[src] || {};
export const projectYear = (p: Project) => p.year_label || p.year || "";
export const mediaFor = (p: Project): Media[] => Array.isArray(p.content?.media) ? p.content.media : [];
export const storiesFor = (p: Project): Story[] => Array.isArray(p.content?.sections) ? p.content.sections : [];
export const contact = {
  email: "hello@jamiegough.com",
  instagram: "https://www.instagram.com/jmegfx/",
  behance: "https://behance.net/jamie-goug0dda",
  cv: "https://jamie-gough.tiiny.site/"
};
export const disciplines = ["Art Direction", "Editorial", "3D", "Product Design", "Motion", "Branding", "Web / UX"];
export const experience = [
  { role: "Junior Designer", organisation: "PerScent", year: "2026 —" },
  { role: "Junior Designer", organisation: "TFS", year: "2025 — 26" },
  { role: "Designer / Videographer", organisation: "Freelance", year: "2025 —" },
  { role: "Apprentice Web Developer", organisation: "LazenbyBrown", year: "2017 — 19" }
];
export const privacyPolicy = privacy;
