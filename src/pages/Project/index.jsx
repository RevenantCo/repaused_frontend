import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import ProjectView from "./view";

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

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


  return (
    <ProjectView
      project={project}
      graveyard={graveyard}
      loading={loading}
      loadError={loadError}
      readmeExpanded={readmeExpanded}
      setReadmeExpanded={setReadmeExpanded}
      flowerCount={flowerCount}
      flowering={flowering}
      hasFlowered={hasFlowered}
      flowerMsg={flowerMsg}
      handleGiveFlower={handleGiveFlower}
      prayerMessage={prayerMessage}
      setPrayerMessage={setPrayerMessage}
      prayerSending={prayerSending}
      prayerFeedback={prayerFeedback}
      handleSendPrayer={handleSendPrayer}
      isAuthenticated={isAuthenticated}
      isKeeper={isKeeper}
      openToResurrection={openToResurrection}
      author={author}
      github={github}
      duration={duration}
      incomingPrayers={incomingPrayers}
      prayersLoading={prayersLoading}
      prayersOpen={prayersOpen}
      setPrayersOpen={setPrayersOpen}
      prayerActionId={prayerActionId}
      handlePrayerDecision={handlePrayerDecision}
      toggleBusy={toggleBusy}
      handleToggleResurrection={handleToggleResurrection}
      resurrectBusy={resurrectBusy}
      handleToggleResurrected={handleToggleResurrected}
      keeperMsg={keeperMsg}
      exhumeOpen={exhumeOpen}
      setExhumeOpen={setExhumeOpen}
      setExhumeError={setExhumeError}
      exhuming={exhuming}
      exhumeError={exhumeError}
      handleExhume={handleExhume}
      editOpen={editOpen}
      editForm={editForm}
      editErrors={editErrors}
      editError={editError}
      editSaving={editSaving}
      openEditor={openEditor}
      closeEditor={closeEditor}
      handleEditChange={handleEditChange}
      handleSaveEdit={handleSaveEdit}
      handleShare={handleShare}
    />
  );
}
