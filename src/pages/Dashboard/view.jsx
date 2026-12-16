import { Link } from "react-router-dom";
import Button from "../../../components/Button";
import LoadMoreButton from "../../../components/LoadMoreButton";
import { TombstoneComponent } from "../../../components/Tombstone";
import {
  Candle,
  Check,
  ChevronDown,
  Flower,
  Ghost,
  Plus,
  Search,
  Shovel,
  Sparkles,
  X,
} from "../../../components/icons";
import { toTombstone } from "../Home/utils/projectPresentation";

const GRAVEYARD_SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest" },
  { value: "created_at:asc", label: "Oldest" },
  { value: "title:asc", label: "Title A–Z" },
  { value: "count:desc", label: "Most projects" },
];

const PROJECT_SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest" },
  { value: "created_at:asc", label: "Oldest" },
  { value: "flowers:desc", label: "Most flowered" },
  { value: "name:asc", label: "Name A–Z" },
];

const PROJECT_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "buried", label: "Resting" },
  { value: "resurrected", label: "Resurrected" },
];

const PRAYER_STATUS_STYLES = {
  pending: "border-[#E9A55B]/30 bg-[#E9A55B]/10 text-[#E9A55B]",
  accepted: "border-[#B3E378]/30 bg-[#B3E378]/10 text-[#B3E378]",
  rejected: "border-[#6E726A]/40 bg-[#1A1D1A] text-[#A3A89F]",
  declined: "border-[#6E726A]/40 bg-[#1A1D1A] text-[#A3A89F]",
};

function formatShortDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function RetryButton({ onClick, label = "Try again" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#363c36] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:border-[#B3E378] hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
    >
      {label}
    </button>
  );
}

function SortSelect({ value, options, onChange }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F] transition-colors focus-within:border-[#B3E378]/60 focus-within:ring-2 focus-within:ring-[#B3E378]/20">
      <span className="font-mono text-[10px] uppercase text-[#6E726A]">Sort</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer bg-transparent text-[#ece8df] outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} className="text-[#6E726A]" />
    </label>
  );
}

