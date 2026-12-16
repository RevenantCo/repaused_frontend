import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/authContext";
import {
  getDashboard,
  getDashboardGraveyards,
  getDashboardProjects,
} from "../../../services/dashboard";
import { decidePrayer } from "../../../services/prayer";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 500;
const DEFAULT_GRAVEYARD_SORT = "created_at:desc";
const DEFAULT_PROJECT_SORT = "created_at:desc";

// Maps the UI status pills to the API's `resurrected` filter.
function resurrectedFilter(status) {
  if (status === "buried") return false;
  if (status === "resurrected") return true;
  return undefined;
}

// One section = a debounced, searchable, sortable, paginated list.
function useDashboardGraveyards(token) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(DEFAULT_GRAVEYARD_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const loadMoreController = useRef(null);

  const [sortField, sortOrder] = sort.split(":");

  useEffect(() => {
    if (!token) return undefined;

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      getDashboardGraveyards(token, {
        filter: search.trim(),
        page: 1,
        limit: PAGE_SIZE,
        sort: sortField,
        order: sortOrder,
        signal: controller.signal,
      })
        .then((body) => {
          const nextItems = Array.isArray(body?.data) ? body.data : [];
          setItems(nextItems);
          setTotal(Number(body?.pagination?.total ?? nextItems.length));
          setHasMore(Boolean(body?.pagination?.hasMore));
          setPage(1);
          setError(false);
        })
        .catch((requestError) => {
          if (requestError?.name !== "AbortError") setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, search.trim() ? SEARCH_DEBOUNCE_MS : 0);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [token, search, sortField, sortOrder, reloadKey]);

  function reset(apply) {
    loadMoreController.current?.abort();
    setIsLoadingMore(false);
    setIsLoading(true);
    setError(false);
    setHasMore(false);
    setItems([]);
    setPage(1);
    apply();
  }

  async function loadMore() {
    if (!token) return;

    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setIsLoadingMore(true);
    setError(false);
    try {
      const body = await getDashboardGraveyards(token, {
        filter: search.trim(),
        page: nextPage,
        limit: PAGE_SIZE,
        sort: sortField,
        order: sortOrder,
        signal: controller.signal,
      });
      setItems((current) => [...current, ...(body?.data ?? [])]);
      setPage(nextPage);
      setHasMore(Boolean(body?.pagination?.hasMore));
    } catch (requestError) {
      if (requestError?.name !== "AbortError") setError(true);
    } finally {
      if (!controller.signal.aborted) setIsLoadingMore(false);
    }
  }

  return {
    items,
    total,
    search,
    sort,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch: (value) => reset(() => setSearch(value)),
    changeSort: (value) => reset(() => setSort(value)),
    retry: () => reset(() => setReloadKey((key) => key + 1)),
    loadMore,
  };
}

function useDashboardProjects(token) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState(DEFAULT_PROJECT_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const loadMoreController = useRef(null);

  const [sortField, sortOrder] = sort.split(":");

  useEffect(() => {
    if (!token) return undefined;

    const controller = new AbortController();
    const resurrected = resurrectedFilter(status);
    const timeout = setTimeout(() => {
      getDashboardProjects(token, {
        filter: search.trim(),
        page: 1,
        limit: PAGE_SIZE,
        resurrected,
        sort: sortField,
        order: sortOrder,
        signal: controller.signal,
      })
        .then((body) => {
          const nextItems = Array.isArray(body?.data) ? body.data : [];
          setItems(nextItems);
          setTotal(Number(body?.pagination?.total ?? nextItems.length));
          setHasMore(Boolean(body?.pagination?.hasMore));
          setPage(1);
          setError(false);
        })
        .catch((requestError) => {
          if (requestError?.name !== "AbortError") setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, search.trim() ? SEARCH_DEBOUNCE_MS : 0);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [token, search, status, sortField, sortOrder, reloadKey]);

  function reset(apply) {
    loadMoreController.current?.abort();
    setIsLoadingMore(false);
    setIsLoading(true);
    setError(false);
    setHasMore(false);
    setItems([]);
    setPage(1);
    apply();
  }

  async function loadMore() {
    if (!token) return;

    const nextPage = page + 1;
    const resurrected = resurrectedFilter(status);
    const controller = new AbortController();
    loadMoreController.current = controller;
    setIsLoadingMore(true);
    setError(false);
    try {
      const body = await getDashboardProjects(token, {
        filter: search.trim(),
        page: nextPage,
        limit: PAGE_SIZE,
        resurrected,
        sort: sortField,
        order: sortOrder,
        signal: controller.signal,
      });
      setItems((current) => [...current, ...(body?.data ?? [])]);
      setPage(nextPage);
      setHasMore(Boolean(body?.pagination?.hasMore));
    } catch (requestError) {
      if (requestError?.name !== "AbortError") setError(true);
    } finally {
      if (!controller.signal.aborted) setIsLoadingMore(false);
    }
  }

  return {
    items,
    total,
    search,
    status,
    sort,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch: (value) => reset(() => setSearch(value)),
    changeStatus: (value) => reset(() => setStatus(value)),
    changeSort: (value) => reset(() => setSort(value)),
    retry: () => reset(() => setReloadKey((key) => key + 1)),
    loadMore,
  };
}

// Summary used by the overview strip, keeper inbox, and flowered projects.
function useDashboardOverview(token) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [decidingId, setDecidingId] = useState(null);
  const [decisionError, setDecisionError] = useState("");

  useEffect(() => {
    if (!token) return undefined;

    const controller = new AbortController();
    getDashboard(token, { signal: controller.signal })
      .then((body) => {
        setData(body?.data ?? null);
        setError(false);
      })
      .catch((requestError) => {
        if (requestError?.name !== "AbortError") setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [token, reloadKey]);

  function retry() {
    setIsLoading(true);
    setError(false);
    setReloadKey((key) => key + 1);
  }

  async function handlePrayerDecision(prayerId, action) {
    if (!token || !prayerId) return;
    setDecidingId(prayerId);
    setDecisionError("");
    try {
      const res = await decidePrayer(token, prayerId, action);
      const updated = res?.data;
      setData((previous) => {
        if (!previous) return previous;
        const items = previous.incoming_prayers?.items ?? [];
        return {
          ...previous,
          incoming_prayers: {
            ...previous.incoming_prayers,
            items: items.map((prayer) =>
              String(prayer.id) === String(prayerId)
                ? {
                    ...prayer,
                    status: updated?.status ?? action,
                    decided_at: updated?.decided_at ?? prayer.decided_at ?? null,
                  }
                : prayer,
            ),
          },
        };
      });
    } catch (err) {
      setDecisionError(err?.message || "Could not update prayer.");
    } finally {
      setDecidingId(null);
    }
  }

  const incomingPrayers = data?.incoming_prayers?.items ?? [];
  const floweredProjects = data?.flowered_projects?.items ?? [];
  const pendingPrayers = incomingPrayers.filter(
    (prayer) => prayer.status === "pending",
  );
  const graveyardItems = data?.graveyards?.items ?? [];

  return {
    hasData: Boolean(data),
    isLoading,
    error,
    retry,
    incomingPrayers,
    pendingPrayers,
    floweredProjects,
    counts: {
      graveyards: data?.graveyards?.count ?? 0,
      projects: graveyardItems.reduce(
        (sum, graveyard) => sum + (graveyard.projects?.length ?? 0),
        0,
      ),
      pendingPrayers: pendingPrayers.length,
      floweredProjects:
        data?.flowered_projects?.count ?? floweredProjects.length,
    },
    decidingId,
    decisionError,
    decidePrayer: handlePrayerDecision,
  };
}

export default function useDashboardController() {
  const { token, isAuthenticated } = useAuth();
  const graveyards = useDashboardGraveyards(token);
  const projects = useDashboardProjects(token);
  const overview = useDashboardOverview(token);

  return { isAuthenticated, graveyards, projects, overview };
}
