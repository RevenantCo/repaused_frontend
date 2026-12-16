import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import TextArea from "../../../components/TextArea";
import {
  Alert,
  Archive,
  ArrowLeft,
  Calendar,
  Candle,
  Check,
  ChevronDown,
  Commit,
  ExternalLink,
  Flower,
  Ghost,
  Github,
  Lock,
  Pencil,
  Refresh,
  Shovel,
  Sparkles,
  Star,
  Trash,
  User,
  X,
} from "../../../components/icons";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60";

const PRAYER_STATUS_STYLES = {
  pending: "border-[#E9A55B]/30 bg-[#E9A55B]/10 text-[#E9A55B]",
  accepted: "border-[#B3E378]/30 bg-[#B3E378]/10 text-[#B3E378]",
  rejected: "border-[#6E726A]/40 bg-[#1A1D1A] text-[#A3A89F]",
  declined: "border-[#6E726A]/40 bg-[#1A1D1A] text-[#A3A89F]",
};

const HEADING_TONES = {
  green: "border-[#B3E378]/20 bg-[#B3E378]/10 text-[#B3E378]",
  purple: "border-[#8B5CF6]/25 bg-[#8B5CF6]/10 text-[#c4b5fd]",
  amber: "border-[#E9A55B]/25 bg-[#E9A55B]/10 text-[#E9A55B]",
  muted: "border-[#232823] bg-[#12140f] text-[#8E938A]",
};

function formatDate(value, opts) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, opts);
}

function formatRelativeDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function SectionHeading({ icon, title, aside, tone = "green" }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${
            HEADING_TONES[tone] || HEADING_TONES.green
          }`}
        >
          {icon}
        </span>
        <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9AA096]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-10 sm:px-8 sm:py-12">
      <div className="h-4 w-52 animate-pulse rounded-full bg-[#171a17]" />
      <div className="mx-auto w-full max-w-3xl">
        <div className="h-80 w-full animate-pulse rounded-t-[999px] rounded-b-[2rem] border border-[#1c201c] bg-linear-to-b from-[#151814] to-[#0d0f0d]" />
      </div>
      <div className="mx-auto flex flex-wrap justify-center gap-2">
        <div className="h-10 w-36 animate-pulse rounded-xl bg-[#12140f]" />
        <div className="h-10 w-32 animate-pulse rounded-xl bg-[#12140f]" />
        <div className="h-10 w-28 animate-pulse rounded-xl bg-[#12140f]" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="flex flex-col gap-6">
          <div className="h-44 animate-pulse rounded-2xl border border-[#1c201c] bg-[#10130f]" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#1c201c] bg-[#10130f]" />
        </div>
        <div className="flex flex-col gap-6">
          <div className="h-56 animate-pulse rounded-2xl border border-[#1c201c] bg-[#10130f]" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#1c201c] bg-[#10130f]" />
        </div>
      </div>
    </main>
  );
}

function LoadErrorView({ loadError }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full border border-[#3A2E2D] bg-[#191514] text-[#F0C8C3]">
        <Ghost size={26} />
      </span>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
        Grave not found
      </p>
      <h1 className="font-serif text-4xl text-[#ece8df]">
        This grave has vanished
      </h1>
      <p className="max-w-md text-sm leading-6 text-[#A3A89F]">
        {loadError || "Project not found."}
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <Link
          to="/explore"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#B3E378] px-4 py-3 text-sm text-[#0A0B0A] transition-opacity hover:opacity-80 ${FOCUS_RING}`}
        >
          <ArrowLeft size={15} />
          Back to explore
        </Link>
        <Link
          to="/"
          className={`inline-flex cursor-pointer items-center rounded-xl border border-[#363c36] px-4 py-3 text-sm text-[#ece8df] transition-colors hover:border-[#B3E378] hover:text-[#B3E378] ${FOCUS_RING}`}
        >
          Home
        </Link>
      </div>
    </main>
  );
}

