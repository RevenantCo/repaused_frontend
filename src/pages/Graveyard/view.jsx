import { Link } from "react-router-dom";
import { GraveyardVisualization } from "../../../components/Graveyard";
import {
  ArrowLeft,
  Candle,
  Calendar,
  ChevronDown,
  Flower,
  Ghost,
  Refresh,
  Sparkles,
} from "../../../components/icons";
import { SkeletonBlock } from "../../../components/Skeleton";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60";

const SORT_OPTIONS = [
  { value: "default", label: "As buried" },
  { value: "name", label: "Name A–Z" },
  { value: "flowers", label: "Most flowers" },
  { value: "resurrected", label: "Resurrected first" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function LoadingSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading graveyard"
      className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-8 sm:px-8 sm:py-12"
    >
      <SkeletonBlock className="h-4 w-40" />
      <SkeletonBlock className="h-60 rounded-3xl" />
      <SkeletonBlock className="h-[34rem] rounded-3xl bg-linear-to-b from-[#0f1411] to-[#0a0d0a]" />
    </main>
  );
}

function LoadErrorView({ loadError, onRetry }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full border border-[#3A2E2D] bg-[#191514] text-[#F0C8C3]">
        <Ghost size={26} />
      </span>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
        Graveyard not found
      </p>
      <h1 className="font-serif text-4xl text-[#ece8df]">
        This graveyard has vanished
      </h1>
      <p className="max-w-md text-sm leading-6 text-[#A3A89F]">
        {loadError || "This graveyard is private, hidden, or no longer exists."}
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#B3E378] px-4 py-3 text-sm text-[#0A0B0A] transition-opacity hover:opacity-80 ${FOCUS_RING}`}
        >
          <Refresh size={15} />
          Try again
        </button>
        <Link
          to="/explore"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#363c36] px-4 py-3 text-sm text-[#ece8df] transition-colors hover:border-[#B3E378] hover:text-[#B3E378] ${FOCUS_RING}`}
        >
          <ArrowLeft size={15} />
          Back to explore
        </Link>
      </div>
    </main>
  );
}

function OwnerBlock({ owner, createdAt }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {owner && owner.handle && (
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#B3E378]/25 bg-[#151a13] font-mono text-[11px] text-[#B3E378]"
          >
            {owner.initials || (owner.handle || "··").slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#ece8df]">
              {owner.name || `@${owner.handle}`}
            </p>
            <p className="truncate font-mono text-[10px] text-[#8E938A]">
              @{owner.handle} · Keeper
            </p>
          </div>
        </div>
      )}

      {createdAt && (
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E726A]">
          <Calendar size={11} />
          Established {formatDate(createdAt)}
        </span>
      )}
    </div>
  );
}

function StatTile({ label, value, icon, tone = "green" }) {
  const toneStyles = {
    green: "border-[#B3E378]/20 bg-[#B3E378]/[0.06] text-[#B3E378]",
    amber: "border-[#E9A55B]/20 bg-[#E9A55B]/[0.06] text-[#E9A55B]",
    purple: "border-[#8B5CF6]/25 bg-[#8B5CF6]/[0.08] text-[#C4B5FD]",
    muted: "border-[#2a2e28] bg-[#12140f] text-[#A3A89F]",
  };

  return (
    <div className="rounded-2xl border border-[#232823] bg-[#0D0F0D]/80 p-4">
      <span
        className={`inline-flex size-7 items-center justify-center rounded-lg border ${toneStyles[tone]}`}
      >
        {icon}
      </span>
      <p className="mt-2.5 font-serif text-3xl leading-none text-[#ece8df]">
        {value}
      </p>
      <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#6E726A]">
        {label}
      </p>
    </div>
  );
}

