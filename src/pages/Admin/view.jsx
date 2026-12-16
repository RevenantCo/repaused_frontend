import { Link } from "react-router-dom";
import Button from "../../../components/Button";
import LoadMoreButton from "../../../components/LoadMoreButton";
import {
  ChevronDown,
  Flower,
  Lock,
  Search,
  Shield,
  Sparkles,
  Users as UsersIcon,
} from "../../../components/icons";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "hidden", label: "Hidden" },
  { value: "archived", label: "Archived" },
];

const GRAVEYARD_SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest" },
  { value: "created_at:asc", label: "Oldest" },
  { value: "title:asc", label: "Title A–Z" },
];

const PROJECT_SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest" },
  { value: "created_at:asc", label: "Oldest" },
  { value: "name:asc", label: "Name A–Z" },
];

const USER_SORT_OPTIONS = [
  { value: "created_at:desc", label: "Newest" },
  { value: "created_at:asc", label: "Oldest" },
  { value: "nickname:asc", label: "Nickname A–Z" },
  { value: "name:asc", label: "Name A–Z" },
];

const MODERATION_LABELS = {
  active: "Active",
  hidden: "Hidden",
  archived: "Archived",
};

const MODERATION_STYLES = {
  active: "border-[#B3E378]/30 bg-[#B3E378]/10 text-[#B3E378]",
  hidden: "border-[#E9A55B]/30 bg-[#E9A55B]/10 text-[#E9A55B]",
  archived: "border-[#3A2E2D] bg-[#191514] text-[#F0C8C3]",
};

