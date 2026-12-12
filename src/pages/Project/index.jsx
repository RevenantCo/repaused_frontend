import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import Button from "../../../components/Button";
import {
  Alert,
  Archive,
  Calendar,
  Candle,
  ChevronDown,
  Commit,
  ExternalLink,
  Flower,
  Ghost,
  Github,
  Lock,
  Pencil,
  Refresh,
  Sparkles,
  Star,
  Trash,
} from "../../../components/icons";
import { getProjectById } from "../../../services/project";
import { useAuth } from "../../context/authContext";

/* -------------------------------------------------------------------------- */
/*  Mock data (POC) — real API response is merged on top of this              */
/* -------------------------------------------------------------------------- */

const MOCK_PROJECT = {
  id: "1",
  name: "Tamagotchi.js",
  epitaph: "It was going to be the next Notion. For pets.",
  description:
    "A virtual pet that lived in your browser tab and reminded you to drink water. Then it needed a calendar. Then a social feed for pets. Then plugins. It was never fed again.",
  period: "Feb 2021 - Sep 2023",
  resurrected: false,
  flowers: 248,
  author: {
    initials: "KO",
    handle: "ghostwriter",
    // Extras not in the API contract yet (design-doc fields):
    name: "Kelechi Obi",
    graves: 21,
    resurrected: 4,
  },
  github: {
    repository_url: "https://github.com/ghostwriter/tamagotchi-js",
    repo_name: "ghostwriter/tamagotchi-js",
    description: "A virtual pet that lives in your new-tab page.",
    stars: 142,
    commits: 87,
    main_language: "TypeScript",
    last_commit_date: "2023-11-14T00:00:00.000Z",
    creation_date: "2021-02-02T00:00:00.000Z",
    readme: `# tamagotchi-js

A tiny virtual pet that lives in your new-tab page. Feed it by closing tabs. Starve it by opening Twitter.

## Getting started

\`\`\`bash
$ pnpm install
$ pnpm dev   # opens http://localhost:5173
\`\`\`

- Local-first state with IndexedDB
- Pet moods driven by your tab count
- Plugin API (unfinished — see /plugins)
`,
  },
  // Extras not in the API contract yet (design-doc fields):
  cause_of_death: "Scope creep",
  open_to_resurrection: true,
  buried_in: { name: "Hackathon Hauntings", projects: 12 },
};

// Mock prayers — there is no prayer endpoint yet.
const MOCK_PRAYERS = [
  {
    id: "p1",
    requester: "ghost_writer",
    status: "pending",
    message: "Please continue this when you can.",
    created_at: "2026-01-05T10:00:00.000Z",
  },
  {
    id: "p2",
    requester: "alexrivera",
    status: "accepted",
    message: "I'd like to fork it.",
    created_at: "2025-12-01T09:00:00.000Z",
  },
  {
    id: "p3",
    requester: "samluna",
    status: "rejected",
    message: "Can I take over the maintenance?",
    created_at: "2025-11-20T08:00:00.000Z",
  },
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function formatDate(value, opts) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, opts);
}