function FilterChip({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors ${FOCUS_RING} ${
        active
          ? "border-[#B3E378]/50 bg-[#B3E378]/10 text-[#B3E378]"
          : "border-[#232823] bg-[#0D0F0D] text-[#A3A89F] hover:border-[#B3E378]/40 hover:text-[#ece8df]"
      }`}
    >
      {label}
      <span className="font-mono text-[10px] text-[#6E726A]">{count}</span>
    </button>
  );
}

export default function GraveyardView({
  graveyard,
  loading,
  loadError,
  counts,
  projects,
  visibleProjects,
  filter,
  setFilter,
  sort,
  setSort,
  retry,
}) {
  if (loading) return <LoadingSkeleton />;
  if (loadError || !graveyard) {
    return <LoadErrorView loadError={loadError} onRetry={retry} />;
  }

  const filtered = filter !== "all";
  const emptyMessage = filtered
    ? "No graves in this graveyard match that filter."
    : "No graves have been dug here yet.";

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-8 sm:px-8 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]"
      >
        <Link
          to="/explore"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded transition-colors hover:text-[#B3E378] ${FOCUS_RING}`}
        >
          <ArrowLeft size={12} />
          Explore
        </Link>
        <span aria-hidden="true">/</span>
        <span className="max-w-[18rem] truncate text-[#A3A89F]">
          {graveyard.title}
        </span>
      </nav>

      {/* Graveyard header */}
      <header className="relative overflow-hidden rounded-3xl border border-[#232823] bg-linear-to-br from-[#10140f] via-[#0d0f0d] to-[#0a0c0a] p-6 sm:p-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 select-none font-serif text-[16rem] leading-none text-[#B3E378]/[0.035]"
        >
          RIP
        </span>
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#B3E378]">
              <Sparkles size={12} />
              Graveyard
            </p>
            <h1 className="mt-3 break-words font-serif text-4xl leading-[1.05] tracking-[-0.02em] text-[#f0ece2] sm:text-5xl">
              {graveyard.title}
            </h1>
            {graveyard.description && (
              <p className="mt-3 text-sm leading-6 text-[#A3A89F] sm:text-[15px]">
                {graveyard.description}
              </p>
            )}
            <div className="mt-5">
              <OwnerBlock
                owner={graveyard.owner}
                createdAt={graveyard.created_at}
              />
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[28rem] lg:grid-cols-2">
            <StatTile
              label="Graves"
              value={counts.total}
              icon={<Ghost size={13} />}
              tone="muted"
            />
            <StatTile
              label="Resurrected"
              value={counts.resurrected}
              icon={<Sparkles size={13} />}
              tone="green"
            />
            <StatTile
              label="Open to prayers"
              value={counts.open}
              icon={<Candle size={13} />}
              tone="purple"
            />
            <StatTile
              label="Flowers laid"
              value={counts.flowers}
              icon={<Flower size={13} />}
              tone="amber"
            />
          </div>
        </div>
      </header>

      {/* Controls */}
      {projects.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter graves"
            className="flex flex-wrap gap-2"
          >
            <FilterChip
              label="All"
              count={counts.total}
              active={filter === "all"}
              onClick={() => setFilter("all")}
            />
            <FilterChip
              label="Resurrected"
              count={counts.resurrected}
              active={filter === "resurrected"}
              onClick={() => setFilter("resurrected")}
            />
            <FilterChip
              label="Open to prayers"
              count={counts.open}
              active={filter === "open"}
              onClick={() => setFilter("open")}
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F] transition-colors focus-within:border-[#B3E378]/60 focus-within:ring-2 focus-within:ring-[#B3E378]/20">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E726A]">
              Sort
            </span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="cursor-pointer bg-transparent text-[#ece8df] outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={12} className="text-[#6E726A]" />
          </label>
        </div>
      )}

      {/* Scene */}
      <GraveyardVisualization
        projects={visibleProjects}
        emptyMessage={emptyMessage}
      />

      {filtered && visibleProjects.length === 0 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#363c36] px-4 py-2.5 text-xs text-[#ece8df] transition-colors hover:border-[#B3E378] hover:text-[#B3E378] ${FOCUS_RING}`}
          >
            Show all graves
          </button>
        </div>
      )}

      {visibleProjects.length > 0 && (
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
          Showing {visibleProjects.length} of {counts.total} grave
          {counts.total === 1 ? "" : "s"} · Click a tombstone to visit the
          project
        </p>
      )}
    </main>
  );
}
