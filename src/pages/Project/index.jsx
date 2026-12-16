import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import TextArea from "../../../components/TextArea";
import {
  Alert,
  Archive,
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
  Sparkles,
  Star,
  Trash,
} from "../../../components/icons";
import {
  createPrayer,
  decidePrayer,
  deleteProject,
  getGraveyardById,
  getProjectById,
  getProjectPrayers,
  giveProjectFlower,
  updateProject,
} from "../../../services";
import { useAuth } from "../../context/authContext";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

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

/** Compute a human duration between two ISO-ish dates. */
function computeDuration(startValue, endValue) {
  if (!startValue || !endValue) return "";
  const start = new Date(startValue);
  const end = new Date(endValue);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
  let months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth());
  if (end.getDate() < start.getDate()) months -= 1;
  if (months < 0) months = 0;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const y = years > 0 ? `${years} year${years === 1 ? "" : "s"}` : "";
  const m = rem > 0 ? `${rem} month${rem === 1 ? "" : "s"}` : "";
  return [y, m].filter(Boolean).join(", ") || "Less than a month";
}

function normalizeProject(data) {
  if (!data) return null;
  const graveyardRef = data.graveyard ?? data.graveyard_id ?? null;
  return {
    id: data.id ?? data._id ?? null,
    name: data.name ?? "Untitled project",
    epitaph: data.epitaph ?? "",
    description: data.description ?? "",
    cause_of_death: data.cause_of_death ?? "",
    period: data.period ?? "",
    resurrected: Boolean(data.resurrected),
    flowers: data.flower_count ?? data.flowers ?? 0,
    viewer_has_flowered: Boolean(data.viewer_has_flowered),
    resurrection_enabled: !!data.resurrection_enabled,
    graveyardId:
      graveyardRef && typeof graveyardRef === "object"
        ? (graveyardRef.id ?? null)
        : graveyardRef,
    author: {
      initials: data.author?.initials ?? "··",
      handle: data.author?.handle ?? "",
      name: data.author?.name ?? "",
      graves_count: data.author?.graves_count ?? 0,
      resurrected_count: data.author?.resurrected_count ?? 0,
    },
    github: {
      repository_url: data.github?.repository_url ?? "",
      repo_name: data.github?.repo_name ?? "",
      readme: data.github?.readme ?? "",
      description: data.github?.description ?? "",
      stars: data.github?.stars ?? 0,
      commits: data.github?.commits ?? null,
      main_language: data.github?.main_language ?? "",
      last_commit_date: data.github?.last_commit_date ?? null,
      creation_date: data.github?.creation_date ?? null,
    },
  };
}