/** "Feb 2021 - Sep 2023" → "2 years, 7 months" */
function computeDuration(period) {
  if (!period) return "";
  const [start, end] = period.split(/[-–—]/).map((s) => s.trim());
  if (!start || !end) return "";
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()))
    return "";
  let months =
    (endDate.getFullYear() - startDate.getFullYear()) * 12 +
    (endDate.getMonth() - startDate.getMonth());
  if (endDate.getDate() < startDate.getDate()) months -= 1;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const y = years > 0 ? `${years} year${years === 1 ? "" : "s"}` : "";
  const m = rem > 0 ? `${rem} month${rem === 1 ? "" : "s"}` : "";
  return [y, m].filter(Boolean).join(", ");
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Project() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [project, setProject] = useState(MOCK_PROJECT);
  const [readmeExpanded, setReadmeExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getProjectById(id)
      .then((body) => {
        if (!cancelled && body?.data) {
          const data = body.data;
          setProject((prev) => ({
            ...prev,
            ...data,
            author: { ...prev.author, ...data.author },
            github: { ...prev.github, ...data.github },
            buried_in: { ...prev.buried_in, ...data.buried_in },
          }));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [id]);

  const github = project.github ?? {};
  const author = project.author ?? {};
  const buriedIn = project.buried_in ?? {};

  const isKeeper = user?.nickname === author.handle;

  const openToResurrection =
    project.open_to_resurrection ?? !project.resurrected;
  const pendingPrayers = MOCK_PRAYERS.filter((p) => p.status === "pending");
  const totalPrayers = MOCK_PRAYERS.length;
  const duration = project.duration ?? computeDuration(project.period);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
        <Link to="/explore" className="transition-colors hover:text-[#B3E378]">
          {buriedIn.name ?? "Explore"}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#A3A89F]">{project.name}</span>
        {isKeeper && (
          <span className="ml-1 rounded-full border border-[#B3E378]/30 bg-[#B3E378]/10 px-2 py-0.5 text-[9px] tracking-[0.08em] text-[#B3E378]">
            You're the keeper
          </span>
        )}
      </nav>

      {/* Hero / tombstone */}
      <header className="relative flex justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(124,58,237,0.35), transparent)",
          }}
        />
        <div className="relative w-full max-w-2xl rounded-t-[999px] border border-[#2a2e28] bg-gradient-to-b from-[#191c17] via-[#141713] to-[#0e100c] px-6 pb-8 pt-14 text-center">
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#6E726A]">
            Here lies
          </p>

          <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
            {project.name}
          </h1>

          {(project.period || duration) && (
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#A3A89F]">
              {project.period}
              {project.period && duration ? " · " : ""}
              {duration}
            </p>
          )}

          {project.epitaph && (
            <p className="mx-auto mt-4 max-w-md font-serif text-lg italic leading-7 text-[#c8ccc4]">
              “{project.epitaph}”
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px]">
            {project.cause_of_death && (
              <span className="text-[#6E726A]">
                Cause of death:{" "}
                <span className="text-[#E9A55B]">{project.cause_of_death}</span>
              </span>
            )}
            {openToResurrection && (
              <span className="inline-flex items-center gap-1 text-[#B3E378]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B3E378]" />
                Open to resurrection
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#12140f] px-3 py-1.5 text-xs text-[#A3A89F]">
          <Flower size={12} className="text-[#B3E378]" />
          <span className="font-mono text-[11px] text-[#ece8df]">
            {project.flowers ?? 0}
          </span>
        </span>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3 py-1.5 text-xs font-medium text-[#c4b5fd] transition-colors hover:bg-[#8B5CF6]/20"
        >
          <Candle size={12} />
          Send a prayer
        </button>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#12140f] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:text-[#ece8df]"
        >
          <ExternalLink size={12} />
          Share epitaph
        </button>

        {isKeeper && (
          <>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#12140f] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:text-[#ece8df]"
            >
              <Pencil size={12} />
              Edit project
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B3E378]/30 bg-[#B3E378]/10 px-3 py-1.5 text-xs text-[#B3E378] transition-colors hover:bg-[#B3E378]/20"
            >
              <Sparkles size={12} />
              Mark as back from the dead
            </button>
          </>
        )}
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left column */}
        <div className="flex flex-col gap-5">
          {/* Obituary */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              Obituary
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#c8ccc4]">
              {project.obituary ?? project.description}
            </p>
          </section>

          {/* README */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Archive size={12} className="text-[#6E726A]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                  README.md
                </span>
              </div>
              <span className="rounded border border-[#232823] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#6E726A]">
                Imported
              </span>
            </div>

            <div
              className={`mt-4 text-sm leading-6 text-[#c8ccc4] [&_h1]:font-serif [&_h1]:text-2xl [&_h1]:tracking-tight [&_h1]:text-[#ece8df] [&_h2]:mt-5 [&_h2]:font-mono [&_h2]:text-[11px] [&_h2]:uppercase [&_h2]:tracking-[0.16em] [&_h2]:text-[#B3E378] [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-[#232823] [&_pre]:bg-[#0b0d0a] [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[11px] [&_pre]:text-[#c8ccc4] [&_code]:font-mono [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1 ${
                readmeExpanded ? "" : "max-h-[280px] overflow-hidden"
              }`}
            >
              <ReactMarkdown>
                {github.readme ?? "*No README provided.*"}
              </ReactMarkdown>
            </div>

            <button
              type="button"
              onClick={() => setReadmeExpanded((v) => !v)}
              className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg border border-[#232823] py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E726A] transition-colors hover:text-[#ece8df]"
            >
              {readmeExpanded ? "Show less" : "Read full README"}
              <ChevronDown
                size={12}
                className={`transition-transform ${readmeExpanded ? "rotate-180" : ""}`}
              />
            </button>
          </section>
        </div>

        {/* Right column */}
        <aside className="flex flex-col gap-5">
          {isKeeper ? (
            /* Keeper controls */
            <section className="rounded-xl border border-[#2a2e28] bg-[#12140f] p-5">
              <div className="flex items-center gap-2">
                <Lock size={13} className="text-[#B3E378]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                  Keeper controls
                </span>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-[#ece8df]">Resurrection</p>
                  <p className="mt-1 text-xs leading-5 text-[#A3A89F]">
                    Only signed-in developers can send prayers to continue as a
                    fork. Off = nobody can.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={openToResurrection}
                  aria-label="Toggle resurrection"
                  className={`mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    openToResurrection ? "bg-[#B3E378]" : "bg-[#2a2e28]"
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-[#0b0d0a] transition-transform ${
                      openToResurrection ? "translate-x-4" : ""
                    }`}
                  />
                </button>
              </div>

              {pendingPrayers.length > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#3a3420] bg-[#1d1a10] p-3 text-xs leading-5 text-[#d6c08a]">
                  <Alert size={13} className="mt-0.5 shrink-0" />
                  <span>
                    {pendingPrayers.length} prayers are waiting. Turning
                    resurrection off keeps them — it just stops new ones.
                  </span>
                </div>
              )}

              <button
                type="button"
                className="mt-3 flex w-full items-center justify-between rounded-lg border border-[#232823] px-3 py-2 text-sm text-[#A3A89F] transition-colors hover:text-[#ece8df]"
              >
                <span className="inline-flex items-center gap-2">
                  <Ghost size={13} />
                  Incoming prayers ({totalPrayers})
                </span>
                <ChevronDown size={13} className="-rotate-90" />
              </button>

              <Button
                variant="amber"
                filled={false}
                className="mt-3 w-full"
                icon={<Trash size={14} />}
                onClick={() => {}}
              >
                Exhume grave
              </Button>
              <p className="mt-2 text-center text-[10px] leading-4 text-[#6E726A]">
                Exhuming permanently deletes this project. All flowers and
                condolences will be returned.
              </p>
            </section>
          ) : openToResurrection ? (
            /* Visitor: grave is open */
            <section className="rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 p-5">
              <div className="flex items-center gap-2">
                <Sparkles size={13} className="text-[#c4b5fd]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c4b5fd]">
                  This grave is open
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#c8ccc4]">
                <span className="text-[#ece8df]">
                  {pendingPrayers[0]?.requester ?? "ghostwriter"}
                </span>{" "}
                would consider taking over {project.name} as a fork. Send a
                prayer with your plan, timeline and message.
              </p>
              <button
                type="button"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/40 py-3 text-sm text-[#c4b5fd] transition-colors hover:bg-[#8B5CF6]/10"
              >
                <Candle size={14} />
                Send a prayer
              </button>
            </section>
          ) : null}

          {/* Repository */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Github size={14} className="text-[#6E726A]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                  Repository
                </span>
              </div>
              {github.repository_url && (
                <a
                  href={github.repository_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#6E726A] transition-colors hover:text-[#ece8df]"
                  aria-label="Open repository"
                >
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            <p className="mt-3 text-sm text-[#B3E378]">
              {github.repo_name ?? "—"}
            </p>
            <p className="mt-1 text-xs leading-5 text-[#A3A89F]">
              {github.description ?? "No description."}
            </p>

            <dl className="mt-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <dt className="flex items-center gap-2 text-[#6E726A]">
                  <Star size={12} />
                  Stars
                </dt>
                <dd className="text-[#ece8df]">{github.stars ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <dt className="flex items-center gap-2 text-[#6E726A]">
                  <Commit size={12} />
                  Last commit
                </dt>
                <dd className="text-[#ece8df]">
                  {formatDate(github.last_commit_date, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <dt className="flex items-center gap-2 text-[#6E726A]">
                  <Calendar size={12} />
                  Created
                </dt>
                <dd className="text-[#ece8df]">
                  {formatDate(github.creation_date, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="flex items-center justify-between text-xs">
                <dt className="flex items-center gap-2 text-[#6E726A]">
                  <Refresh size={12} />
                  Language
                </dt>
                <dd className="flex items-center gap-1.5 text-[#ece8df]">
                  {github.main_language ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B3E378]" />
                      {github.main_language}
                    </>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {/* Buried in */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              Buried in
            </p>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-[#ece8df]">
                  {buriedIn.name ?? "Uncategorized"}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6E726A]">
                  {buriedIn.projects ?? 0} projects
                </p>
              </div>
              <ChevronDown size={13} className="-rotate-90 text-[#6E726A]" />
            </div>
          </section>

          {/* Keeper */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              Keeper
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#232823] bg-[#1d211d] font-mono text-[11px] text-[#ece8df]">
                {author.initials ?? "··"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm text-[#ece8df]">
                  {author.name ?? author.handle ?? "unknown"}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#6E726A]">
                  {author.handle ?? "—"} · {author.graves ?? 0} graves ·{" "}
                  {author.resurrected ?? 0} resurrected
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}