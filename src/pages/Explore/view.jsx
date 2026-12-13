import Button from "../../../components/Button";
import GraveyardComponent from "../../../components/Graveyard";
import LoadMoreButton from "../../../components/LoadMoreButton";
import { ChevronDown, Search } from "../../../components/icons";

const SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest" },
  { value: "created_at:asc", label: "Oldest" },
  { value: "title:asc", label: "Title A–Z" },
  { value: "count:desc", label: "Most projects" },
];

export default function ExploreView({
  graveyards,
  search,
  sort,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  changeSearch,
  changeSort,
  loadMore,
  retry,
}) {
  let content;

  if (isLoading) {
    content = (
      <p role="status" className="py-16 text-center font-serif italic text-[#6E726A]">
        Loading public graveyards...
      </p>
    );
  } else if (error && graveyards.length === 0) {
    content = (
      <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-sm text-[#e9a55b]">{error}</p>
        <Button filled={false} onClick={retry}>
          Try again
        </Button>
      </div>
    );
  } else if (graveyards.length === 0) {
    content = (
      <p className="py-16 text-center font-serif italic text-[#6E726A]">
        No public graveyards match that search.
      </p>
    );
  } else {
    content = (
      <div className="flex flex-wrap items-stretch justify-center gap-5">
        {graveyards.map((graveyard) => (
          <GraveyardComponent
            key={graveyard._id}
            id={graveyard._id}
            title={graveyard.title}
            description={graveyard.description}
            owner={graveyard.owner}
            count={graveyard.count ?? 0}
          />
        ))}
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-5 py-12 sm:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
            Public collections
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#ece8df]">Explore graveyards</h1>
        </div>
        <label className="inline-flex items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F]">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
            Sort
          </span>
          <select
            value={sort}
            onChange={(event) => changeSort(event.target.value)}
            className="bg-transparent text-[#ece8df] outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={12} className="text-[#6E726A]" />
        </label>
      </header>

      <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 focus-within:border-[#363c36]">
        <Search size={14} className="text-[#6E726A]" />
        <input
          value={search}
          onChange={(event) => changeSearch(event.target.value)}
          placeholder="Search graveyard titles"
          className="w-full bg-transparent text-sm text-[#ece8df] placeholder:text-[#6E726A] focus:outline-none"
        />
      </label>

      {content}

      {hasMore && !isLoading && (
        <div className="flex justify-center">
          <LoadMoreButton loading={isLoadingMore} onClick={loadMore} />
        </div>
      )}
      {isLoadingMore && <p className="text-center text-xs text-[#6E726A]">Loading more graveyards...</p>}
      {error && graveyards.length > 0 && (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-center text-xs text-[#e9a55b]">
            {error}
          </p>
          <Button filled={false} onClick={retry}>
            Try again
          </Button>
        </div>
      )}
    </main>
  );
}
