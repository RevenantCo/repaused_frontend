import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "../../../components/icons";
import GraveyardComponent from "../../../components/Graveyard";
import LoadMoreButton from "../../../components/LoadMoreButton";
import { getGraveyards } from "../../../services/graveyard";

const PAGE_SIZE = 12;

export default function Explore() {
  const [graveyards, setGraveyards] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("created_at");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const loadMoreController = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      getGraveyards({
        filter: search.trim(),
        page: 1,
        limit: PAGE_SIZE,
        sort,
        order,
        signal: controller.signal,
      })
        .then((body) => {
          setGraveyards(Array.isArray(body?.data) ? body.data : []);
          setHasMore(Boolean(body?.pagination?.hasMore));
          setPage(1);
        })
        .catch((requestError) => {
          if (requestError?.name !== "AbortError") setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search.trim() ? 250 : 0);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, sort, order]);

  function updateQuery(update) {
    loadMoreController.current?.abort();
    setLoadingMore(false);
    setLoading(true);
    setError(false);
    setHasMore(false);
    setGraveyards([]);
    setPage(1);
    update();
  }

  async function loadMore() {
    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setLoadingMore(true);
    setError(false);
    try {
      const body = await getGraveyards({
        filter: search.trim(),
        page: nextPage,
        limit: PAGE_SIZE,
        sort,
        order,
        signal: controller.signal,
      });
      setGraveyards((current) => [...current, ...(body?.data ?? [])]);
      setPage(nextPage);
      setHasMore(Boolean(body?.pagination?.hasMore));
    } catch (requestError) {
      if (requestError?.name !== "AbortError") setError(true);
    } finally {
      if (!controller.signal.aborted) setLoadingMore(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-5 py-12 sm:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">Public collections</p>
          <h1 className="mt-2 font-serif text-4xl text-[#ece8df]">Explore graveyards</h1>
        </div>
        <label className="inline-flex items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F]">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">Sort</span>
          <select
            value={`${sort}:${order}`}
            onChange={(event) => {
              const [nextSort, nextOrder] = event.target.value.split(":");
              updateQuery(() => {
                setSort(nextSort);
                setOrder(nextOrder);
              });
            }}
            className="bg-transparent text-[#ece8df] outline-none"
          >
            <option value="created_at:desc">Newest</option>
            <option value="created_at:asc">Oldest</option>
            <option value="title:asc">Title A–Z</option>
            <option value="count:desc">Most projects</option>
          </select>
          <ChevronDown size={12} className="text-[#6E726A]" />
        </label>
      </header>

      <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 focus-within:border-[#363c36]">
        <Search size={14} className="text-[#6E726A]" />
        <input
          value={search}
          onChange={(event) => updateQuery(() => setSearch(event.target.value))}
          placeholder="Search graveyard titles"
          className="w-full bg-transparent text-sm text-[#ece8df] placeholder:text-[#6E726A] focus:outline-none"
        />
      </label>

      {loading ? (
        <p className="py-16 text-center font-serif italic text-[#6E726A]">Loading public graveyards...</p>
      ) : error && graveyards.length === 0 ? (
        <p role="alert" className="py-16 text-center text-sm text-[#e9a55b]">Graveyards could not be loaded.</p>
      ) : graveyards.length ? (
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
      ) : (
        <p className="py-16 text-center font-serif italic text-[#6E726A]">No public graveyards match that search.</p>
      )}

      {hasMore && !loading && (
        <div className="flex justify-center">
          <LoadMoreButton loading={loadingMore} onClick={loadMore} />
        </div>
      )}
      {loadingMore && <p className="text-center text-xs text-[#6E726A]">Loading more graveyards...</p>}
      {error && graveyards.length > 0 && <p role="alert" className="text-center text-xs text-[#e9a55b]">Could not load more graveyards.</p>}
    </main>
  );
}