export default function ProjectView({
  project,
  graveyard,
  loading,
  loadError,
  readmeExpanded,
  setReadmeExpanded,
  flowerCount,
  flowering,
  hasFlowered,
  flowerMsg,
  handleGiveFlower,
  prayerMessage,
  setPrayerMessage,
  prayerSending,
  prayerFeedback,
  handleSendPrayer,
  isAuthenticated,
  isKeeper,
  openToResurrection,
  author,
  github,
  duration,
  incomingPrayers,
  prayersLoading,
  prayersOpen,
  setPrayersOpen,
  prayerActionId,
  handlePrayerDecision,
  toggleBusy,
  handleToggleResurrection,
  resurrectBusy,
  handleToggleResurrected,
  keeperMsg,
  exhumeOpen,
  setExhumeOpen,
  setExhumeError,
  exhuming,
  exhumeError,
  handleExhume,
  editOpen,
  editForm,
  editErrors,
  editError,
  editSaving,
  openEditor,
  closeEditor,
  handleEditChange,
  handleSaveEdit,
  handleShare,
}) {
  if (loading) return <LoadingSkeleton />;
  if (loadError || !project) return <LoadErrorView loadError={loadError} />;

  const heroTone = project.resurrected
    ? {
        glow: "bg-[#B3E378]/15",
        shell:
          "border-[#445235] bg-linear-to-b from-[#1a2215] via-[#131810] to-[#0b0d0a]",
        pill: "border-[#B3E378]/30 bg-[#B3E378]/10 text-[#B3E378]",
      }
    : openToResurrection
      ? {
          glow: "bg-[#8B5CF6]/15",
          shell:
            "border-[#352f4d] bg-linear-to-b from-[#181523] via-[#111018] to-[#0b0b0f]",
          pill: "border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#c4b5fd]",
        }
      : {
          glow: "bg-[#6E726A]/10",
          shell:
            "border-[#2a2e28] bg-linear-to-b from-[#191c17] via-[#141713] to-[#0e100c]",
          pill: "border-[#363c36] bg-[#12140f] text-[#A3A89F]",
        };

  return (
    <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-7 px-5 py-8 sm:px-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]"
      >
        <Link
          to="/explore"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded transition-colors hover:text-[#B3E378] ${FOCUS_RING}`}
        >
          <ArrowLeft size={12} />
          Explore
        </Link>
        {graveyard?.id && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              to={`/graveyard/${graveyard.id}`}
              className={`max-w-[14rem] cursor-pointer truncate rounded transition-colors hover:text-[#B3E378] ${FOCUS_RING}`}
            >
              {graveyard.title}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="max-w-[16rem] truncate text-[#A3A89F]">
          {project.name}
        </span>
        {isKeeper && (
          <span className="ml-1 rounded-full border border-[#B3E378]/30 bg-[#B3E378]/10 px-2 py-0.5 text-[9px] tracking-[0.08em] text-[#B3E378]">
            You&apos;re the keeper
          </span>
        )}
      </nav>

      {/* Hero / tombstone */}
      <header className="relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-12 h-72 w-[min(44rem,92vw)] -translate-x-1/2 rounded-full blur-3xl ${heroTone.glow}`}
        />
        <div className="relative mx-auto w-full max-w-3xl">
          <div
            className={`relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] border px-6 pb-9 pt-14 text-center shadow-[0_32px_90px_-36px_rgba(0,0,0,0.95)] sm:px-12 sm:pb-11 sm:pt-16 ${heroTone.shell}`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-t-[999px] rounded-b-[1.4rem] border border-white/[0.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-16 top-7 h-px bg-linear-to-r from-transparent via-white/10 to-transparent"
            />

            <div className="relative flex flex-col items-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#7B8077]">
                Here lies
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {project.resurrected && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${heroTone.pill}`}
                  >
                    <Sparkles size={11} />
                    Back from the dead
                  </span>
                )}
                {openToResurrection && !project.resurrected && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${heroTone.pill}`}
                  >
                    <Candle size={11} />
                    Open to resurrection prayers
                  </span>
                )}
                {!project.resurrected && !openToResurrection && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${heroTone.pill}`}
                  >
                    <Ghost size={11} />
                    Resting in peace
                  </span>
                )}
              </div>

              <h1 className="mt-4 max-w-full break-words font-serif text-4xl leading-[1.05] tracking-[-0.02em] text-[#f0ece2] sm:text-6xl">
                {project.name}
              </h1>

              {(project.period || duration) && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-black/20 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B6BAB1]">
                  <Calendar size={11} />
                  {project.period}
                  {project.period && duration ? " · " : ""}
                  {duration}
                </p>
              )}

              {project.epitaph && (
                <blockquote className="mx-auto mt-6 max-w-xl">
                  <p className="font-serif text-xl italic leading-8 text-[#D8DBD2] sm:text-2xl sm:leading-9">
                    &ldquo;{project.epitaph}&rdquo;
                  </p>
                </blockquote>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-center gap-2 border-t border-white/[0.06] pt-5">
                <span className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#2c302b] bg-black/20 px-3 py-1.5 text-[11px] text-[#D3D6CE]">
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#7B8077]">
                    Cause of death
                  </span>
                  <span>{project.cause_of_death || "not recorded"}</span>
                </span>
              </div>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="mx-auto mt-4 h-px w-2/3 bg-linear-to-r from-transparent via-[#2a2e28] to-transparent"
          />
        </div>
      </header>

      {/* Action bar */}
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-2.5">
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#232823] bg-[#0D0F0D]/90 p-1.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur">
          <button
            type="button"
            onClick={handleGiveFlower}
            disabled={flowering}
            className={`group inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all disabled:cursor-wait disabled:opacity-60 ${FOCUS_RING} ${
              hasFlowered
                ? "border-[#B3E378]/40 bg-[#B3E378]/10 text-[#B3E378] hover:bg-[#B3E378]/20"
                : "border-[#232823] bg-[#12140f] text-[#D3D6CE] hover:border-[#B3E378]/40 hover:bg-[#141812] hover:text-[#B3E378]"
            }`}
            aria-label={hasFlowered ? "Flower already left" : "Leave a flower"}
            aria-pressed={hasFlowered}
            title={
              isAuthenticated
                ? hasFlowered
                  ? "You already left a flower"
                  : "Leave a flower"
                : "Sign in to leave a flower"
            }
          >
            <Flower
              size={14}
              className={`transition-transform group-hover:scale-110 ${
                hasFlowered ? "text-[#B3E378]" : "text-[#A3A89F]"
              }`}
            />
            <span className="font-mono text-[11px]">
              {flowerCount}
            </span>
            <span className="hidden sm:inline">
              {flowering
                ? "Leaving..."
                : hasFlowered
                  ? "Flower left"
                  : "Leave a flower"}
            </span>
          </button>

          {openToResurrection && (
            <a
              href="#prayers"
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3.5 py-2 text-xs font-medium text-[#C4B5FD] transition-colors hover:bg-[#8B5CF6]/20 ${FOCUS_RING}`}
            >
              <Candle size={14} />
              {isKeeper ? "View prayers" : "Send a prayer"}
            </a>
          )}

          <button
            type="button"
            onClick={handleShare}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#232823] bg-[#12140f] px-3.5 py-2 text-xs text-[#D3D6CE] transition-colors hover:border-[#363c36] hover:text-[#ece8df] ${FOCUS_RING}`}
          >
            <ExternalLink size={14} />
            Share epitaph
          </button>

          {isKeeper && (
            <>
              <span
                aria-hidden="true"
                className="mx-1 hidden h-7 w-px bg-[#232823] sm:block"
              />
              <button
                type="button"
                onClick={openEditor}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#232823] bg-[#12140f] px-3.5 py-2 text-xs text-[#D3D6CE] transition-colors hover:border-[#B3E378]/40 hover:text-[#B3E378] ${FOCUS_RING}`}
              >
                <Pencil size={14} />
                Edit project
              </button>
              <button
                type="button"
                onClick={handleToggleResurrected}
                disabled={resurrectBusy}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs transition-colors disabled:cursor-wait disabled:opacity-60 ${FOCUS_RING} ${
                  project.resurrected
                    ? "border-[#E9A55B]/40 bg-[#E9A55B]/10 text-[#E9A55B] hover:bg-[#E9A55B]/20"
                    : "border-[#232823] bg-[#12140f] text-[#D3D6CE] hover:border-[#E9A55B]/40 hover:text-[#E9A55B]"
                }`}
              >
                <Sparkles size={14} />
                {resurrectBusy
                  ? "Saving..."
                  : project.resurrected
                    ? "Mark not resurrected"
                    : "Mark back from the dead"}
              </button>
            </>
          )}
        </div>
        {flowerMsg && (
          <p role="status" className="font-mono text-[10px] text-[#A3A89F]">
            {flowerMsg}
          </p>
        )}
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          {/* Obituary */}
          <section className="relative overflow-hidden rounded-2xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-7">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-10 select-none font-serif text-[11rem] leading-none text-[#B3E378]/[0.04]"
            >
              &ldquo;
            </span>
            <div className="relative">
              <SectionHeading
                icon={<Ghost size={14} />}
                title="Obituary"
                tone="green"
              />
              <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-[#D0D4CC]">
                {project.description || "No description provided."}
              </p>
            </div>
          </section>

          {/* README */}
          <section className="overflow-hidden rounded-2xl border border-[#232823] bg-[#0D0F0D]">
            <div className="flex items-center justify-between gap-3 border-b border-[#1c201c] px-5 py-4 sm:px-6">
              <SectionHeading
                icon={<Archive size={14} />}
                title="README.md"
                tone="muted"
              />
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                  github.readme
                    ? "border-[#B3E378]/25 bg-[#B3E378]/10 text-[#B3E378]"
                    : "border-[#232823] bg-[#12140f] text-[#6E726A]"
                }`}
              >
                {github.readme ? "Imported" : "Missing"}
              </span>
            </div>

            {github.readme ? (
              <>
                <div className="relative">
                  <div
                    className={`px-5 py-5 text-sm leading-6 text-[#C8CCC4] [&_a]:text-[#B3E378] [&_a]:underline-offset-2 hover:[&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-[#2a2e28] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-[#A3A89F] [&_code]:rounded [&_code]:bg-[#0b0d0a] [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px] [&_h1]:font-serif [&_h1]:text-3xl [&_h1]:tracking-tight [&_h1]:text-[#ece8df] [&_h2]:mt-6 [&_h2]:border-b [&_h2]:border-[#1c201c] [&_h2]:pb-2 [&_h2]:font-mono [&_h2]:text-[11px] [&_h2]:uppercase [&_h2]:tracking-[0.16em] [&_h2]:text-[#B3E378] [&_h3]:mt-4 [&_h3]:text-[#ece8df] [&_hr]:my-5 [&_hr]:border-[#1c201c] [&_img]:my-3 [&_img]:max-w-full [&_img]:rounded-xl [&_li]:mt-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-[#1c201c] [&_pre]:bg-[#0b0d0a] [&_pre]:p-3.5 [&_pre]:font-mono [&_pre]:text-[11px] [&_pre]:text-[#C8CCC4] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:text-[#ece8df] [&_table]:my-3 [&_table]:w-full [&_table]:text-left [&_td]:border-t [&_td]:border-[#1c201c] [&_td]:px-2 [&_td]:py-2 [&_th]:px-2 [&_th]:py-2 [&_th]:font-mono [&_th]:text-[10px] [&_th]:uppercase [&_th]:tracking-[0.08em] [&_th]:text-[#6E726A] [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 sm:px-6 ${
                      readmeExpanded ? "" : "max-h-96 overflow-hidden"
                    }`}
                  >
                    <ReactMarkdown>{github.readme}</ReactMarkdown>
                  </div>
                  {!readmeExpanded && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-[#0D0F0D] via-[#0D0F0D]/80 to-transparent"
                    />
                  )}
                </div>

                <div className="border-t border-[#1c201c] p-3">
                  <button
                    type="button"
                    onClick={() => setReadmeExpanded((v) => !v)}
                    className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#8E938A] transition-colors hover:bg-[#12140f] hover:text-[#ece8df] ${FOCUS_RING}`}
                  >
                    {readmeExpanded ? "Show less" : "Read full README"}
                    <ChevronDown
                      size={12}
                      className={`transition-transform ${
                        readmeExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <Archive size={20} className="text-[#3E443C]" />
                <p className="text-sm text-[#6E726A]">
                  No README was imported for this project.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right column */}
        <aside className="flex flex-col gap-6" id="prayers">
          {isKeeper ? (
            <section className="rounded-2xl border border-[#2a2e28] bg-[#0D0F0D] p-5">
              <SectionHeading
                icon={<Lock size={14} />}
                title="Keeper controls"
                tone="green"
              />

              <div className="mt-4 rounded-xl border border-[#232823] bg-[#10130f] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#ece8df]">
                      Resurrection
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#A3A89F]">
                      Only signed-in developers can send prayers to continue as
                      a fork. Off = nobody can.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={openToResurrection}
                    aria-label="Toggle resurrection"
                    disabled={toggleBusy}
                    onClick={handleToggleResurrection}
                    className={`mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors disabled:cursor-wait disabled:opacity-60 ${FOCUS_RING} ${
                      openToResurrection ? "bg-[#B3E378]" : "bg-[#2a2e28]"
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-[#0b0d0a] shadow transition-transform ${
                        openToResurrection ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>

              {pendingPrayersCount(incomingPrayers) > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#3a3420] bg-[#1a1710] p-3 text-xs leading-5 text-[#D6C08A]">
                  <Alert size={14} className="mt-0.5 shrink-0" />
                  <span>
                    {pendingPrayersCount(incomingPrayers)} prayer
                    {pendingPrayersCount(incomingPrayers) === 1 ? "" : "s"}{" "}
                    waiting. Turning resurrection off keeps them — it just
                    stops new ones.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPrayersOpen((v) => !v)}
                aria-expanded={prayersOpen}
                className={`mt-3 flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#232823] bg-[#10130f] px-3.5 py-3 text-sm text-[#D3D6CE] transition-colors hover:border-[#8B5CF6]/40 hover:text-[#ece8df] ${FOCUS_RING}`}
              >
                <span className="inline-flex items-center gap-2">
                  <Candle size={14} className="text-[#C4B5FD]" />
                  Incoming prayers
                  <span className="rounded-full border border-[#232823] bg-[#151815] px-1.5 py-0.5 font-mono text-[10px] text-[#A3A89F]">
                    {incomingPrayers.length}
                  </span>
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform ${
                    prayersOpen ? "rotate-180" : "-rotate-90"
                  }`}
                />
              </button>

              {prayersOpen && (
                <div className="mt-3 space-y-2.5">
                  {prayersLoading ? (
                    <div className="space-y-2">
                      <div className="h-16 animate-pulse rounded-xl bg-[#10130f]" />
                      <div className="h-16 animate-pulse rounded-xl bg-[#10130f]" />
                    </div>
                  ) : incomingPrayers.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#232823] px-3 py-4 text-center text-xs text-[#6E726A]">
                      No prayers for this project yet.
                    </p>
                  ) : (
                    incomingPrayers.map((prayer) => {
                      const nickname = prayer.requester?.nickname;
                      const initials = nickname
                        ? nickname.slice(0, 2).toUpperCase()
                        : "??";
                      const busy = String(prayerActionId) === String(prayer.id);

                      return (
                        <div
                          key={prayer.id}
                          className="rounded-xl border border-[#232823] bg-[#0f120f] p-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#2a2e28] bg-[#171a17] font-mono text-[10px] text-[#B3E378]">
                                {initials}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs text-[#ece8df]">
                                  @{nickname || "unknown"}
                                </p>
                                <p className="mt-0.5 font-mono text-[10px] text-[#6E726A]">
                                  {formatRelativeDate(prayer.created_at)}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                                PRAYER_STATUS_STYLES[prayer.status] ||
                                PRAYER_STATUS_STYLES.pending
                              }`}
                            >
                              {prayer.status}
                            </span>
                          </div>

                          {prayer.message && (
                            <p className="mt-2.5 rounded-lg border border-[#1c201c] bg-black/20 px-2.5 py-2 text-xs italic leading-5 text-[#B3B7AE]">
                              &ldquo;{prayer.message}&rdquo;
                            </p>
                          )}

                          {prayer.status === "pending" && (
                            <div className="mt-3 flex gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handlePrayerDecision(prayer.id, "accepted")
                                }
                                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#B3E378]/30 bg-[#B3E378]/10 px-2.5 py-1.5 text-[11px] text-[#B3E378] transition-colors hover:bg-[#B3E378]/20 disabled:cursor-wait disabled:opacity-60 ${FOCUS_RING}`}
                              >
                                <Check size={12} />
                                {busy ? "Saving..." : "Accept"}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handlePrayerDecision(prayer.id, "rejected")
                                }
                                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#3A2E2D] bg-[#191514] px-2.5 py-1.5 text-[11px] text-[#E8CFCB] transition-colors hover:border-[#B96B66]/50 disabled:cursor-wait disabled:opacity-60 ${FOCUS_RING}`}
                              >
                                <X size={12} />
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {keeperMsg.text && (
                <p
                  role={keeperMsg.type === "error" ? "alert" : "status"}
                  className={`mt-3 rounded-xl border px-3 py-2 text-xs leading-5 ${
                    keeperMsg.type === "error"
                      ? "border-[#3A2E2D] bg-[#191514] text-[#F0C8C3]"
                      : "border-[#B3E378]/25 bg-[#B3E378]/5 text-[#B3E378]"
                  }`}
                >
                  {keeperMsg.text}
                </p>
              )}

              <div className="mt-5 border-t border-[#1c201c] pt-4">
                {!exhumeOpen ? (
                  <>
                    <Button
                      variant="amber"
                      filled={false}
                      className={`w-full ${FOCUS_RING}`}
                      icon={<Trash size={14} />}
                      onClick={() => {
                        setExhumeOpen(true);
                      }}
                    >
                      Exhume grave
                    </Button>
                    <p className="mt-2 text-center text-[10px] leading-4 text-[#6E726A]">
                      Deletes this project and its flowers and prayers
                      permanently.
                    </p>
                  </>
                ) : (
                  <div className="rounded-xl border border-[#5C2A2A] bg-[#1A1212] p-3.5">
                    <p className="text-xs leading-5 text-[#F0C8C3]">
                      Exhume{" "}
                      <span className="text-[#ece8df]">{project.name}</span>?
                      This permanently deletes the project, its flowers, and
                      its prayers. This cannot be undone.
                    </p>
                    {exhumeError && (
                      <p role="alert" className="mt-2 text-xs text-[#F0C8C3]">
                        {exhumeError}
                      </p>
                    )}
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <Button
                        variant="amber"
                        filled
                        className={`flex-1 py-2 text-sm ${FOCUS_RING}`}
                        icon={<Trash size={14} />}
                        disabled={exhuming}
                        onClick={handleExhume}
                      >
                        {exhuming ? "Exhuming..." : "Exhume permanently"}
                      </Button>
                      <Button
                        filled={false}
                        className={`flex-1 py-2 text-sm ${FOCUS_RING}`}
                        disabled={exhuming}
                        onClick={() => {
                          setExhumeOpen(false);
                          setExhumeError("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          ) : openToResurrection ? (
            <section className="overflow-hidden rounded-2xl border border-[#8B5CF6]/25 bg-linear-to-b from-[#141021] to-[#0D0F0D] p-5">
              <SectionHeading
                icon={<Sparkles size={14} />}
                title="Open to resurrection"
                tone="purple"
                aside={
                  <span className="rounded-full border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#C4B5FD]">
                    Prayers welcome
                  </span>
                }
              />
              <p className="mt-4 text-sm leading-6 text-[#C8CCC4]">
                The keeper is open to resurrection prayers for{" "}
                <span className="text-[#ece8df]">{project.name}</span>. Send a
                short message with your plan.
              </p>

              {!isAuthenticated ? (
                <div className="mt-4 space-y-3">
                  <p className="text-xs leading-5 text-[#A3A89F]">
                    Sign in to send a prayer to the keeper.
                  </p>
                  <Link
                    to="/signin"
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-4 py-3 text-sm text-[#C4B5FD] transition-colors hover:bg-[#8B5CF6]/20 ${FOCUS_RING}`}
                  >
                    <Candle size={15} />
                    Sign in to pray
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSendPrayer} className="mt-4 space-y-3">
                  <label className="block">
                    <span className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E938A]">
                      <span>Your prayer (optional)</span>
                      <span className="text-[#6E726A]">
                        {prayerMessage.length}/500
                      </span>
                    </span>
                    <textarea
                      value={prayerMessage}
                      onChange={(e) => setPrayerMessage(e.target.value)}
                      maxLength={500}
                      rows={4}
                      placeholder="What would you build? How would you keep it alive?"
                      className="w-full rounded-xl border border-[#3A304A] bg-[#120F16] px-3.5 py-3 text-sm leading-6 text-[#ece8df] placeholder:text-[#5F655E] outline-none transition-colors focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={prayerSending}
                    className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/50 bg-[#8B5CF6]/15 py-3 text-sm text-[#DDD3FF] transition-colors hover:bg-[#8B5CF6]/25 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/60`}
                  >
                    <Candle size={15} />
                    {prayerSending ? "Sending..." : "Send a prayer"}
                  </button>
                </form>
              )}

              {prayerFeedback.text && (
                <p
                  role={prayerFeedback.type === "error" ? "alert" : "status"}
                  className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-5 ${
                    prayerFeedback.type === "error"
                      ? "border-[#3A2E2D] bg-[#191514] text-[#F0C8C3]"
                      : "border-[#B3E378]/25 bg-[#B3E378]/5 text-[#B3E378]"
                  }`}
                >
                  {prayerFeedback.type === "error" ? (
                    <Alert size={13} className="mt-0.5 shrink-0" />
                  ) : (
                    <Check size={13} className="mt-0.5 shrink-0" />
                  )}
                  <span>{prayerFeedback.text}</span>
                </p>
              )}
            </section>
          ) : (
            <section className="rounded-2xl border border-[#232823] bg-[#0D0F0D] p-5">
              <SectionHeading
                icon={<Lock size={14} />}
                title="Resurrection closed"
                tone="muted"
              />
              <p className="mt-4 text-sm leading-6 text-[#A3A89F]">
                The keeper is not accepting resurrection prayers for this
                project right now.
              </p>
            </section>
          )}

          {/* Repository */}
          <section className="rounded-2xl border border-[#232823] bg-[#0D0F0D] p-5">
            <SectionHeading
              icon={<Github size={14} />}
              title="Repository"
              tone="muted"
              aside={
                github.repository_url ? (
                  <a
                    href={github.repository_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open repository on GitHub"
                    className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-[#232823] text-[#8E938A] transition-colors hover:border-[#B3E378]/40 hover:text-[#B3E378] ${FOCUS_RING}`}
                  >
                    <ExternalLink size={13} />
                  </a>
                ) : null
              }
            />

            {github.repository_url ? (
              <a
                href={github.repository_url}
                target="_blank"
                rel="noreferrer"
                className={`mt-4 inline-flex max-w-full cursor-pointer items-center gap-1.5 break-all text-sm font-medium text-[#B3E378] underline-offset-4 transition-colors hover:text-[#D0F0A5] hover:underline ${FOCUS_RING}`}
              >
                {github.repo_name || github.repository_url}
                <ExternalLink size={12} className="shrink-0" />
              </a>
            ) : (
              <p className="mt-4 break-all text-sm font-medium text-[#B3E378]">
                {github.repo_name || "—"}
              </p>
            )}
            <p className="mt-1.5 text-xs leading-5 text-[#A3A89F]">
              {github.description || "No repository description."}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[#1c201c] bg-[#10130f] p-3">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#6E726A]">
                  <Star size={11} />
                  Stars
                </dt>
                <dd className="mt-1 font-serif text-2xl text-[#ece8df]">
                  {github.stars ?? "—"}
                </dd>
              </div>
              <div className="rounded-xl border border-[#1c201c] bg-[#10130f] p-3">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#6E726A]">
                  <Commit size={11} />
                  Commits
                </dt>
                <dd className="mt-1 font-serif text-2xl text-[#ece8df]">
                  {github.commits ?? "—"}
                </dd>
              </div>
              <div className="rounded-xl border border-[#1c201c] bg-[#10130f] p-3">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#6E726A]">
                  <Commit size={11} />
                  Last commit
                </dt>
                <dd className="mt-1 text-xs leading-5 text-[#ece8df]">
                  {formatDate(github.last_commit_date, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="rounded-xl border border-[#1c201c] bg-[#10130f] p-3">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#6E726A]">
                  <Calendar size={11} />
                  Created
                </dt>
                <dd className="mt-1 text-xs leading-5 text-[#ece8df]">
                  {formatDate(github.creation_date, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-xl border border-[#1c201c] bg-[#10130f] px-3 py-2.5">
                <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#6E726A]">
                  <Refresh size={11} />
                  Language
                </dt>
                <dd className="flex items-center gap-1.5 text-xs text-[#ece8df]">
                  {github.main_language ? (
                    <>
                      <span className="size-1.5 rounded-full bg-[#B3E378]" />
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
          <section className="rounded-2xl border border-[#232823] bg-[#0D0F0D] p-5">
            <SectionHeading
              icon={<Shovel size={14} />}
              title="Buried in"
              tone="green"
            />
            {graveyard?.id ? (
              <Link
                to={`/graveyard/${graveyard.id}`}
                className={`mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#1c201c] bg-[#10130f] px-3.5 py-3 transition-all hover:border-[#B3E378]/40 hover:bg-[#12160f] ${FOCUS_RING}`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-[#ece8df]">
                    {graveyard.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#6E726A]">
                    {graveyard.projectCount} project
                    {graveyard.projectCount === 1 ? "" : "s"}
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className="-rotate-90 shrink-0 text-[#6E726A]"
                />
              </Link>
            ) : (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-[#1c201c] bg-[#10130f] px-3.5 py-3">
                <div>
                  <p className="text-sm text-[#A3A89F]">
                    {project.graveyardId
                      ? "Loading graveyard..."
                      : "Unknown graveyard"}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#6E726A]">
                    —
                  </p>
                </div>
                <ChevronDown
                  size={14}
                  className="-rotate-90 shrink-0 text-[#6E726A]"
                />
              </div>
            )}
          </section>

          {/* Keeper */}
          <section className="rounded-2xl border border-[#232823] bg-[#0D0F0D] p-5">
            <SectionHeading
              icon={<User size={14} />}
              title="Keeper"
              tone="green"
            />
            <div className="mt-4 flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#B3E378]/25 bg-[#151a13] font-mono text-sm text-[#B3E378] ring-4 ring-[#B3E378]/5">
                {author.initials || "··"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#ece8df]">
                  {author.handle ? `@${author.handle}` : "Unknown keeper"}
                </p>
                <p className="mt-0.5 truncate text-xs text-[#A3A89F]">
                  {author.name || author.handle || "—"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#10130f] px-2.5 py-1 font-mono text-[10px] text-[#A3A89F]">
                <Shovel size={10} className="text-[#6E726A]" />
                {author.graves_count} grave
                {author.graves_count === 1 ? "" : "s"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#10130f] px-2.5 py-1 font-mono text-[10px] text-[#A3A89F]">
                <Sparkles size={10} className="text-[#6E726A]" />
                {author.resurrected_count} resurrected
              </span>
            </div>
          </section>
        </aside>
      </div>

      {/* Edit project dialog (keeper only) */}
      {isKeeper && editOpen && editForm && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 py-10 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-project-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
        >
          <form
            onSubmit={handleSaveEdit}
            noValidate
            className="flex w-full max-w-2xl flex-col gap-6 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#B3E378]/20 bg-[#B3E378]/10 text-[#B3E378]">
                  <Pencil size={16} />
                </span>
                <div>
                  <h2
                    id="edit-project-title"
                    className="font-serif text-2xl text-[#ece8df]"
                  >
                    Edit project
                  </h2>
                  <p className="mt-1 text-xs text-[#6E726A]">
                    Fix the tombstone, obituary, or imported GitHub details.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                disabled={editSaving}
                className={`cursor-pointer rounded-lg border border-[#232823] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E726A] transition-colors hover:border-[#363c36] hover:text-[#ece8df] disabled:cursor-default disabled:opacity-60 ${FOCUS_RING}`}
              >
                Close
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#B85C55]/40 bg-[#B85C55]/10 px-3.5 py-3 text-sm text-[#f0c8c3]"
              >
                <Alert size={16} className="mt-0.5 shrink-0 text-[#E9A55B]" />
                <span>{editError}</span>
              </div>
            )}

            <section className="flex flex-col gap-5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                The deceased
              </h3>
              <Input
                id="edit-name"
                name="name"
                label="Project name"
                icon={Ghost}
                value={editForm.name}
                onChange={handleEditChange}
                error={editErrors.name}
                required
                disabled={editSaving}
              />
              <TextArea
                id="edit-cause-of-death"
                name="cause_of_death"
                label="Cause of death"
                rows={2}
                value={editForm.cause_of_death}
                onChange={handleEditChange}
                placeholder="Feature creep, burnout, life..."
                error={editErrors.cause_of_death}
                disabled={editSaving}
              />
            </section>

            <section className="flex flex-col gap-5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                The obituary
              </h3>
              <TextArea
                id="edit-epitaph"
                name="epitaph"
                label="Epitaph"
                rows={2}
                value={editForm.epitaph}
                onChange={handleEditChange}
                error={editErrors.epitaph}
                required
                disabled={editSaving}
              />
              <TextArea
                id="edit-description"
                name="description"
                label="Description"
                rows={5}
                value={editForm.description}
                onChange={handleEditChange}
                error={editErrors.description}
                required
                disabled={editSaving}
              />
            </section>

            <section className="flex flex-col gap-5">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                Repository
              </h3>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="edit-repo-name"
                  name="repo_name"
                  label="Repository name"
                  icon={Github}
                  value={editForm.repo_name}
                  onChange={handleEditChange}
                  error={editErrors.repo_name}
                  disabled={editSaving}
                />
                <Input
                  id="edit-repo-url"
                  name="repository_url"
                  label="Repository URL"
                  type="url"
                  value={editForm.repository_url}
                  onChange={handleEditChange}
                  placeholder="https://github.com/you/your-repo"
                  error={editErrors.repository_url}
                  disabled={editSaving}
                />
              </div>
              <TextArea
                id="edit-github-description"
                name="github_description"
                label="Repository description"
                rows={2}
                value={editForm.github_description}
                onChange={handleEditChange}
                error={editErrors.github_description}
                disabled={editSaving}
              />
              <div className="grid gap-5 sm:grid-cols-3">
                <Input
                  id="edit-main-language"
                  name="main_language"
                  label="Main language"
                  value={editForm.main_language}
                  onChange={handleEditChange}
                  error={editErrors.main_language}
                  disabled={editSaving}
                />
                <Input
                  id="edit-stars"
                  name="stars"
                  label="Stars"
                  type="number"
                  icon={Star}
                  min="0"
                  step="1"
                  value={editForm.stars}
                  onChange={handleEditChange}
                  error={editErrors.stars}
                  disabled={editSaving}
                />
                <Input
                  id="edit-commits"
                  name="commits"
                  label="Commits"
                  type="number"
                  icon={Commit}
                  min="0"
                  step="1"
                  value={editForm.commits}
                  onChange={handleEditChange}
                  error={editErrors.commits}
                  disabled={editSaving}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="edit-creation-date"
                  name="creation_date"
                  label="Repository created"
                  type="date"
                  icon={Calendar}
                  value={editForm.creation_date}
                  onChange={handleEditChange}
                  error={editErrors.creation_date}
                  disabled={editSaving}
                />
                <Input
                  id="edit-last-commit-date"
                  name="last_commit_date"
                  label="Last commit"
                  type="date"
                  icon={Calendar}
                  value={editForm.last_commit_date}
                  onChange={handleEditChange}
                  error={editErrors.last_commit_date}
                  disabled={editSaving}
                />
              </div>
              <TextArea
                id="edit-readme"
                name="readme"
                label="README"
                rows={8}
                value={editForm.readme}
                onChange={handleEditChange}
                placeholder="Paste or import the repository README..."
                className="font-mono text-xs"
                error={editErrors.readme}
                disabled={editSaving}
              />
            </section>

            <div className="flex flex-col gap-3 border-t border-[#1c201c] pt-4 sm:flex-row sm:justify-end">
              <Button
                filled={false}
                className={FOCUS_RING}
                onClick={closeEditor}
                disabled={editSaving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                icon={<Check size={15} />}
                className={FOCUS_RING}
                disabled={editSaving}
              >
                {editSaving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function pendingPrayersCount(prayers) {
  return prayers.filter((prayer) => prayer.status === "pending").length;
}
