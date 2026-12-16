import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { getGraveyardById } from "../../../services/graveyard";
import GraveyardView from "./view";

const SORTERS = {
  default: () => 0,
  name: (a, b) =>
    (a.name ?? "").localeCompare(b.name ?? "", undefined, {
      sensitivity: "base",
    }),
  flowers: (a, b) => (b.flowers ?? 0) - (a.flowers ?? 0),
  resurrected: (a, b) => Number(Boolean(b.resurrected)) - Number(Boolean(a.resurrected)),
};

export default function Graveyard() {
  const { id } = useParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("default");

  const loadKey = `${id}:${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getGraveyardById(id)
      .then((body) => {
        if (!cancelled) {
          setResult({
            key: `${id}:${reloadKey}`,
            data: body?.data ?? null,
            error: body?.data
              ? ""
              : "This graveyard could not be found.",
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            key: `${id}:${reloadKey}`,
            data: null,
            error: err?.message || "Could not load this graveyard.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const loading = result.key !== loadKey;
  const graveyard = loading ? null : result.data;
  const loadError = loading ? "" : result.error;

  const projects = useMemo(
    () => (Array.isArray(graveyard?.projects) ? graveyard.projects : []),
    [graveyard],
  );

  const counts = useMemo(
    () => ({
      total: projects.length,
      resurrected: projects.filter((project) => project.resurrected).length,
      open: projects.filter((project) => project.resurrection_enabled).length,
      flowers: projects.reduce(
        (sum, project) => sum + (Number(project.flowers) || 0),
        0,
      ),
    }),
    [projects],
  );

  const visibleProjects = useMemo(() => {
    const filtered = projects.filter((project) => {
      if (filter === "resurrected") return Boolean(project.resurrected);
      if (filter === "open") return Boolean(project.resurrection_enabled);
      return true;
    });

    const sorter = SORTERS[sort] || SORTERS.default;
    return [...filtered].sort(sorter);
  }, [projects, filter, sort]);

  return (
    <GraveyardView
      graveyard={graveyard}
      loading={loading}
      loadError={loadError}
      counts={counts}
      projects={projects}
      visibleProjects={visibleProjects}
      filter={filter}
      setFilter={setFilter}
      sort={sort}
      setSort={setSort}
      retry={() => setReloadKey((key) => key + 1)}
    />
  );
}
