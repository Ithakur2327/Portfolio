import dynamic from "next/dynamic";
import { HeroSection }     from "@/components/HeroSection";
import { SparklesBridge }  from "@/components/SparklesBridge";
import { AboutSection }    from "@/components/AboutSection";
import { DotJoin } from "@/components/DotBackground";
import { ScrollFadeAndTop } from "@/components/ScrollFadeAndTop";
import { ExperienceSection } from "@/components/ExperienceSection";
import { Panel3D } from "@/components/Panel3D";
import { getAvatarVersion }  from "@/lib/avatar";

// Everything below the first screens is code-split: still server-rendered (so the
// HTML is complete and SEO is unchanged) but its JavaScript is downloaded and
// hydrated as separate, smaller tasks instead of one big block at startup.
const StatsSection          = dynamic(() => import("@/components/StatsSection").then(m => m.StatsSection));
const SkillsSection         = dynamic(() => import("@/components/SkillsSection").then(m => m.SkillsSection));
const ProjectsSection       = dynamic(() => import("@/components/ProjectsSection").then(m => m.ProjectsSection));
const EducationSection      = dynamic(() => import("@/components/EducationSection").then(m => m.EducationSection));
const CertificationsSection = dynamic(() => import("@/components/CertificationsSection").then(m => m.CertificationsSection));
const QuoteBoard            = dynamic(() => import("@/components/QuoteBoard").then(m => m.QuoteBoard));
const Footer                = dynamic(() => import("@/components/Footer").then(m => m.Footer));
const FooterLogotype        = dynamic(() => import("@/components/Footer").then(m => m.FooterLogotype));

export default function Home() {
  const avatarVersion = getAvatarVersion();
  return (
    <>
      <main style={{ paddingTop: "calc(var(--nav-h) + env(safe-area-inset-top, 0px))" }}>
        <SparklesBridge />
        <div className="page-wrapper">
          {/* The hero is used exactly as it is; it takes no children. */}
          <HeroSection avatarVersion={avatarVersion} />
          <div className="sections-shell">
            <Panel3D className="sections-panel" tilt={false}>
              <div className="s3d-stack">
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
                <CertificationsSection />
                <DotJoin compact />
                <QuoteBoard />
                <Footer />
              </div>
            </Panel3D>
          </div>
          <FooterLogotype />
        </div>
      </main>
      <ScrollFadeAndTop />
    </>
  );
}