function OverviewStrip({ overview }) {
  const { counts, isLoading, hasData, error, retry } = overview;
  const loading = isLoading && !hasData;
  const tiles = [
    {
      href: "#graveyards",
      label: "Graveyards",
      value: counts.graveyards,
      hint: "collections you own",
    },
    {
      href: "#projects",
      label: "Projects",
      value: counts.projects,
      hint: "resting across your graves",
    },
    {
      href: "#prayers",
      label: "Pending prayers",
      value: counts.pendingPrayers,
      hint: "waiting for your answer",
      accent: counts.pendingPrayers > 0,
    },
    {
      href: "#flowered",
      label: "Flowered",
      value: counts.floweredProjects,
      hint: "projects you've visited",
    },
  ];

  return (
    <section aria-label="Dashboard overview" className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <a
            key={tile.href}
            href={tile.href}
            className={`group flex flex-col gap-1 rounded-2xl border p-4 transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 ${
              tile.accent
                ? "border-[#E9A55B]/40 bg-[#1A150D] hover:border-[#E9A55B]"
                : "border-[#232823] bg-[#0D0F0D] hover:border-[#B3E378]/60 hover:bg-[#10140f]"
            }`}
          >
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                tile.accent
                  ? "text-[#E9A55B]"
                  : "text-[#6E726A] group-hover:text-[#B3E378]"
              }`}
            >
              {tile.label}
            </span>
            <span
              className={`font-serif text-3xl ${
                tile.accent ? "text-[#E9A55B]" : "text-[#ece8df]"
              }`}
            >
              {loading ? "—" : tile.value}
            </span>
            <span className="text-xs text-[#A3A89F]">{tile.hint}</span>
          </a>
        ))}
      </div>
      {error && !hasData && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-xs text-[#e9a55b]"
        >
          <span>Overview could not be loaded.</span>
          <RetryButton onClick={retry} />
        </div>
      )}
    </section>
  );
}

function GraveyardSection({
  items,
  total,
  search,
  sort,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  changeSearch,
  changeSort,
  retry,
  loadMore,
}) {
  const searching = Boolean(search.trim());

  return (
    <section
      id="graveyards"
      className="flex scroll-mt-24 flex-col gap-6 border-b border-[#232823] pb-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#ece8df]">
            Your graveyards
            {total > 0 && (
              <span className="ml-2 font-mono text-base text-[#6E726A]">
                ({total})
              </span>
            )}
          </h2>
          <p className="mt-2 text-sm text-[#A3A89F]">
            Private and public collections you own.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button to="/create-graveyard" icon={<Plus size={14} />}>
            New graveyard
          </Button>
          <SortSelect
            value={sort}
            options={GRAVEYARD_SORT_OPTIONS}
            onChange={changeSort}
          />
        </div>
      </div>

      <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 transition-colors focus-within:border-[#B3E378]/60 focus-within:ring-2 focus-within:ring-[#B3E378]/20">
        <Search size={14} className="text-[#6E726A]" />
        <input
          type="search"
          aria-label="Search your graveyards"
          value={search}
          onChange={(event) => changeSearch(event.target.value)}
          placeholder="Search your graveyards"
          className="w-full bg-transparent text-sm text-[#ece8df] placeholder:text-[#6E726A] focus:outline-none"
        />
      </label>

      {isLoading ? (
        <p role="status" className="py-8 text-center text-sm text-[#6E726A]">
          Loading your graveyards...
        </p>
      ) : error && items.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 py-8 text-center"
        >
          <p className="text-sm text-[#e9a55b]">
            Your graveyards could not be loaded.
          </p>
          <RetryButton onClick={retry} />
        </div>
      ) : items.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((graveyard) => (
            <Link
              key={graveyard.id}
              to={`/graveyard/${graveyard.id}`}
              aria-label={`Open graveyard ${graveyard.title}`}
              className="group flex min-h-36 flex-col gap-3 rounded-lg border border-[#232823] bg-[#101310] p-4 transition-all hover:-translate-y-0.5 hover:border-[#B3E378]/60 hover:bg-[#12160f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-xl text-[#ece8df] transition-colors group-hover:text-[#B3E378]">
                  {graveyard.title}
                </h3>
                <span className="shrink-0 font-mono text-[9px] uppercase text-[#6E726A]">
                  {graveyard.is_public ? "Public" : "Private"}
                </span>
              </div>
              <p className="line-clamp-2 text-sm text-[#A3A89F]">
                {graveyard.description}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase text-[#6E726A]">
                  {graveyard.count} projects
                </p>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#6E726A] transition-colors group-hover:text-[#B3E378]">
                  Visit
                  <ChevronDown
                    size={12}
                    className="-rotate-90 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : searching ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="font-serif italic text-[#6E726A]">
            No graveyards match that search.
          </p>
          <RetryButton onClick={() => changeSearch("")} label="Clear search" />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#232823] py-10 text-center">
          <p className="font-serif italic text-[#6E726A]">
            You haven&apos;t dug any graveyards yet.
          </p>
          <Button to="/create-graveyard" icon={<Plus size={14} />}>
            Create your first graveyard
          </Button>
        </div>
      )}

      {hasMore && !isLoading && (
        <div className="flex justify-center">
          <LoadMoreButton loading={isLoadingMore} onClick={loadMore} />
        </div>
      )}
      {error && items.length > 0 && (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-center text-xs text-[#e9a55b]">
            Could not load more graveyards.
          </p>
          <RetryButton onClick={retry} />
        </div>
      )}
    </section>
  );
}

function ProjectSection({
  items,
  total,
  search,
  status,
  sort,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  changeSearch,
  changeStatus,
  changeSort,
  retry,
  loadMore,
}) {
  const filtered = Boolean(search.trim()) || status !== "all";

  return (
    <section id="projects" className="flex scroll-mt-24 flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#ece8df]">
            Your projects
            {total > 0 && (
              <span className="ml-2 font-mono text-base text-[#6E726A]">
                ({total})
              </span>
            )}
          </h2>
          <p className="mt-2 text-sm text-[#A3A89F]">
            Projects across your graveyards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            to="/bury-project"
            filled={false}
            icon={<Shovel size={14} />}
          >
            Bury a project
          </Button>
          <SortSelect
            value={sort}
            options={PROJECT_SORT_OPTIONS}
            onChange={changeSort}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 transition-colors focus-within:border-[#B3E378]/60 focus-within:ring-2 focus-within:ring-[#B3E378]/20">
          <Search size={14} className="text-[#6E726A]" />
          <input
            type="search"
            aria-label="Search your projects"
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
            placeholder="Search your projects"
            className="w-full bg-transparent text-sm text-[#ece8df] placeholder:text-[#6E726A] focus:outline-none"
          />
        </label>
        <div className="flex gap-2">
          {PROJECT_STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={status === option.value}
              onClick={() => changeStatus(option.value)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors hover:border-[#B3E378]/60 hover:text-[#ece8df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 ${
                status === option.value
                  ? "border-[#ece8df] bg-[#ece8df] text-[#0A0B0A] hover:border-[#ece8df] hover:text-[#0A0B0A]"
                  : "border-[#232823] text-[#A3A89F]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p role="status" className="py-8 text-center text-sm text-[#6E726A]">
          Loading your projects...
        </p>
      ) : error && items.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 py-8 text-center"
        >
          <p className="text-sm text-[#e9a55b]">
            Your projects could not be loaded.
          </p>
          <RetryButton onClick={retry} />
        </div>
      ) : items.length ? (
        <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((project) => {
            const tombstone = toTombstone(project);
            return (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                aria-label={`Open project ${project.name}`}
                className="group flex flex-col items-center gap-2 rounded-[160px_160px_16px_16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
              >
                <div className="transition-transform duration-300 group-hover:-translate-y-1.5">
                  <TombstoneComponent
                    project={tombstone.project}
                    metadata={tombstone.metadata}
                    className="transition-[filter,border-color] duration-300 group-hover:border-[#B3E378]/70 group-hover:drop-shadow-[0_0_24px_rgba(179,227,120,0.2)]"
                  />
                </div>
                <span className="max-w-80 truncate font-mono text-[10px] uppercase text-[#6E726A] transition-colors group-hover:text-[#B3E378]">
                  {project.graveyard?.title}
                </span>
              </Link>
            );
          })}
        </div>
      ) : filtered ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="font-serif italic text-[#6E726A]">
            No projects match those filters.
          </p>
          <RetryButton
            label="Clear filters"
            onClick={() => {
              changeSearch("");
              changeStatus("all");
            }}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#232823] py-10 text-center">
          <p className="font-serif italic text-[#6E726A]">
            You haven&apos;t buried any projects yet.
          </p>
          <Button to="/bury-project" icon={<Shovel size={14} />}>
            Bury your first project
          </Button>
        </div>
      )}

      {hasMore && !isLoading && (
        <div className="flex justify-center">
          <LoadMoreButton loading={isLoadingMore} onClick={loadMore} />
        </div>
      )}
      {error && items.length > 0 && (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-center text-xs text-[#e9a55b]">
            Could not load more projects.
          </p>
          <RetryButton onClick={retry} />
        </div>
      )}
    </section>
  );
}

function PrayersPanel({ overview }) {
  const {
    isLoading,
    hasData,
    error,
    retry,
    incomingPrayers,
    pendingPrayers,
    decidingId,
    decisionError,
    decidePrayer,
  } = overview;
  const loading = isLoading && !hasData;

  return (
    <section
      id="prayers"
      className="flex scroll-mt-24 flex-col gap-4 border-t border-[#232823] pt-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-3xl text-[#ece8df]">
            <Candle size={22} className="text-[#E9A55B]" />
            Incoming prayers
            {pendingPrayers.length > 0 && (
              <span className="rounded-full border border-[#E9A55B]/40 bg-[#E9A55B]/10 px-2 py-0.5 font-mono text-[11px] text-[#E9A55B]">
                {pendingPrayers.length} pending
              </span>
            )}
          </h2>
          <p className="mt-2 text-sm text-[#A3A89F]">
            Visitors asking to bring one of your projects back to life.
          </p>
        </div>
      </div>

      {decisionError && (
        <p role="alert" className="text-xs text-[#F0C8C3]">
          {decisionError}
        </p>
      )}

      {loading ? (
        <p role="status" className="py-6 text-center text-sm text-[#6E726A]">
          Loading prayers...
        </p>
      ) : error && !hasData ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 py-6 text-center"
        >
          <p className="text-sm text-[#e9a55b]">
            Your prayers could not be loaded.
          </p>
          <RetryButton onClick={retry} />
        </div>
      ) : incomingPrayers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#232823] py-8 text-center">
          <p className="font-serif italic text-[#6E726A]">
            No prayers yet. When someone asks to resurrect one of your projects,
            it will show up here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {incomingPrayers.map((prayer) => (
            <article
              key={prayer.id}
              className="flex flex-col rounded-xl border border-[#232823] bg-[#101310] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-[#ece8df]">
                    @{prayer.requester?.nickname || "unknown"}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#6E726A]">
                    {formatShortDate(prayer.created_at)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                    PRAYER_STATUS_STYLES[prayer.status] ||
                    PRAYER_STATUS_STYLES.pending
                  }`}
                >
                  {prayer.status}
                </span>
              </div>

              {prayer.project?.id && (
                <Link
                  to={`/projects/${prayer.project.id}`}
                  className="mt-2 inline-flex w-fit items-center gap-1.5 rounded text-xs text-[#B3E378] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
                >
                  <Ghost size={12} />
                  {prayer.project.name || "View project"}
                  <ChevronDown size={11} className="-rotate-90" />
                </Link>
              )}

              {prayer.message && (
                <p className="mt-2 text-xs leading-5 text-[#A3A89F]">
                  “{prayer.message}”
                </p>
              )}

              {prayer.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={decidingId === prayer.id}
                    onClick={() => decidePrayer(prayer.id, "accepted")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#B3E378]/30 bg-[#B3E378]/10 px-2.5 py-1.5 text-[11px] text-[#B3E378] transition-colors hover:bg-[#B3E378]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 disabled:cursor-default disabled:opacity-60"
                  >
                    <Check size={12} />
                    {decidingId === prayer.id ? "Saving..." : "Accept"}
                  </button>
                  <button
                    type="button"
                    disabled={decidingId === prayer.id}
                    onClick={() => decidePrayer(prayer.id, "rejected")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#3A2E2D] bg-[#191514] px-2.5 py-1.5 text-[11px] text-[#E8CFCB] transition-colors hover:border-[#B96B66]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 disabled:cursor-default disabled:opacity-60"
                  >
                    <X size={12} />
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function FloweredSection({ overview }) {
  const { isLoading, hasData, error, retry, floweredProjects } = overview;
  const loading = isLoading && !hasData;

  return (
    <section
      id="flowered"
      className="flex scroll-mt-24 flex-col gap-4 border-t border-[#232823] pt-12"
    >
      <div>
        <h2 className="flex items-center gap-2 font-serif text-3xl text-[#ece8df]">
          <Flower size={22} className="text-[#B3E378]" />
          Projects you&apos;ve flowered
        </h2>
        <p className="mt-2 text-sm text-[#A3A89F]">
          Graves you've visited across RePaused.
        </p>
      </div>

      {loading ? (
        <p role="status" className="py-6 text-center text-sm text-[#6E726A]">
          Loading projects...
        </p>
      ) : error && !hasData ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 py-6 text-center"
        >
          <p className="text-sm text-[#e9a55b]">
            Your flowered projects could not be loaded.
          </p>
          <RetryButton onClick={retry} />
        </div>
      ) : floweredProjects.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#232823] py-8 text-center">
          <p className="font-serif italic text-[#6E726A]">
            You haven&apos;t left flowers on any projects yet.
          </p>
          <Button to="/explore" filled={false}>
            Explore graveyards
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {floweredProjects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              aria-label={`Open project ${project.name}`}
              className="group flex flex-col gap-2 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-4 transition-all hover:-translate-y-0.5 hover:border-[#B3E378]/60 hover:bg-[#10140f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-xl text-[#ece8df] transition-colors group-hover:text-[#B3E378]">
                  {project.name}
                </h3>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#232823] px-2 py-0.5 font-mono text-[10px] text-[#A3A89F]">
                  <Flower size={11} className="text-[#B3E378]" />
                  {project.flower_count}
                </span>
              </div>
              {project.epitaph && (
                <p className="line-clamp-2 font-serif text-sm italic text-[#A3A89F]">
                  “{project.epitaph}”
                </p>
              )}
              <div className="mt-auto flex items-center justify-between gap-2 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6E726A]">
                <span className="inline-flex items-center gap-1.5">
                  {project.resurrection_enabled ? (
                    <>
                      <Sparkles size={11} className="text-[#B3E378]" />
                      Open to resurrection
                    </>
                  ) : (
                    "Not accepting prayers"
                  )}
                </span>
                <span className="inline-flex items-center gap-1 text-[#A3A89F] transition-colors group-hover:text-[#B3E378]">
                  Visit
                  <ChevronDown
                    size={12}
                    className="-rotate-90 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function SignedOutNotice() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
      <h1 className="font-serif text-4xl text-[#ece8df]">Your graveyard ledger</h1>
      <p className="text-sm text-[#A3A89F]">
        Sign in to browse and manage your graveyards and projects.
      </p>
      <Button to="/signin">Sign in</Button>
    </main>
  );
}

export default function DashboardView({
  isAuthenticated,
  graveyards,
  projects,
  overview,
}) {
  if (!isAuthenticated) {
    return <SignedOutNotice />;
  }

  return (
    <main className="mx-auto flex w-full max-w-350 flex-col gap-12 px-5 py-12 sm:px-10">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
          Keeper space
        </p>
        <h1 className="mt-2 font-serif text-4xl text-[#ece8df]">Dashboard</h1>
        <p className="mt-2 text-sm text-[#A3A89F]">
          Your graveyards, projects, prayers, and the graves you've visited.
        </p>
      </header>

      <OverviewStrip overview={overview} />
      <GraveyardSection {...graveyards} />
      <ProjectSection {...projects} />
      <PrayersPanel overview={overview} />
      <FloweredSection overview={overview} />
    </main>
  );
}
