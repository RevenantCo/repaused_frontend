import { useEffect, useState } from "react";
import { getGraveyards } from "../../../services/graveyard";
import { getProjects } from "../../../services/project";
import { getHome } from "../../../services/home";
import { getStats } from "../../../services/stats";

export function useHomeData() {
  const [graveyards, setGraveyards] = useState([]);
  const [graveyardsLoading, setGraveyardsLoading] = useState(true);
  const [graveyardsError, setGraveyardsError] = useState(false);
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState(false);
  const [resurrectedProjects, setResurrectedProjects] = useState([]);
  const [resurrectedLoading, setResurrectedLoading] = useState(true);
  const [resurrectedError, setResurrectedError] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getHome()
      .then((body) => {
        if (!cancelled) {
          setFeaturedProjects(
            Array.isArray(body?.data?.featuredProjects)
              ? body.data.featuredProjects
              : [],
          );
        }
      })
      .catch(() => {
        if (!cancelled) setFeaturedError(true);
      })
      .finally(() => {
        if (!cancelled) setFeaturedLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    getStats()
      .then((body) => {
        if (!cancelled) setStats(body?.data ?? null);
      })
      .catch(() => {
        if (!cancelled) setStatsError(true);
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    getGraveyards({ page: 1, limit: 6 })
      .then((body) => {
        if (!cancelled) setGraveyards(Array.isArray(body?.data) ? body.data : []);
      })
      .catch(() => {
        if (!cancelled) setGraveyardsError(true);
      })
      .finally(() => {
        if (!cancelled) setGraveyardsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    getProjects("", 1, 3, { resurrected: true })
      .then((body) => {
        if (!cancelled) {
          setResurrectedProjects(Array.isArray(body?.data) ? body.data : []);
        }
      })
      .catch(() => {
        if (!cancelled) setResurrectedError(true);
      })
      .finally(() => {
        if (!cancelled) setResurrectedLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    graveyards,
    graveyardsLoading,
    graveyardsError,
    featuredProjects,
    featuredLoading,
    featuredError,
    resurrectedProjects,
    resurrectedLoading,
    resurrectedError,
    stats,
    statsLoading,
    statsError,
  };
}