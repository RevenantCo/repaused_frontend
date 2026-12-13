import { useEffect, useRef, useState } from "react";
import { getGraveyards } from "../../../services/graveyard";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_SORT = "created_at:desc";
const LOAD_ERROR = "There was an issue loading the graveyards.";

export default function useExploreController() {
  const [graveyards, setGraveyards] = useState([]);
  // `search` mirrors the input; `query` is the value actually sent to the API
  // once typing pauses, so the list is not reset on every keystroke.
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [sortValue, setSortValue] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const loadMoreController = useRef(null);
  const searchTimer = useRef(null);

  const [sort, order] = sortValue.split(":");

  // Drop a pending keystroke timer if the page unmounts.
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  useEffect(() => {
    const controller = new AbortController();
    getGraveyards({
      filter: query.trim(),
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

    return () => controller.abort();
  }, [query, sort, order, reloadKey]);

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

  function applySearch(value) {
    if (value === query) return;
    resetQuery(() => setQuery(value));
  }

  function changeSearch(value) {
    setSearch(value);
    clearTimeout(searchTimer.current);

    // An emptied search box should clear the results right away.
    if (!value.trim()) {
      searchTimer.current = null;
      applySearch(value);
      return;
    }

    searchTimer.current = setTimeout(() => {
      searchTimer.current = null;
      applySearch(value);
    }, SEARCH_DEBOUNCE_MS);
  }

  async function loadMore() {
    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setIsLoadingMore(true);
    setError("");
    try {
      const body = await getGraveyards({
        filter: query.trim(),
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
    changeSearch,
    changeSort: (value) => resetQuery(() => setSortValue(value)),
    loadMore,
    retry,
  };
}