const ACTION_STYLES = {
  active:
    "border-[#B3E378]/40 bg-[#B3E378]/10 text-[#B3E378] hover:bg-[#B3E378]/20",
  hidden:
    "border-[#E9A55B]/40 bg-[#E9A55B]/10 text-[#E9A55B] hover:bg-[#E9A55B]/20",
  archived:
    "border-[#B96B66]/40 bg-[#B96B66]/10 text-[#F0C8C3] hover:bg-[#B96B66]/20",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initialsFor(name, nickname) {
  const source = (name || nickname || "").trim();
  if (!source) return "··";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function RetryButton({ onClick, label = "Try again" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#363c36] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:border-[#B3E378] hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
    >
      {label}
    </button>
  );
}

function SearchField({ value, onChange, label, placeholder }) {
  return (
    <label className="relative flex min-w-[13rem] flex-1 items-center">
      <span className="sr-only">{label}</span>
      <Search
        size={15}
        className="pointer-events-none absolute left-3 text-[#6E726A]"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-lg border border-[#232823] bg-[#12140f] py-2 pl-9 pr-3 text-sm text-[#ece8df] placeholder:text-[#6E726A] transition-colors focus:border-[#B3E378]/60 focus:outline-none focus:ring-2 focus:ring-[#B3E378]/20"
      />
    </label>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#232823] bg-[#12140f] px-3 py-2 text-xs text-[#A3A89F] transition-colors focus-within:border-[#B3E378]/60 focus-within:ring-2 focus-within:ring-[#B3E378]/20">
      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E726A]">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer bg-transparent text-[#ece8df] outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} className="text-[#6E726A]" />
    </label>
  );
}

function SortSelect({ value, options, onChange }) {
  return (
    <FilterSelect
      label="Sort"
      value={value}
      onChange={onChange}
      options={options}
    />
  );
}

function StatusBadge({ status }) {
  const value = status || "active";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${
        MODERATION_STYLES[value] || MODERATION_STYLES.active
      }`}
    >
      {MODERATION_LABELS[value] || value}
    </span>
  );
}

function ModerationActions({
  targetType,
  item,
  status,
  moderating,
  onModerate,
}) {
  const key = `${targetType}:${item.id}`;
  const busyAction = moderating?.key === key ? moderating.action : null;
  const actions = [];

  if (status === "active") {
    actions.push({ action: "hidden", label: "Hide" });
    actions.push({ action: "archived", label: "Archive" });
  } else if (status === "hidden") {
    actions.push({ action: "active", label: "Restore" });
    actions.push({ action: "archived", label: "Archive" });
  } else {
    actions.push({ action: "active", label: "Restore" });
  }

  return (
    <div className="flex flex-wrap gap-2 sm:justify-end">
      {actions.map(({ action, label }) => (
        <button
          key={action}
          type="button"
          disabled={Boolean(busyAction)}
          onClick={() => onModerate(targetType, item, action)}
          className={`inline-flex cursor-pointer items-center rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 disabled:cursor-default disabled:opacity-50 ${ACTION_STYLES[action]}`}
        >
          {busyAction === action ? "Saving..." : label}
        </button>
      ))}
    </div>
  );
}

function LoadingState({ label }) {
  return (
    <p
      role="status"
      className="rounded-2xl border border-dashed border-[#232823] py-10 text-center text-sm text-[#6E726A]"
    >
      {label}
    </p>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#3A2E2D] py-10 text-center"
    >
      <p className="text-sm text-[#e9a55b]">{message}</p>
      <RetryButton onClick={onRetry} />
    </div>
  );
}

function EmptyState({ message, hasFilters, onClearFilters }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#232823] py-10 text-center">
      <p className="font-serif text-sm italic text-[#6E726A]">{message}</p>
      {hasFilters && (
        <RetryButton onClick={onClearFilters} label="Clear filters" />
      )}
    </div>
  );
}

function InlineLoadError({ onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-center gap-3 py-2 text-xs text-[#e9a55b]"
    >
      <span>Could not refresh this list.</span>
      <RetryButton onClick={onRetry} />
    </div>
  );
}

function OverviewStrip({ overview, activeTab, onSelectTab }) {
  const { data, hasData, isLoading, error, retry } = overview;
  const loading = isLoading && !hasData;
  const tiles = [
    {
      tab: "users",
      label: "Users",
      value: data?.users,
      hint: "registered accounts",
      icon: <UsersIcon size={16} />,
    },
    {
      tab: "graveyards",
      label: "Graveyards",
      value: data?.graveyards?.total,
      hint: data
        ? `${data.graveyards.hidden} hidden · ${data.graveyards.archived} archived`
        : "hidden and archived included",
      icon: <Shield size={16} />,
    },
    {
      tab: "projects",
      label: "Projects",
      value: data?.projects?.total,
      hint: data
        ? `${data.projects.hidden} hidden · ${data.projects.archived} archived`
        : "hidden and archived included",
      icon: <Flower size={16} />,
    },
  ];

  return (
    <section aria-label="Admin overview" className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {tiles.map((tile) => (
          <button
            key={tile.tab}
            type="button"
            onClick={() => onSelectTab(tile.tab)}
            aria-pressed={activeTab === tile.tab}
            className={`group flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 ${
              activeTab === tile.tab
                ? "border-[#B3E378]/50 bg-[#10140f]"
                : "border-[#232823] bg-[#0D0F0D] hover:border-[#B3E378]/60 hover:bg-[#10140f]"
            }`}
          >
            <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A] group-hover:text-[#B3E378]">
              {tile.label}
              <span className="text-[#A3A89F] group-hover:text-[#B3E378]">
                {tile.icon}
              </span>
            </span>
            <span className="font-serif text-3xl text-[#ece8df]">
              {loading ? "—" : (tile.value ?? 0)}
            </span>
            <span className="text-xs text-[#A3A89F]">{tile.hint}</span>
          </button>
        ))}
      </div>
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-xs text-[#e9a55b]"
        >
          <span>Overview could not be loaded.</span>
          <RetryButton onClick={retry} />
        </div>
      )}
    </section>
  );
}

function GraveyardsPanel({ list, moderating, onModerate }) {
  const {
    items,
    total,
    search,
    status,
    sort,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch,
    changeStatus,
    changeSort,
    retry,
    loadMore,
  } = list;
  const hasFilters = Boolean(search.trim()) || status !== "all";

  function clearFilters() {
    if (search) changeSearch("");
    if (status !== "all") changeStatus("all");
  }

  return (
    <section
      aria-label="Graveyard moderation"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-3">
        <SearchField
          value={search}
          onChange={changeSearch}
          label="Search graveyards"
          placeholder="Search graveyards..."
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={changeStatus}
          options={STATUS_OPTIONS}
        />
        <SortSelect
          value={sort}
          onChange={changeSort}
          options={GRAVEYARD_SORT_OPTIONS}
        />
        <span className="ml-auto shrink-0 font-mono text-[11px] text-[#6E726A]">
          {isLoading ? "Counting..." : `${total} total`}
        </span>
      </div>

      {isLoading ? (
        <LoadingState label="Loading graveyards..." />
      ) : error && items.length === 0 ? (
        <ErrorState
          message="Graveyards could not be loaded."
          onRetry={retry}
        />
      ) : items.length === 0 ? (
        <EmptyState
          message={
            hasFilters
              ? "No graveyards match these filters."
              : "No graveyards have been created yet."
          }
          hasFilters={hasFilters}
          onClearFilters={clearFilters}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((graveyard) => {
              const moderationStatus = graveyard.moderation?.status || "active";
              const canView =
                moderationStatus === "active" &&
                graveyard.is_public !== false;

              return (
                <li
                  key={graveyard.id}
                  className={`rounded-2xl border p-4 ${
                    moderationStatus === "active"
                      ? "border-[#232823] bg-[#0D0F0D]"
                      : "border-[#2A241D] bg-[#11100D]"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-serif text-xl text-[#ece8df]">
                          {graveyard.title}
                        </h3>
                        <StatusBadge status={moderationStatus} />
                        {graveyard.is_public === false && (
                          <span className="rounded-full border border-[#363c36] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A3A89F]">
                            Private
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#A3A89F]">
                        {graveyard.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#6E726A]">
                        <span>
                          Owner:{" "}
                          {graveyard.owner
                            ? `@${graveyard.owner.nickname}`
                            : "unknown"}
                        </span>
                        <span>
                          {graveyard.project_count}{" "}
                          {graveyard.project_count === 1
                            ? "project"
                            : "projects"}
                        </span>
                        <span>Created {formatDate(graveyard.created_at)}</span>
                        {graveyard.moderation?.moderated_at && (
                          <span>
                            Moderated{" "}
                            {formatDate(graveyard.moderation.moderated_at)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                      <ModerationActions
                        targetType="graveyard"
                        item={graveyard}
                        status={moderationStatus}
                        moderating={moderating}
                        onModerate={onModerate}
                      />
                      {canView && (
                        <Link
                          to={`/graveyard/${graveyard.id}`}
                          className="inline-flex items-center justify-end gap-1.5 rounded text-[11px] text-[#A3A89F] transition-colors hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
                        >
                          View graveyard
                          <ChevronDown
                            size={12}
                            className="-rotate-90"
                          />
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {error && <InlineLoadError onRetry={retry} />}

          {hasMore && (
            <div className="flex justify-center pt-1">
              <LoadMoreButton
                loading={isLoadingMore}
                onClick={loadMore}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ProjectsPanel({ list, moderating, onModerate }) {
  const {
    items,
    total,
    search,
    status,
    sort,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch,
    changeStatus,
    changeSort,
    retry,
    loadMore,
  } = list;
  const hasFilters = Boolean(search.trim()) || status !== "all";

  function clearFilters() {
    if (search) changeSearch("");
    if (status !== "all") changeStatus("all");
  }

  return (
    <section aria-label="Project moderation" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-3">
        <SearchField
          value={search}
          onChange={changeSearch}
          label="Search projects"
          placeholder="Search projects or epitaphs..."
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={changeStatus}
          options={STATUS_OPTIONS}
        />
        <SortSelect
          value={sort}
          onChange={changeSort}
          options={PROJECT_SORT_OPTIONS}
        />
        <span className="ml-auto shrink-0 font-mono text-[11px] text-[#6E726A]">
          {isLoading ? "Counting..." : `${total} total`}
        </span>
      </div>

      {isLoading ? (
        <LoadingState label="Loading projects..." />
      ) : error && items.length === 0 ? (
        <ErrorState message="Projects could not be loaded." onRetry={retry} />
      ) : items.length === 0 ? (
        <EmptyState
          message={
            hasFilters
              ? "No projects match these filters."
              : "No projects have been buried yet."
          }
          hasFilters={hasFilters}
          onClearFilters={clearFilters}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((project) => {
              const moderationStatus = project.moderation?.status || "active";
              const graveyardActive =
                project.graveyard &&
                project.graveyard.is_public !== false &&
                !["hidden", "archived"].includes(
                  project.graveyard.moderation?.status,
                );
              const canView =
                moderationStatus === "active" && Boolean(graveyardActive);

              return (
                <li
                  key={project.id}
                  className={`rounded-2xl border p-4 ${
                    moderationStatus === "active"
                      ? "border-[#232823] bg-[#0D0F0D]"
                      : "border-[#2A241D] bg-[#11100D]"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-serif text-xl text-[#ece8df]">
                          {project.name}
                        </h3>
                        <StatusBadge status={moderationStatus} />
                        {project.resurrected && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#B3E378]/30 bg-[#B3E378]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#B3E378]">
                            <Sparkles size={10} />
                            Resurrected
                          </span>
                        )}
                      </div>
                      {project.epitaph && (
                        <p className="mt-1 line-clamp-2 font-serif text-sm italic text-[#A3A89F]">
                          “{project.epitaph}”
                        </p>
                      )}
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#A3A89F]">
                        {project.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#6E726A]">
                        <span>
                          Author:{" "}
                          {project.author
                            ? `@${project.author.nickname}`
                            : "unknown"}
                        </span>
                        <span>
                          Graveyard:{" "}
                          {project.graveyard ? (
                            graveyardActive ? (
                              <Link
                                to={`/graveyard/${project.graveyard.id}`}
                                className="text-[#A3A89F] transition-colors hover:text-[#B3E378]"
                              >
                                {project.graveyard.title}
                              </Link>
                            ) : (
                              project.graveyard.title
                            )
                          ) : (
                            "unknown"
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Flower size={11} className="text-[#B3E378]" />
                          {project.flower_count}
                        </span>
                        {project.resurrection_enabled && (
                          <span>Open to prayers</span>
                        )}
                        <span>Created {formatDate(project.created_at)}</span>
                        {project.moderation?.moderated_at && (
                          <span>
                            Moderated{" "}
                            {formatDate(project.moderation.moderated_at)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                      <ModerationActions
                        targetType="project"
                        item={project}
                        status={moderationStatus}
                        moderating={moderating}
                        onModerate={onModerate}
                      />
                      {canView && (
                        <Link
                          to={`/projects/${project.id}`}
                          className="inline-flex items-center justify-end gap-1.5 rounded text-[11px] text-[#A3A89F] transition-colors hover:text-[#B3E378] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
                        >
                          View project
                          <ChevronDown
                            size={12}
                            className="-rotate-90"
                          />
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {error && <InlineLoadError onRetry={retry} />}

          {hasMore && (
            <div className="flex justify-center pt-1">
              <LoadMoreButton
                loading={isLoadingMore}
                onClick={loadMore}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}

function UsersPanel({ list, moderating, onSetAdmin, currentNickname }) {
  const {
    items,
    total,
    search,
    sort,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    changeSearch,
    changeSort,
    retry,
    loadMore,
  } = list;
  const hasFilters = Boolean(search.trim());

  return (
    <section aria-label="Users" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-3">
        <SearchField
          value={search}
          onChange={changeSearch}
          label="Search users"
          placeholder="Search names, nicknames, GitHub..."
        />
        <SortSelect
          value={sort}
          onChange={changeSort}
          options={USER_SORT_OPTIONS}
        />
        <span className="ml-auto shrink-0 font-mono text-[11px] text-[#6E726A]">
          {isLoading ? "Counting..." : `${total} total`}
        </span>
      </div>

      {isLoading ? (
        <LoadingState label="Loading users..." />
      ) : error && items.length === 0 ? (
        <ErrorState message="Users could not be loaded." onRetry={retry} />
      ) : items.length === 0 ? (
        <EmptyState
          message={
            hasFilters
              ? "No users match this search."
              : "No users have signed up yet."
          }
          hasFilters={hasFilters}
          onClearFilters={() => changeSearch("")}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((account) => {
              const key = `user:${account.id}`;
              const busy = moderating?.key === key;
              const isSelf = account.nickname === currentNickname;
              const cannotDemoteSelf = isSelf && account.admin;

              return (
                <li
                  key={account.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#151815] font-mono text-sm text-[#B3E378] ring-1 ring-[#2D332D]">
                      {initialsFor(account.name, account.nickname)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-medium text-[#ece8df]">
                          {account.name}
                        </h3>
                        {account.admin && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E9A55B]/30 bg-[#E9A55B]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#E9A55B]">
                            <Shield size={10} />
                            Admin
                          </span>
                        )}
                        {isSelf && (
                          <span className="rounded-full border border-[#363c36] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A3A89F]">
                            You
                          </span>
                        )}
                      </div>
                      <p className="truncate font-mono text-xs text-[#A3A89F]">
                        @{account.nickname}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#6E726A]">
                        GitHub: {account.github_username}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                    <button
                      type="button"
                      disabled={busy || cannotDemoteSelf}
                      title={
                        cannotDemoteSelf
                          ? "You cannot remove your own admin access"
                          : undefined
                      }
                      onClick={() => onSetAdmin(account, !account.admin)}
                      className={`inline-flex cursor-pointer items-center rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 disabled:cursor-default disabled:opacity-50 ${
                        account.admin
                          ? "border-[#B96B66]/40 bg-[#B96B66]/10 text-[#F0C8C3] hover:bg-[#B96B66]/20"
                          : "border-[#B3E378]/40 bg-[#B3E378]/10 text-[#B3E378] hover:bg-[#B3E378]/20"
                      }`}
                    >
                      {busy
                        ? "Saving..."
                        : account.admin
                          ? "Remove admin"
                          : "Make admin"}
                    </button>
                    <span className="font-mono text-[11px] text-[#6E726A]">
                      Joined {formatDate(account.created_at)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {error && <InlineLoadError onRetry={retry} />}

          {hasMore && (
            <div className="flex justify-center pt-1">
              <LoadMoreButton
                loading={isLoadingMore}
                onClick={loadMore}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}

function SignedOutNotice() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full border border-[#2D332D] bg-[#151815] text-[#E9A55B]">
        <Shield size={22} />
      </span>
      <h1 className="font-serif text-4xl text-[#ece8df]">Admin</h1>
      <p className="max-w-md text-sm leading-6 text-[#A3A89F]">
        Sign in with an administrator account to moderate graveyards, projects,
        and users.
      </p>
      <Button to="/signin">Sign in</Button>
    </main>
  );
}

function CheckingAccessNotice() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-5 py-24 text-center">
      <p role="status" className="text-sm text-[#6E726A]">
        Checking your access...
      </p>
    </main>
  );
}

function AccessDeniedNotice() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full border border-[#3A2E2D] bg-[#191514] text-[#F0C8C3]">
        <Lock size={22} />
      </span>
      <h1 className="font-serif text-4xl text-[#ece8df]">Admin access required</h1>
      <p className="max-w-md text-sm leading-6 text-[#A3A89F]">
        This corner of RePaused is only for administrators. Your account does
        not have moderation permissions.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button to="/dashboard">Go to dashboard</Button>
        <Button to="/" filled={false}>
          Back home
        </Button>
      </div>
    </main>
  );
}

export default function AdminView({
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
}) {
  if (!isAuthenticated) return <SignedOutNotice />;
  if (isUserLoading) return <CheckingAccessNotice />;
  if (!isAdmin) return <AccessDeniedNotice />;

  const tabs = [
    {
      id: "graveyards",
      label: "Graveyards",
      count: overview.data?.graveyards?.total,
    },
    {
      id: "projects",
      label: "Projects",
      count: overview.data?.projects?.total,
    },
    { id: "users", label: "Users", count: overview.data?.users },
  ];

  return (
    <main className="mx-auto flex w-full max-w-350 flex-col gap-8 px-5 py-12 sm:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#E9A55B]">
            <Shield size={12} />
            Staff only
          </p>
          <h1 className="mt-2 font-serif text-4xl text-[#ece8df]">Admin</h1>
          <p className="mt-2 text-sm text-[#A3A89F]">
            Moderate graveyards and projects, and look up registered keepers.
          </p>
        </div>
        {user?.nickname && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#232823] bg-[#0D0F0D] px-3 py-1.5 font-mono text-[11px] text-[#A3A89F]">
            <span className="size-1.5 rounded-full bg-[#E9A55B]" />
            Signed in as @{user.nickname}
          </span>
        )}
      </header>

      <OverviewStrip
        overview={overview}
        activeTab={tab}
        onSelectTab={selectTab}
      />

      <div
        role="group"
        aria-label="Admin sections"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => selectTab(item.id)}
            aria-pressed={tab === item.id}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60 ${
              tab === item.id
                ? "border-[#B3E378]/50 bg-[#B3E378]/10 text-[#B3E378]"
                : "border-[#232823] bg-[#0D0F0D] text-[#A3A89F] hover:border-[#B3E378]/40 hover:text-[#ece8df]"
            }`}
          >
            {item.label}
            {typeof item.count === "number" && (
              <span className="font-mono text-[10px] text-[#6E726A]">
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {moderationError && (
        <p
          role="alert"
          className="rounded-2xl border border-[#3A2E2D] bg-[#191514] px-4 py-3 text-sm text-[#F0C8C3]"
        >
          {moderationError}
        </p>
      )}

      {moderationNotice && (
        <p
          role="status"
          className="rounded-2xl border border-[#B3E378]/25 bg-[#B3E378]/5 px-4 py-3 text-sm text-[#B3E378]"
        >
          {moderationNotice}
        </p>
      )}

      {tab === "graveyards" && (
        <GraveyardsPanel
          list={graveyards}
          moderating={moderating}
          onModerate={moderate}
        />
      )}
      {tab === "projects" && (
        <ProjectsPanel
          list={projects}
          moderating={moderating}
          onModerate={moderate}
        />
      )}
      {tab === "users" && (
        <UsersPanel
          list={users}
          moderating={moderating}
          onSetAdmin={setAdminRole}
          currentNickname={user?.nickname}
        />
      )}
    </main>
  );
}
