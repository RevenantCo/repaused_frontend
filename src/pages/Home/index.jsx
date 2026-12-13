import BackFromTheDeadSection from "./components/BackFromTheDeadSection";
import FreshGravesSection from "./components/FreshGravesSection";
import HeroSection from "./components/HeroSection";
import PublicGraveyardsSection from "./components/PublicGraveyardsSection";
import { useHomeData } from "./useHomeData";

export default function Home() {
  const homeData = useHomeData();

  return (
    <main className="flex w-full flex-col">
      <HeroSection
        featuredProjects={homeData.featuredProjects}
        featuredLoading={homeData.featuredLoading}
        featuredError={homeData.featuredError}
        stats={homeData.stats}
        statsLoading={homeData.statsLoading}
        statsError={homeData.statsError}
      />
      <FreshGravesSection />
      <PublicGraveyardsSection
        graveyards={homeData.graveyards}
        loading={homeData.graveyardsLoading}
        error={homeData.graveyardsError}
      />
      <BackFromTheDeadSection
        projects={homeData.resurrectedProjects}
        loading={homeData.resurrectedLoading}
        error={homeData.resurrectedError}
      />
    </main>
  );
}