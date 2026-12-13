import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../../../components/Button";
import { TombstoneComponent } from "../../../../components/Tombstone";
import { ChevronDown, Ghost, Search } from "../../../../components/icons";
import { getProjects } from "../../../../services/project";
import { toTombstone } from "../utils/projectPresentation";

const PROJECTS_PAGE = 1;
const PROJECTS_PAGE_SIZE = 6;

const PROJECT_FILTERS = [
  { key: "all", label: "All" },
  { key: "buried", label: "Resting" },
  { key: "resurrected", label: "Resurrected" },
];

function FilterPill({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
        active
          ? "border-[#ece8df] bg-[#ece8df] text-[#0A0B0A]"
          : "border-[#232823] bg-transparent text-[#A3A89F] hover:border-[#363c36] hover:text-[#ece8df]"
      }`}
    >
      {label}
    </button>
  );
}

export default function FreshGravesSection() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("created_at");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const resurrected = activeFilter === "all"
      ? undefined
      : activeFilter === "resurrected";

    const timeoutId = setTimeout(() => {
      getProjects(search.trim(), PROJECTS_PAGE, PROJECTS_PAGE_SIZE, {
        resurrected,
        sort,
        order: sort === "name" ? "asc" : "desc",
      })
        .then((body) => {
          if (!cancelled) {
            setProjects(Array.isArray(body?.data) ? body.data : []);
          }
        })
        .catch(() => {
          if (!cancelled) setError(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, search.trim() ? 300 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [search, activeFilter, sort]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setLoading(true);
    setError(false);
  }

  function handleFilterChange(filter) {
    setActiveFilter(filter);
    setLoading(true);
    setError(false);
  }

  function handleSortChange(event) {
    setSort(event.target.value);
    setLoading(true);
    setError(false);
  }

  const graves = projects.map(toTombstone);

  return (
    <section className="w-full border-b border-[#232823]">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-5 py-16 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
              The graveyard
            </p>
            <h2 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df]">
              Fresh graves
            </h2>
            <p className="mt-2 text-sm text-[#A3A89F]">
              Filter by status. Search project names through the API.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F]">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
              Sort
            </span>
            <select
              value={sort}
              onChange={handleSortChange}
              className="bg-transparent text-[#ece8df] outline-none"
            >
              <option value="created_at">Newest</option>
              <option value="flowers">Most flowered</option>
              <option value="name">A – Z</option>
            </select>
            <ChevronDown size={12} className="text-[#6E726A]" />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex w-full max-w-[420px] items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 focus-within:border-[#363c36]">
            <Search size={14} className="text-[#6E726A]" />
            <input
              value={search}
              onChange={handleSearchChange}
              placeholder="Search project names"
              className="w-full bg-transparent text-sm text-[#ece8df] placeholder:text-[#6E726A] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {PROJECT_FILTERS.map((filter) => (
              <FilterPill
                key={filter.key}
                label={filter.label}
                active={activeFilter === filter.key}
                onClick={() => handleFilterChange(filter.key)}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 justify-items-center gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            <p className="col-span-full py-16 text-center font-serif text-lg italic text-[#6E726A]">
              Bringing the project records to the surface...
            </p>
          ) : error ? (
            <p role="alert" className="col-span-full py-16 text-center text-sm text-[#e9a55b]">
              Projects could not be loaded. Please try again later.
            </p>
          ) : graves.length > 0 ? (
            graves.map(({ id, project, metadata }) => (
              <Link
                key={id}
                to={`/projects/${id}`}
                className="group block rounded-[160px_160px_16px_16px] transition-transform duration-300 hover:-translate-y-1.5"
              >
                <TombstoneComponent
                  project={project}
                  metadata={metadata}
                  className="transition-[filter,border-color] duration-300 group-hover:border-[#B3E378]/70 group-hover:drop-shadow-[0_0_24px_rgba(179,227,120,0.2)]"
                />
              </Link>
            ))
          ) : (
            <p className="col-span-full py-16 text-center font-serif text-lg italic text-[#6E726A]">
              No graves match that filter yet.
            </p>
          )}
        </div>

        <div className="flex justify-center">
          <Button
            to="/explore"
            filled={false}
            icon={<Ghost size={16} />}
            className="border-[#232823] text-[#A3A89F] hover:border-[#B3E378] hover:text-[#B3E378]"
          >
            Dig up more graves
          </Button>
        </div>
      </div>
    </section>
  );
}