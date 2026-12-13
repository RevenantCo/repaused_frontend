import Button from "../../../components/Button";
import LoadMoreButton from "../../../components/LoadMoreButton";
import { TombstoneComponent } from "../../../components/Tombstone";
import { ChevronDown, Plus, Search } from "../../../components/icons";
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

function SortSelect({ value, options, onChange }) {
  return (
    <label className="inline-flex items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F]">
      <span className="font-mono text-[10px] uppercase text-[#6E726A]">Sort</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-transparent text-[#ece8df] outline-none"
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

function GraveyardSection({
  items,
  search,
  sort,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  changeSearch,
  changeSort,
  loadMore,
}) {
  return (
    <section className="flex flex-col gap-6 border-b border-[#232823] pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#ece8df]">Your graveyards</h2>
          <p className="mt-2 text-sm text-[#A3A89F]">Private and public collections you own.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button to="/create-graveyard" icon={<Plus size={14} />}>
            New graveyard
          </Button>
          <SortSelect value={sort} options={GRAVEYARD_SORT_OPTIONS} onChange={changeSort} />
        </div>
      </div>

      <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2">
        <Search size={14} className="text-[#6E726A]" />
        <input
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
        <p role="alert" className="py-8 text-center text-sm text-[#e9a55b]">
          Your graveyards could not be loaded.
        </p>
      ) : items.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((graveyard) => (
            <article
              key={graveyard.id}
              className="flex min-h-36 flex-col gap-3 border border-[#232823] bg-[#101310] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-xl text-[#ece8df]">{graveyard.title}</h3>
                <span className="shrink-0 font-mono text-[9px] uppercase text-[#6E726A]">
                  {graveyard.is_public ? "Public" : "Private"}
                </span>
              </div>
              <p className="line-clamp-2 text-sm text-[#A3A89F]">{graveyard.description}</p>
              <p className="mt-auto font-mono text-[10px] uppercase text-[#6E726A]">
                {graveyard.count} projects
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center font-serif italic text-[#6E726A]">
          No graveyards match that search.
        </p>
      )}

      {hasMore && !isLoading && (
        <div className="flex justify-center">
          <LoadMoreButton loading={isLoadingMore} onClick={loadMore} />
        </div>
      )}
      {error && items.length > 0 && (
        <p role="alert" className="text-center text-xs text-[#e9a55b]">
          Could not load more graveyards.
        </p>
      )}
    </section>
  );
}

function ProjectSection({
  items,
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
  loadMore,
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[#ece8df]">Your projects</h2>
          <p className="mt-2 text-sm text-[#A3A89F]">Projects across your graveyards.</p>
        </div>
        <SortSelect value={sort} options={PROJECT_SORT_OPTIONS} onChange={changeSort} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2">
          <Search size={14} className="text-[#6E726A]" />
          <input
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
              onClick={() => changeStatus(option.value)}
              className={`rounded-full border px-3 py-1.5 font-mono text-[11px] ${
                status === option.value
                  ? "border-[#ece8df] bg-[#ece8df] text-[#0A0B0A]"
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
        <p role="alert" className="py-8 text-center text-sm text-[#e9a55b]">
          Your projects could not be loaded.
        </p>
      ) : items.length ? (
        <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((project) => {
            const tombstone = toTombstone(project);
            return (
              <div key={project.id} className="flex flex-col gap-2">
                <TombstoneComponent
                  project={tombstone.project}
                  metadata={tombstone.metadata}
                />
                <span className="max-w-80 truncate font-mono text-[10px] uppercase text-[#6E726A]">
                  {project.graveyard?.title}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="py-8 text-center font-serif italic text-[#6E726A]">
          No projects match those filters.
        </p>
      )}

      {hasMore && !isLoading && (
        <div className="flex justify-center">
          <LoadMoreButton loading={isLoadingMore} onClick={loadMore} />
        </div>
      )}
      {error && items.length > 0 && (
        <p role="alert" className="text-center text-xs text-[#e9a55b]">
          Could not load more projects.
        </p>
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

export default function DashboardView({ isAuthenticated, graveyards, projects }) {
  if (!isAuthenticated) {
    return <SignedOutNotice />;
  }

  return (
    <main className="mx-auto flex w-full max-w-350 flex-col gap-14 px-5 py-12 sm:px-10">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
          Keeper space
        </p>
        <h1 className="mt-2 font-serif text-4xl text-[#ece8df]">Dashboard</h1>
        <p className="mt-2 text-sm text-[#A3A89F]">Your graveyards and projects.</p>
      </header>

      <GraveyardSection {...graveyards} />
      <ProjectSection {...projects} />
    </main>
  );
}
