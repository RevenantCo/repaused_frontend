import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/authContext";
import {
  getAdminGraveyards,
  getAdminOverview,
  getAdminProjects,
  getAdminUsers,
  moderateTarget,
  setUserAdmin,
} from "../../../services/admin";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 400;

function useAdminOverview(token, enabled) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!token || !enabled) return undefined;

    const controller = new AbortController();
    getAdminOverview(token, { signal: controller.signal })
      .then((body) => {
        if (controller.signal.aborted) return;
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
  }, [token, enabled, reloadKey]);

  function retry() {
    setIsLoading(true);
    setError(false);
    setReloadKey((key) => key + 1);
  }

  function refresh() {
    setReloadKey((key) => key + 1);
  }

  return {
    data,
    hasData: Boolean(data),
    isLoading,
    error,
    retry,
    refresh,
  };
}

function useAdminList(
  token,
  enabled,
  fetcher,
  { supportsStatus = false, initialSort = "created_at:desc" } = {},
) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const loadMoreController = useRef(null);

  const [sortField, sortOrder] = sort.split(":");

  useEffect(() => {
    if (!token || !enabled) return undefined;

    const controller = new AbortController();
    const timeout = setTimeout(
      () => {
        fetcher(token, {
          filter: search.trim(),
          status: supportsStatus ? status : undefined,
          page: 1,
          limit: PAGE_SIZE,
          sort: sortField,
          order: sortOrder,
          signal: controller.signal,
        })
          .then((body) => {
            if (controller.signal.aborted) return;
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
      },
      search.trim() ? SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [
    token,
    enabled,
    fetcher,
    search,
    status,
    supportsStatus,
    sortField,
    sortOrder,
    reloadKey,
  ]);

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
    if (!token || !enabled) return;

    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreController.current = controller;
    setIsLoadingMore(true);
    setError(false);
    try {
      const body = await fetcher(token, {
        filter: search.trim(),
        status: supportsStatus ? status : undefined,
        page: nextPage,
        limit: PAGE_SIZE,
        sort: sortField,
        order: sortOrder,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setItems((current) => [...current, ...(body?.data ?? [])]);
      setPage(nextPage);
      setHasMore(Boolean(body?.pagination?.hasMore));
    } catch (requestError) {
      if (requestError?.name !== "AbortError") setError(true);
    } finally {
      if (!controller.signal.aborted) setIsLoadingMore(false);
    }
  }

  function updateItem(id, updates) {
    setItems((current) =>
      current.map((item) =>
        String(item.id) === String(id) ? { ...item, ...updates } : item,
      ),
    );
  }

  function applyModeration(id, moderation) {
    const nextStatus = moderation?.status ?? "active";
    const leavesFilter = supportsStatus && status !== "all" && nextStatus !== status;

    if (leavesFilter) {
      setItems((current) =>
        current.filter((item) => String(item.id) !== String(id)),
      );
      setTotal((current) => Math.max(0, current - 1));
      return;
    }

    updateItem(id, { moderation });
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
    updateItem,
    applyModeration,
  };
}

export default function useAdminController() {
  const { token, user, isAuthenticated, isUserLoading } = useAuth();
  const isAdmin = Boolean(user?.admin);
  const enabled = Boolean(token && isAdmin);
  const [tab, setTab] = useState("graveyards");
  const [moderating, setModerating] = useState(null);
  const [moderationError, setModerationError] = useState("");
  const [moderationNotice, setModerationNotice] = useState("");

  const overview = useAdminOverview(token, enabled);
  const graveyards = useAdminList(token, enabled, getAdminGraveyards, {
    supportsStatus: true,
    initialSort: "created_at:desc",
  });
  const projects = useAdminList(token, enabled, getAdminProjects, {
    supportsStatus: true,
    initialSort: "created_at:desc",
  });
  const users = useAdminList(token, enabled, getAdminUsers, {
    supportsStatus: false,
    initialSort: "created_at:desc",
  });

  function selectTab(nextTab) {
    setTab(nextTab);
    setModerationError("");
    setModerationNotice("");
  }

  async function moderate(targetType, item, action) {
    if (!token || !item?.id) return;

    const key = `${targetType}:${item.id}`;
    setModerating({ key, action });
    setModerationError("");
    setModerationNotice("");
    try {
      const response = await moderateTarget(token, {
        target_type: targetType,
        target_id: item.id,
        action,
      });
      const moderation = response?.data?.moderation ?? {
        status: action,
        moderated_at: action === "active" ? null : new Date().toISOString(),
      };

      if (targetType === "graveyard") {
        graveyards.applyModeration(item.id, moderation);
      } else {
        projects.applyModeration(item.id, moderation);
      }
      overview.refresh();

      const targetName =
        targetType === "graveyard"
          ? `Graveyard “${item.title}”`
          : `Project “${item.name}”`;
      const verb =
        action === "active"
          ? "restored to public view"
          : action === "hidden"
            ? "hidden from public view"
            : "archived";
      setModerationNotice(`${targetName} is now ${verb}.`);
    } catch (requestError) {
      setModerationError(
        requestError?.message || "Could not update moderation status.",
      );
    } finally {
      setModerating(null);
    }
  }

  async function setAdminRole(account, makeAdmin) {
    if (!token || !account?.id) return;

    const key = `user:${account.id}`;
    setModerating({ key, action: makeAdmin ? "promote" : "demote" });
    setModerationError("");
    setModerationNotice("");
    try {
      const response = await setUserAdmin(token, account.id, makeAdmin);
      const nextAdmin = Boolean(response?.data?.admin ?? makeAdmin);
      users.updateItem(account.id, { admin: nextAdmin });
      setModerationNotice(
        `@${account.nickname} is ${
          nextAdmin ? "now an admin." : "no longer an admin."
        }`,
      );
    } catch (requestError) {
      setModerationError(
        requestError?.message || "Could not update admin access.",
      );
    } finally {
      setModerating(null);
    }
  }

  return {
    isAuthenticated,
    isUserLoading,
    isAdmin,
    user,
    tab,
    selectTab,
    overview,
    graveyards,
    projects,
    users,
    moderating,
    moderationError,
    moderationNotice,
    moderate,
    setAdminRole,
  };
}
