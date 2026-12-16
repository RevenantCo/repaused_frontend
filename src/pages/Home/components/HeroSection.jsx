import { MoundShovel } from "lucide-react";
import Button from "../../../../components/Button";
import { TombstoneComponent } from "../../../../components/Tombstone";
import { Search } from "../../../../components/icons";
import { toTombstone } from "../utils/projectPresentation";
import { SkeletonBlock } from "../../../../components/Skeleton";

const FEATURE_POSITIONS = [
  "absolute left-0 top-[18%] opacity-90",
  "absolute right-0 top-[14%] opacity-90",
  "absolute left-1/2 top-[6%] -translate-x-1/2",
];

const FEATURE_TRANSFORMS = [
  { scale: 0.68, rotate: -8 },
  { scale: 0.68, rotate: 8 },
  { scale: 0.9, rotate: 0 },
];

function formatStat(value, loading, error) {
  if (loading) return "...";
  if (error || value === undefined || value === null) return "—";
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function HeroStat({ value, label, loading }) {
  return (
    <div className="flex flex-col">
      {loading ? (
        <SkeletonBlock className="h-8 w-24" />
      ) : (
        <span className="font-serif text-3xl text-[#ece8df] sm:text-4xl">
          {value}
        </span>
      )}
      <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
        {label}
      </span>
    </div>
  );
}

function HeroTombstone({ data, scale = 1, rotate = 0 }) {
  return (
    <div
      className="pointer-events-none origin-bottom"
      style={{ transform: `rotate(${rotate}deg) scale(${scale})` }}
    >
      <TombstoneComponent project={data.project} metadata={data.metadata} />
    </div>
  );
}

export default function HeroSection({ featuredProjects, featuredLoading, featuredError, stats, statsLoading, statsError }) {
  const resurrectedTotal = formatStat(stats?.resurrected, statsLoading, statsError);

  return (
    <section className="relative w-full overflow-hidden border-b border-[#232823]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-0 h-175 w-175 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(179,227,120,0.22), transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-350 grid-cols-1 items-center gap-10 px-5 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:py-20">
        <div className="flex max-w-2xl flex-col gap-6">
          <h1 className="font-serif text-5xl leading-[1.05] tracking-[-1.5px] text-[#ece8df] sm:text-6xl lg:text-7xl">
            Where side projects{" "}
            <span className="italic text-[#B3E378]">rest in peace.</span>
          </h1>

          <p className="max-w-xl text-base leading-7 text-[#A3A89F]">
            Bury the repo you'll never finish. Write its epitaph, confess what
            killed it, and leave the door open for someone else to bring it back.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button to="/bury-project" icon={<MoundShovel />}>
              Bury a project
            </Button>
            <Button
              to="/explore"
              filled={false}
              icon={<Search />}
              className="border-[#232823] text-[#A3A89F] hover:border-[#B3E378] hover:text-[#B3E378]"
            >
              Browse the graveyard
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap gap-12">
            <HeroStat value={formatStat(stats?.buried, statsLoading, statsError)} label="Buried" loading={statsLoading} error={statsError} />
            <HeroStat value={formatStat(stats?.flowers, statsLoading, statsError)} label="Flowers left" loading={statsLoading} error={statsError} />
            <HeroStat value={resurrectedTotal} label="Resurrections" loading={statsLoading} error={statsError} />
          </div>
        </div>

        <div className="relative mx-auto h-115 w-full max-w-140">
          {featuredError ? (
            <p role="alert" className="absolute inset-x-0 top-1/2 text-center font-mono text-xs text-[#e9a55b]">
              Featured projects are unavailable.
            </p>
          ) : featuredLoading ? (
            <div role="status" aria-label="Loading featured projects" className="relative h-115 w-full">
              <SkeletonBlock className="absolute left-1/2 top-[6%] h-72 w-52 -translate-x-1/2 rounded-t-[999px] rounded-b-2xl" />
              <SkeletonBlock className="absolute left-0 top-[18%] h-56 w-40 rounded-t-[999px] rounded-b-2xl opacity-70" />
              <SkeletonBlock className="absolute right-0 top-[14%] h-56 w-40 rounded-t-[999px] rounded-b-2xl opacity-70" />
            </div>
          ) : featuredProjects.length > 0 ? (
            featuredProjects.slice(0, 3).map((project, index) => {
              const tombstone = toTombstone(project);
              const transform = FEATURE_TRANSFORMS[index];
              return (
                <div key={project.id} className={FEATURE_POSITIONS[index]}>
                  <HeroTombstone
                    data={tombstone}
                    scale={transform.scale}
                    rotate={transform.rotate}
                  />
                </div>
              );
            })
          ) : (
            <p className="absolute inset-x-0 top-1/2 text-center font-mono text-xs text-[#6E726A]">
              No featured projects yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}