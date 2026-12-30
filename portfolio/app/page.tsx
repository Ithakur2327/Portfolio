import dynamic from "next/dynamic";
import { HeroSection } from "@/components/HeroSection";
import { SparklesBridge } from "@/components/SparklesBridge";
import { AboutSection } from "@/components/AboutSection";
import { DotJoin } from "@/components/DotBackground";
import { ScrollFadeAndTop } from "@/components/ScrollFadeAndTop";
import { ExperienceSection } from "@/components/ExperienceSection";
import { getAvatarVersion } from "@/lib/avatar";

const StatsSection = dynamic(() => import("@/components/StatsSection").then(m => m.StatsSection));
const SkillsSection = dynamic(() => import("@/components/SkillsSection").then(m => m.SkillsSection));
const ProjectsSection = dynamic(() => import("@/components/ProjectsSection").then(m => m.ProjectsSection));
const EducationSection = dynamic(() => import("@/components/EducationSection").then(m => m.EducationSection));
const CertificationsSection = dynamic(() => import("@/components/CertificationsSection").then(m => m.CertificationsSection));
const QuoteBoard = dynamic(() => import("@/components/QuoteBoard").then(m => m.QuoteBoard));
const Footer = dynamic(() => import("@/components/Footer").then(m => m.Footer));
const FooterLogotype = dynamic(() => import("@/components/Footer").then(m => m.FooterLogotype));

export default function Home() {
  const avatarVersion = getAvatarVersion();
  return (
    <>
      <main style={{ paddingTop: "calc(var(--nav-h) + env(safe-area-inset-top, 0px))" }}>
        <SparklesBridge />
        <div className="page-wrapper">
          {/* One background for the whole page: the hero and every section sit on it, joined together. */}
          <div className="sections-shell sections-panel s3d-stack">
            <HeroSection avatarVersion={avatarVersion} />
            <AboutSection />
            <DotJoin compact />
            <ExperienceSection />
            <DotJoin compact />
            <StatsSection />
            <DotJoin compact />
            <SkillsSection />
            <DotJoin compact />
            <ProjectsSection />
            <DotJoin compact />
            <EducationSection />
            <DotJoin compact />
            <CertificationsSection />
            <DotJoin compact />
            <DotJoin compact />
            <QuoteBoard />
            <Footer />
          </div>
          <FooterLogotype />
        </div>
      </main>
      <ScrollFadeAndTop />
    </>
  );
}