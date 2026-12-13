import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/authContext";
import {
  getDashboardGraveyards,
  getDashboardProjects,
} from "../../../services/dashboard";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 250;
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
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(DEFAULT_GRAVEYARD_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(token));
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);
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
          setItems(Array.isArray(body?.data) ? body.data : []);
          setHasMore(Boolean(body?.pagination?.hasMore));
          setPage(1);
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
  }, [token, search, sortField, sortOrder]);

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
    search,
    sort,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch: (value) => reset(() => setSearch(value)),
    changeSort: (value) => reset(() => setSort(value)),
    loadMore,
  };
}

function useDashboardProjects(token) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState(DEFAULT_PROJECT_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(token));
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);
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
          setItems(Array.isArray(body?.data) ? body.data : []);
          setHasMore(Boolean(body?.pagination?.hasMore));
          setPage(1);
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
  }, [token, search, status, sortField, sortOrder]);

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
    loadMore,
  };
}

export default function useDashboardController() {
  const { token, isAuthenticated } = useAuth();
  const graveyards = useDashboardGraveyards(token);
  const projects = useDashboardProjects(token);

  return { isAuthenticated, graveyards, projects };
}
