import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Search } from "../../../components/icons";
import LoadMoreButton from "../../../components/LoadMoreButton";
import { TombstoneComponent } from "../../../components/Tombstone";
import { getProjects } from "../../../services/project";
import { toTombstone } from "../Home/utils/projectPresentation";

const PAGE_SIZE = 12;

export default function Resurrected() {
  const [projects, setProjects] = useState([]);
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
      getProjects(search.trim(), 1, PAGE_SIZE, {
        resurrected: true,
        sort,
        order,
        signal: controller.signal,
      })
        .then((body) => {
          setProjects(Array.isArray(body?.data) ? body.data : []);
          setHasMore(Boolean(body?.pagination?.hasMore));
          setPage(1);
        })
        .catch((requestError) => {
          if (requestError?.name !== "AbortError") setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, search.trim() ? 500 : 0);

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
    setProjects([]);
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
      const body = await getProjects(search.trim(), nextPage, PAGE_SIZE, {
        resurrected: true,
        sort,
        order,
        signal: controller.signal,
      });
      setProjects((current) => [...current, ...(body?.data ?? [])]);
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
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">Recovered work</p>
          <h1 className="mt-2 font-serif text-4xl text-[#ece8df]">Resurrected projects</h1>
          <p className="mt-2 text-sm text-[#A3A89F]">Projects that clawed their way back out of the graveyard.</p>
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
            <option value="flowers:desc">Most flowered</option>
            <option value="name:asc">A – Z</option>
          </select>
          <ChevronDown size={12} className="text-[#6E726A]" />
        </label>
      </header>

      <label className="relative flex w-full max-w-md items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 focus-within:border-[#363c36]">
        <Search size={14} className="text-[#6E726A]" />
        <input
          value={search}
          onChange={(event) => updateQuery(() => setSearch(event.target.value))}
          placeholder="Search project names"
          className="w-full bg-transparent text-sm text-[#ece8df] placeholder:text-[#6E726A] focus:outline-none"
        />
      </label>

      {loading ? (
        <p className="py-16 text-center font-serif italic text-[#6E726A]">Loading resurrected projects...</p>
      ) : error && projects.length === 0 ? (
        <p role="alert" className="py-16 text-center text-sm text-[#e9a55b]">Resurrected projects could not be loaded.</p>
      ) : projects.length ? (
        <div className="grid grid-cols-1 justify-items-center gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((project) => {
            const tombstone = toTombstone(project);
            return (
              <Link key={project.id} to={`/projects/${project.id}`} className="group block transition-transform hover:-translate-y-1.5">
                <TombstoneComponent
                  project={tombstone.project}
                  metadata={tombstone.metadata}
                  className="transition-[filter,border-color] group-hover:border-[#B3E378]/70 group-hover:drop-shadow-[0_0_24px_rgba(179,227,120,0.2)]"
                />
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="py-16 text-center font-serif italic text-[#6E726A]">No resurrected projects match that search.</p>
      )}

      {hasMore && !loading && <div className="flex justify-center"><LoadMoreButton loading={loadingMore} onClick={loadMore} /></div>}
      {loadingMore && <p className="text-center text-xs text-[#6E726A]">Loading more projects...</p>}
      {error && projects.length > 0 && <p role="alert" className="text-center text-xs text-[#e9a55b]">Could not load more projects.</p>}
    </main>
  );
}