/** Format an ISO date as the YYYY-MM-DD value an <input type="date"> expects. */
function toDateInputValue(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${d.getUTCFullYear()}-${month}-${day}`;
}

const PRAYER_STATUS_STYLES = {
  pending: "border-[#E9A55B]/30 bg-[#E9A55B]/10 text-[#E9A55B]",
  accepted: "border-[#B3E378]/30 bg-[#B3E378]/10 text-[#B3E378]",
  rejected: "border-[#6E726A]/40 bg-[#1A1D1A] text-[#A3A89F]",
  declined: "border-[#6E726A]/40 bg-[#1A1D1A] text-[#A3A89F]",
};

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Project() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();

  const [project, setProject] = useState(null);
  const [graveyard, setGraveyard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [readmeExpanded, setReadmeExpanded] = useState(false);

  // Flower state
  const [flowerCount, setFlowerCount] = useState(0);
  const [flowering, setFlowering] = useState(false);
  const [hasFlowered, setHasFlowered] = useState(false);
  const [flowerMsg, setFlowerMsg] = useState("");

  // Prayer (visitor) state
  const [prayerMessage, setPrayerMessage] = useState("");
  const [prayerSending, setPrayerSending] = useState(false);
  const [prayerFeedback, setPrayerFeedback] = useState({ type: "", text: "" });

  // Keeper state
  const [incomingPrayers, setIncomingPrayers] = useState([]);
  const [prayersLoading, setPrayersLoading] = useState(false);
  const [prayersOpen, setPrayersOpen] = useState(false);
  const [prayerActionId, setPrayerActionId] = useState(null);
  const [toggleBusy, setToggleBusy] = useState(false);
  const [resurrectBusy, setResurrectBusy] = useState(false);
  const [keeperMsg, setKeeperMsg] = useState({ type: "", text: "" });

  // Edit form state
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editErrors, setEditErrors] = useState({});
  const [editError, setEditError] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  // Exhume (delete) state
  const [exhumeOpen, setExhumeOpen] = useState(false);
  const [exhuming, setExhuming] = useState(false);
  const [exhumeError, setExhumeError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    setProject(null);
    setGraveyard(null);
    setIncomingPrayers([]);
    setEditOpen(false);

    getProjectById(id)
      .then(async (body) => {
        if (cancelled) return;
        const normalized = normalizeProject(body?.data);
        if (!normalized) {
          setLoadError("Project not found.");
          return;
        }
        setProject(normalized);
        setFlowerCount(normalized.flowers);
        setHasFlowered(normalized.viewer_has_flowered);

        // The API embeds the graveyard summary; fall back to fetching it when
        // an older backend only returns the id.
        const embedded = body?.data?.graveyard;
        if (embedded && typeof embedded === "object" && embedded.id) {
          setGraveyard({
            id: embedded.id,
            title: embedded.title ?? "Graveyard",
            projectCount: embedded.project_count ?? 0,
          });
          return;
        }

        const gid = normalized.graveyardId;
        if (gid) {
          try {
            const g = await getGraveyardById(gid);
            if (!cancelled && g?.data) {
              setGraveyard({
                id: gid,
                title: g.data.title ?? "Graveyard",
                description: g.data.description ?? "",
                projectCount: Array.isArray(g.data.projects)
                  ? g.data.projects.length
                  : 0,
              });
            }
          } catch {
            // non-fatal: breadcrumb falls back gracefully
          }
        }
      })
      .catch((err) => {
        if (!cancelled)
          setLoadError(err?.message || "Could not load this project.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const github = project?.github ?? {};
  const author = project?.author ?? {};
  const isKeeper = Boolean(
    isAuthenticated &&
    user?.nickname &&
    author.handle &&
    user.nickname === author.handle,
  );
  const openToResurrection = Boolean(project?.resurrection_enabled);

  // Load incoming prayers for the keeper (dedicated endpoint, not the dashboard).
  useEffect(() => {
    let cancelled = false;
    if (!isKeeper || !token || !project?.id) return;

    setPrayersLoading(true);
    getProjectPrayers(token, project.id)
      .then((body) => {
        if (cancelled) return;
        setIncomingPrayers(Array.isArray(body?.data) ? body.data : []);
      })
      .catch(() => {
        if (!cancelled) setIncomingPrayers([]);
      })
      .finally(() => {
        if (!cancelled) setPrayersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isKeeper, token, project?.id]);

  const pendingPrayers = useMemo(
    () => incomingPrayers.filter((p) => p.status === "pending"),
    [incomingPrayers],
  );

  const duration = useMemo(() => {
    if (!project) return "";
    return computeDuration(github.creation_date, github.last_commit_date);
  }, [project, github.creation_date, github.last_commit_date]);

  async function handleGiveFlower() {
    const projectId = id ?? project?.id;
    if (!projectId) return;
    if (!isAuthenticated || !token) {
      setFlowerMsg("Sign in to leave a flower.");
      return;
    }
    setFlowering(true);
    setFlowerMsg("");
    try {
      const res = await giveProjectFlower(token, projectId);
      const nextCount = res?.data?.flower_count;
      if (typeof nextCount === "number") setFlowerCount(nextCount);
      const alreadyGiven = Boolean(res?.data?.already_given);
      setHasFlowered(true);
      setFlowerMsg(
        alreadyGiven
          ? "You already left a flower here."
          : "Flower left. 🥀",
      );
    } catch (err) {
      const msg =
        err?.status === 404
          ? "Flower endpoint not found on the backend. Make sure the backend is running the latest code (POST /api/projects/:id/flowers) and restart it."
          : err?.message || "Could not leave a flower.";
      setFlowerMsg(msg);
    } finally {
      setFlowering(false);
    }
  }

  async function handleSendPrayer(e) {
    e.preventDefault();
    const projectId = project?.id ?? id;
    if (!projectId) return;
    if (!isAuthenticated || !token) {
      setPrayerFeedback({ type: "error", text: "Sign in to send a prayer." });
      return;
    }
    setPrayerSending(true);
    setPrayerFeedback({ type: "", text: "" });
    try {
      await createPrayer(token, projectId, { message: prayerMessage.trim() });
      setPrayerFeedback({
        type: "success",
        text: "Your prayer was sent to the keeper.",
      });
      setPrayerMessage("");
    } catch (err) {
      const msg =
        err?.status === 404
          ? "Prayer endpoint not available on the backend (missing POST /api/projects/:id/prayers)."
          : err?.message || "Could not send prayer.";
      setPrayerFeedback({ type: "error", text: msg });
    } finally {
      setPrayerSending(false);
    }
  }

  async function handleToggleResurrection() {
    if (!project?.id || !token) return;
    const next = !project.resurrection_enabled;
    setToggleBusy(true);
    setKeeperMsg({ type: "", text: "" });
    try {
      await updateProject(token, project.id, { resurrection_enabled: next });
      setProject((prev) =>
        prev ? { ...prev, resurrection_enabled: next } : prev,
      );
      setKeeperMsg({
        type: "success",
        text: next
          ? "Resurrection is now open."
          : "Resurrection is now closed.",
      });
    } catch (err) {
      setKeeperMsg({
        type: "error",
        text: err?.message || "Could not update resurrection setting.",
      });
    } finally {
      setToggleBusy(false);
    }
  }

  async function handlePrayerDecision(prayerId, action) {
    if (!token) return;
    setPrayerActionId(prayerId);
    setKeeperMsg({ type: "", text: "" });
    try {
      const res = await decidePrayer(token, prayerId, action);
      const updated = res?.data;
      setIncomingPrayers((prev) =>
        prev.map((p) =>
          String(p.id) === String(prayerId)
            ? {
                ...p,
                status: updated?.status ?? action,
                decided_at: updated?.decided_at ?? p.decided_at,
              }
            : p,
        ),
      );
      setKeeperMsg({
        type: "success",
        text: action === "accepted" ? "Prayer accepted." : "Prayer rejected.",
      });
    } catch (err) {
      setKeeperMsg({
        type: "error",
        text: err?.message || "Could not update prayer.",
      });
    } finally {
      setPrayerActionId(null);
    }
  }

  // Merge an updated project payload into state. The PATCH response does not
  // include the keeper's aggregate stats or the graveyard summary, so keep the
  // values already on screen when they are missing.
  function applyUpdatedProject(updated) {
    const next = normalizeProject(updated);
    if (!next) return;
    setProject((prev) =>
      prev
        ? {
            ...prev,
            ...next,
            graveyardId: next.graveyardId ?? prev.graveyardId,
            viewer_has_flowered:
              next.viewer_has_flowered || prev.viewer_has_flowered,
            author: {
              ...next.author,
              name: next.author.name || prev.author.name,
              graves_count: next.author.graves_count || prev.author.graves_count,
              resurrected_count:
                next.author.resurrected_count || prev.author.resurrected_count,
            },
          }
        : next,
    );
  }

  function openEditor() {
    if (!project) return;
    setEditForm({
      name: project.name,
      epitaph: project.epitaph,
      description: project.description,
      cause_of_death: project.cause_of_death,
      repository_url: github.repository_url,
      repo_name: github.repo_name,
      main_language: github.main_language,
      github_description: github.description,
      readme: github.readme,
      stars: github.stars ?? "",
      commits: github.commits ?? "",
      creation_date: toDateInputValue(github.creation_date),
      last_commit_date: toDateInputValue(github.last_commit_date),
    });
    setEditErrors({});
    setEditError("");
    setEditOpen(true);
  }

  function handleEditChange(event) {
    const { name, value } = event.target;
    setEditForm((prev) => (prev ? { ...prev, [name]: value } : prev));
    setEditErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function closeEditor() {
    if (editSaving) return;
    setEditOpen(false);
    setEditErrors({});
    setEditError("");
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!project?.id || !token || !editForm) return;

    const fields = {};
    const name = editForm.name.trim();
    const epitaph = editForm.epitaph.trim();
    const description = editForm.description.trim();

    if (!name) fields.name = "Name is required";
    if (!epitaph) fields.epitaph = "Epitaph is required";
    if (!description) fields.description = "Description is required";

    const stars = editForm.stars === "" ? 0 : Number(editForm.stars);
    if (!Number.isInteger(stars) || stars < 0) {
      fields.stars = "Stars must be a non-negative whole number";
    }

    const commits =
      editForm.commits === "" ? null : Number(editForm.commits);
    if (
      commits !== null &&
      (!Number.isInteger(commits) || commits < 0)
    ) {
      fields.commits = "Commits must be a non-negative whole number";
    }

    setEditErrors(fields);
    if (Object.keys(fields).length) return;

    setEditSaving(true);
    setEditError("");
    try {
      const res = await updateProject(token, project.id, {
        name,
        epitaph,
        description,
        cause_of_death: editForm.cause_of_death.trim(),
        github: {
          repository_url: editForm.repository_url.trim(),
          repo_name: editForm.repo_name.trim(),
          readme: editForm.readme,
          description: editForm.github_description.trim(),
          main_language: editForm.main_language.trim(),
          stars,
          commits,
          creation_date: editForm.creation_date || null,
          last_commit_date: editForm.last_commit_date || null,
        },
      });
      applyUpdatedProject(res?.data);
      setEditOpen(false);
      setKeeperMsg({ type: "success", text: "Project updated." });
    } catch (err) {
      const apiFields = err?.fields || {};
      const mapped = {};
      for (const [key, message] of Object.entries(apiFields)) {
        const field = key.startsWith("github.") ? key.slice(7) : key;
        mapped[
          field === "description" && key.startsWith("github.")
            ? "github_description"
            : field
        ] = message;
      }
      setEditErrors(mapped);
      setEditError(err?.message || "Could not update this project.");
    } finally {
      setEditSaving(false);
    }
  }

  async function handleToggleResurrected() {
    if (!project?.id || !token) return;
    const next = !project.resurrected;
    setResurrectBusy(true);
    setKeeperMsg({ type: "", text: "" });
    try {
      const res = await updateProject(token, project.id, { resurrected: next });
      applyUpdatedProject(res?.data);
      setProject((prev) =>
        prev ? { ...prev, resurrected: next } : prev,
      );
      setKeeperMsg({
        type: "success",
        text: next
          ? "Marked as resurrected."
          : "Marked as not resurrected.",
      });
    } catch (err) {
      setKeeperMsg({
        type: "error",
        text: err?.message || "Could not update the resurrection status.",
      });
    } finally {
      setResurrectBusy(false);
    }
  }

  async function handleExhume() {
    if (!project?.id || !token) return;
    setExhuming(true);
    setExhumeError("");
    try {
      await deleteProject(token, project.id);
      const target = graveyard?.id ? `/graveyard/${graveyard.id}` : "/explore";
      navigate(target, { replace: true });
    } catch (err) {
      setExhumeError(err?.message || "Could not exhume this grave.");
      setExhuming(false);
    }
  }

  async function handleShare() {
    const url = window.location.href;
    const title = project?.name ? `${project.name} — RePaused` : "RePaused";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      // fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(url);
      setFlowerMsg("Link copied to clipboard.");
    } catch {
      setFlowerMsg("Could not copy link.");
    }
  }

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-10">
        <div className="h-4 w-40 animate-pulse rounded bg-[#1A1D1A]" />
        <div className="mx-auto h-72 w-full max-w-2xl animate-pulse rounded-t-[999px] border border-[#232823] bg-[#12140f]" />
        <div className="h-24 animate-pulse rounded-xl border border-[#232823] bg-[#12140f]" />
      </main>
    );
  }

  if (loadError || !project) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-10">
        <nav className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
          <Link
            to="/explore"
            className="transition-colors hover:text-[#B3E378]"
          >
            Explore
          </Link>
        </nav>
        <div className="rounded-xl border border-[#5C2A2A] bg-[#1A1212] p-6 text-sm text-[#F0C8C3]">
          {loadError || "Project not found."}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
        {graveyard?.id ? (
          <Link
            to={`/graveyard/${graveyard.id}`}
            className="transition-colors hover:text-[#B3E378]"
          >
            {graveyard.title}
          </Link>
        ) : (
          <Link
            to="/explore"
            className="transition-colors hover:text-[#B3E378]"
          >
            Explore
          </Link>
        )}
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
          className="pointer-events-none absolute left-1/2 top-1/2 h-90 w-160 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        />
        <div className="relative w-full max-w-2xl rounded-t-[999px] border border-[#2a2e28] bg-linear-to-b from-[#191c17] via-[#141713] to-[#0e100c] px-6 pb-8 pt-14 text-center">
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
            <span className="text-[#6E726A]">
              Cause of death:{" "}
              <span className="text-[#A3A89F]">
                {project.cause_of_death || "not recorded"}
              </span>
            </span>
            {openToResurrection && (
              <span className="inline-flex items-center gap-1 text-[#B3E378]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B3E378]" />
                Open to resurrection
              </span>
            )}
            {project.resurrected && (
              <span className="inline-flex items-center gap-1 text-[#E9A55B]">
                <Sparkles size={10} />
                Resurrected
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Action bar */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleGiveFlower}
            disabled={flowering}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors disabled:opacity-60 ${
              hasFlowered
                ? "border-[#B3E378]/40 bg-[#B3E378]/10 text-[#B3E378] hover:bg-[#B3E378]/20"
                : "border-[#232823] bg-[#12140f] text-[#A3A89F] hover:border-[#B3E378]/40 hover:text-[#B3E378]"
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
            <Flower size={12} className="text-[#B3E378]" />
            <span className="font-mono text-[11px] text-[#ece8df]">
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
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3 py-1.5 text-xs font-medium text-[#c4b5fd] transition-colors hover:bg-[#8B5CF6]/20"
            >
              <Candle size={12} />
              {isKeeper ? "View prayers" : "Send a prayer"}
            </a>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#12140f] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:text-[#ece8df]"
          >
            <ExternalLink size={12} />
            Share epitaph
          </button>

          {isKeeper && (
            <>
              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#232823] bg-[#12140f] px-3 py-1.5 text-xs text-[#A3A89F] transition-colors hover:border-[#B3E378]/40 hover:text-[#B3E378]"
              >
                <Pencil size={12} />
                Edit project
              </button>
              <button
                type="button"
                onClick={handleToggleResurrected}
                disabled={resurrectBusy}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors disabled:opacity-60 ${
                  project.resurrected
                    ? "border-[#E9A55B]/40 bg-[#E9A55B]/10 text-[#E9A55B] hover:bg-[#E9A55B]/20"
                    : "border-[#232823] bg-[#12140f] text-[#A3A89F] hover:border-[#E9A55B]/40 hover:text-[#E9A55B]"
                }`}
              >
                <Sparkles size={12} />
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
          <p className="font-mono text-[10px] text-[#A3A89F]">{flowerMsg}</p>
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
            <p className="mt-3 text-sm leading-6 text-[#c8ccc4] whitespace-pre-line">
              {project.description || "No description provided."}
            </p>
          </section>

          {/* README */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Archive size={12} className="text-[#6E726A]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                  README.md
                </span>
              </div>
              <span className="rounded border border-[#232823] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#6E726A]">
                {github.readme ? "Imported" : "Missing"}
              </span>
            </div>

            {github.readme ? (
              <>
                <div
                  className={`mt-4 text-sm leading-6 text-[#c8ccc4] [&_h1]:font-serif [&_h1]:text-2xl [&_h1]:tracking-tight [&_h1]:text-[#ece8df] [&_h2]:mt-5 [&_h2]:font-mono [&_h2]:text-[11px] [&_h2]:uppercase [&_h2]:tracking-[0.16em] [&_h2]:text-[#B3E378] [&_h3]:mt-4 [&_h3]:text-[#ece8df] [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-[#232823] [&_pre]:bg-[#0b0d0a] [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[11px] [&_pre]:text-[#c8ccc4] [&_code]:font-mono [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-1 [&_a]:text-[#B3E378] [&_a]:underline-offset-2 hover:[&_a]:underline ${
                    readmeExpanded ? "" : "max-h-72 overflow-hidden"
                  }`}
                >
                  <ReactMarkdown>{github.readme}</ReactMarkdown>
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
              </>
            ) : (
              <p className="mt-4 text-sm leading-6 text-[#6E726A]">
                No README was imported for this project.
              </p>
            )}
          </section>
        </div>

        {/* Right column */}
        <aside className="flex flex-col gap-5" id="prayers">
          {isKeeper ? (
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
                  disabled={toggleBusy}
                  onClick={handleToggleResurrection}
                  className={`mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:opacity-60 ${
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
                    {pendingPrayers.length} prayer
                    {pendingPrayers.length === 1 ? "" : "s"} waiting. Turning
                    resurrection off keeps them — it just stops new ones.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPrayersOpen((v) => !v)}
                className="mt-3 flex w-full items-center justify-between rounded-lg border border-[#232823] px-3 py-2 text-sm text-[#A3A89F] transition-colors hover:text-[#ece8df]"
              >
                <span className="inline-flex items-center gap-2">
                  <Candle size={13} />
                  Incoming prayers ({incomingPrayers.length})
                </span>
                <ChevronDown
                  size={13}
                  className={`transition-transform ${prayersOpen ? "rotate-180" : "-rotate-90"}`}
                />
              </button>

              {prayersOpen && (
                <div className="mt-3 space-y-2">
                  {prayersLoading ? (
                    <p className="text-xs text-[#6E726A]">Loading prayers...</p>
                  ) : incomingPrayers.length === 0 ? (
                    <p className="text-xs text-[#6E726A]">
                      No prayers for this project yet.
                    </p>
                  ) : (
                    incomingPrayers.map((prayer) => (
                      <div
                        key={prayer.id}
                        className="rounded-lg border border-[#232823] bg-[#0f120f] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs text-[#ece8df]">
                              @{prayer.requester?.nickname || "unknown"}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-[#6E726A]">
                              {formatRelativeDate(prayer.created_at)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${PRAYER_STATUS_STYLES[prayer.status] || PRAYER_STATUS_STYLES.pending}`}
                          >
                            {prayer.status}
                          </span>
                        </div>
                        {prayer.message && (
                          <p className="mt-2 text-xs leading-5 text-[#A3A89F]">
                            “{prayer.message}”
                          </p>
                        )}
                        {prayer.status === "pending" && (
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              disabled={prayerActionId === prayer.id}
                              onClick={() =>
                                handlePrayerDecision(prayer.id, "accepted")
                              }
                              className="rounded-lg border border-[#B3E378]/30 bg-[#B3E378]/10 px-2.5 py-1.5 text-[11px] text-[#B3E378] transition-colors hover:bg-[#B3E378]/20 disabled:opacity-60"
                            >
                              {prayerActionId === prayer.id
                                ? "Saving..."
                                : "Accept"}
                            </button>
                            <button
                              type="button"
                              disabled={prayerActionId === prayer.id}
                              onClick={() =>
                                handlePrayerDecision(prayer.id, "rejected")
                              }
                              className="rounded-lg border border-[#3A2E2D] bg-[#191514] px-2.5 py-1.5 text-[11px] text-[#E8CFCB] transition-colors hover:border-[#B96B66]/50 disabled:opacity-60"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {keeperMsg.text && (
                <p
                  className={`mt-3 text-xs ${keeperMsg.type === "error" ? "text-[#F0C8C3]" : "text-[#B3E378]"}`}
                >
                  {keeperMsg.text}
                </p>
              )}

              {!exhumeOpen ? (
                <>
                  <Button
                    variant="amber"
                    filled={false}
                    className="mt-4 w-full"
                    icon={<Trash size={14} />}
                    onClick={() => {
                      setExhumeError("");
                      setExhumeOpen(true);
                    }}
                  >
                    Exhume grave
                  </Button>
                  <p className="mt-2 text-center text-[10px] leading-4 text-[#6E726A]">
                    Deletes this project and its flowers and prayers permanently.
                  </p>
                </>
              ) : (
                <div className="mt-4 rounded-lg border border-[#5C2A2A] bg-[#1A1212] p-3">
                  <p className="text-xs leading-5 text-[#F0C8C3]">
                    Exhume{" "}
                    <span className="text-[#ece8df]">{project.name}</span>?
                    This permanently deletes the project, its flowers, and its
                    prayers. This cannot be undone.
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
                      className="flex-1 py-2 text-sm"
                      icon={<Trash size={14} />}
                      disabled={exhuming}
                      onClick={handleExhume}
                    >
                      {exhuming ? "Exhuming..." : "Exhume permanently"}
                    </Button>
                    <Button
                      filled={false}
                      className="flex-1 py-2 text-sm"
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
            </section>
          ) : openToResurrection ? (
            <section className="rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 p-5">
              <div className="flex items-center gap-2">
                <Sparkles size={13} className="text-[#c4b5fd]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c4b5fd]">
                  This grave is open
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#c8ccc4]">
                The keeper is open to resurrection prayers for{" "}
                <span className="text-[#ece8df]">{project.name}</span>. Send a
                short message with your plan.
              </p>

              {!isAuthenticated ? (
                <div className="mt-3 space-y-3">
                  <p className="text-xs text-[#A3A89F]">
                    Sign in to send a prayer to the keeper.
                  </p>
                  <Button
                    to="/signin"
                    className="w-full"
                    icon={<Candle size={14} />}
                  >
                    Sign in to pray
                  </Button>
                </div>
              ) : isKeeper ? (
                <p className="mt-3 text-xs text-[#A3A89F]">
                  You are the keeper of this project.
                </p>
              ) : (
                <form onSubmit={handleSendPrayer} className="mt-3 space-y-3">
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E938A]">
                      Your prayer (optional)
                    </span>
                    <textarea
                      value={prayerMessage}
                      onChange={(e) => setPrayerMessage(e.target.value)}
                      maxLength={500}
                      rows={4}
                      placeholder="What would you build? How would you keep it alive?"
                      className="w-full rounded-xl border border-[#3A304A] bg-[#120F16] px-3 py-2.5 text-sm text-[#ece8df] placeholder:text-[#5F655E] outline-none transition-colors focus:border-[#8B5CF6]"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={prayerSending}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/40 py-3 text-sm text-[#c4b5fd] transition-colors hover:bg-[#8B5CF6]/10 disabled:opacity-60"
                  >
                    <Candle size={14} />
                    {prayerSending ? "Sending..." : "Send a prayer"}
                  </button>
                </form>
              )}

              {prayerFeedback.text && (
                <p
                  className={`mt-3 text-xs ${prayerFeedback.type === "error" ? "text-[#F0C8C3]" : "text-[#B3E378]"}`}
                >
                  {prayerFeedback.text}
                </p>
              )}
            </section>
          ) : (
            <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
              <div className="flex items-center gap-2">
                <Lock size={13} className="text-[#6E726A]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
                  Resurrection closed
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#A3A89F]">
                The keeper is not accepting resurrection prayers for this
                project right now.
              </p>
            </section>
          )}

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

            <p className="mt-3 text-sm text-[#B3E378] break-all">
              {github.repo_name || "—"}
            </p>
            <p className="mt-1 text-xs leading-5 text-[#A3A89F]">
              {github.description || "No repository description."}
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
                  Commits
                </dt>
                <dd className="text-[#ece8df]">
                  {github.commits ?? "—"}
                </dd>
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
            {graveyard?.id ? (
              <Link
                to={`/graveyard/${graveyard.id}`}
                className="mt-3 flex items-center justify-between gap-3 rounded-lg transition-colors hover:text-[#ece8df]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-[#ece8df]">
                    {graveyard.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E726A]">
                    {graveyard.projectCount} project
                    {graveyard.projectCount === 1 ? "" : "s"}
                  </p>
                </div>
                <ChevronDown
                  size={13}
                  className="-rotate-90 shrink-0 text-[#6E726A]"
                />
              </Link>
            ) : (
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#A3A89F]">
                    {project.graveyardId
                      ? "Loading graveyard..."
                      : "Unknown graveyard"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E726A]">—</p>
                </div>
                <ChevronDown size={13} className="-rotate-90 text-[#6E726A]" />
              </div>
            )}
          </section>

          {/* Keeper */}
          <section className="rounded-xl border border-[#232823] bg-[#12140f] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              Keeper
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#232823] bg-[#1d211d] font-mono text-[11px] text-[#ece8df]">
                {author.initials || "··"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm text-[#ece8df]">
                  {author.handle ? `@${author.handle}` : "Unknown keeper"}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#6E726A]">
                  {author.name || author.handle || "—"}
                  <span className="text-[#4A4F49]"> · </span>
                  <span>
                    {author.graves_count} grave
                    {author.graves_count === 1 ? "" : "s"}
                    <span className="text-[#4A4F49]"> · </span>
                    {author.resurrected_count} resurrected
                  </span>
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* Edit project dialog (keeper only) */}
      {isKeeper && editOpen && editForm && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 py-10"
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
            className="flex w-full max-w-2xl flex-col gap-6 rounded-2xl border border-[#232823] bg-[#0D0F0D] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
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
              <button
                type="button"
                onClick={closeEditor}
                disabled={editSaving}
                className="rounded-lg border border-[#232823] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6E726A] transition-colors hover:text-[#ece8df] disabled:opacity-60"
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

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                filled={false}
                onClick={closeEditor}
                disabled={editSaving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                icon={<Check size={15} />}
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
