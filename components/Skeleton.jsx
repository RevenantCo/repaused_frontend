export function SkeletonBlock({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg border border-[#1c201c] bg-[#12140f] ${className}`}
    />
  );
}

export function SkeletonText({ className = "" }) {
  return <SkeletonBlock className={`h-3 rounded-full ${className}`} />;
}

export function SkeletonAvatar({ className = "" }) {
  return <SkeletonBlock className={`size-10 shrink-0 rounded-full ${className}`} />;
}

export function SkeletonStatus({ label = "Loading" }) {
  return (
    <span role="status" className="sr-only">
      {label}
    </span>
  );
}

export function MetricGridSkeleton({ count = 4, columns = "sm:grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div role="status" aria-label="Loading metrics" className={`grid gap-3 ${columns}`}>
      <SkeletonStatus label="Loading metrics" />
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex min-h-28 flex-col gap-3 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-4"
        >
          <SkeletonText className="w-20" />
          <SkeletonBlock className="h-9 w-16 rounded-xl" />
          <SkeletonText className="w-32" />
        </div>
      ))}
    </div>
  );
}

export function GraveyardGridSkeleton({ count = 6 }) {
  return (
    <div role="status" aria-label="Loading graveyards" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <SkeletonStatus label="Loading graveyards" />
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex min-h-36 flex-col gap-3 rounded-lg border border-[#232823] bg-[#101310] p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <SkeletonText className="h-5 w-2/3" />
            <SkeletonText className="w-12" />
          </div>
          <SkeletonText className="w-full" />
          <SkeletonText className="w-4/5" />
          <SkeletonText className="mt-auto w-24" />
        </div>
      ))}
    </div>
  );
}

export function TombstoneGridSkeleton({ count = 4, columns = "sm:grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div role="status" aria-label="Loading projects" className={`grid grid-cols-1 justify-items-center gap-x-5 gap-y-8 ${columns}`}>
      <SkeletonStatus label="Loading projects" />
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex h-72 w-52 flex-col items-center justify-end rounded-t-[999px] rounded-b-2xl border border-[#232823] bg-linear-to-b from-[#151814] to-[#0d0f0d] px-5 pb-6"
        >
          <SkeletonBlock className="mb-4 h-20 w-full rounded-full border-[#1c201c] bg-[#1a1d18]" />
          <SkeletonText className="mb-2 w-28" />
          <SkeletonText className="w-36" />
          <SkeletonText className="mt-5 w-20" />
        </div>
      ))}
    </div>
  );
}

export function RowListSkeleton({ count = 5 }) {
  return (
    <div role="status" aria-label="Loading results" className="flex flex-col gap-3">
      <SkeletonStatus label="Loading results" />
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex min-h-28 flex-col gap-4 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-4 sm:flex-row sm:items-start"
        >
          <SkeletonAvatar />
          <div className="flex flex-1 flex-col gap-3">
            <SkeletonText className="h-5 w-2/5" />
            <SkeletonText className="w-full" />
            <SkeletonText className="w-3/5" />
          </div>
          <SkeletonBlock className="h-9 w-24 shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function NotificationListSkeleton({ count = 4 }) {
  return (
    <div role="status" aria-label="Loading notifications">
      <SkeletonStatus label="Loading notifications" />
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex gap-3 border-b border-[#232823] px-4 py-3.5"
        >
          <SkeletonAvatar className="size-9" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <SkeletonText className="w-4/5" />
            <SkeletonText className="w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
