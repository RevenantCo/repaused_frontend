import { useEffect, useRef, useState } from "react";
import { getGraveyards } from "../../../services/graveyard";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 250;
const DEFAULT_SORT = "created_at:desc";
const LOAD_ERROR = "There was an issue loading the graveyards.";

export default function useExploreController() {
  const [graveyards, setGraveyards] = useState([]);
  const [search, setSearch] = useState("");
  const [sortValue, setSortValue] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const loadMoreController = useRef(null);

  const [sort, order] = sortValue.split(":");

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
          if (requestError?.name !== "AbortError") setError(LOAD_ERROR);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, search.trim() ? SEARCH_DEBOUNCE_MS : 0);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, sort, order, reloadKey]);

  function resetQuery(apply) {
    loadMoreController.current?.abort();
    setIsLoadingMore(false);
    setIsLoading(true);
    setError("");
    setHasMore(false);
    setGraveyards([]);
    setPage(1);
    apply();
  }

  async function loadMore() {
    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setIsLoadingMore(true);
    setError("");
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
      if (requestError?.name !== "AbortError") {
        setError("Could not load more graveyards.");
      }
    } finally {
      if (!controller.signal.aborted) setIsLoadingMore(false);
    }
  }

  function retry() {
    resetQuery(() => setReloadKey((value) => value + 1));
  }

  return {
    graveyards,
    search,
    sort: sortValue,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch: (value) => resetQuery(() => setSearch(value)),
    changeSort: (value) => resetQuery(() => setSortValue(value)),
    loadMore,
    retry,
  };
}
