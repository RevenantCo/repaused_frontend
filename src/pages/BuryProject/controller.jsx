import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { getDashboardGraveyards } from "../../../services/dashboard";
import { importGithubRepository } from "../../../services/github";
import { createProject } from "../../../services/project";

const GRAVEYARD_LIMIT = 100;

const EMPTY_FORM = {
  graveyard: "",
  name: "",
  repositoryUrl: "",
  repoName: "",
  epitaph: "",
  description: "",
  mainLanguage: "",
  stars: "",
  commits: "",
  readme: "",
  githubDescription: "",
  lastCommitDate: "",
  creationDate: "",
  resurrection_enabled: false,
};

const GITHUB_URL_PATTERN =
  /^https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}(?:\.git)?\/?$/i;

const SERVER_FIELD_MAP = {
  graveyard: "graveyard",
  resurrection_enabled: "resurrection_enabled",
  "github.repository_url": "repositoryUrl",
  "github.repo_name": "repoName",
  "github.readme": "readme",
  "github.description": "githubDescription",
  "github.stars": "stars",
  "github.commits": "commits",
  "github.main_language": "mainLanguage",
  "github.last_commit_date": "lastCommitDate",
  "github.creation_date": "creationDate",
};

function messageFor(value) {
  if (Array.isArray(value)) return value.join(" ");
  if (typeof value === "string") return value;
  return value?.message ?? String(value);
}

function mapServerErrors(fields) {
  const mapped = {};
  const unmatched = [];

  for (const [key, value] of Object.entries(fields)) {
    const message = messageFor(value);
    const field = SERVER_FIELD_MAP[key] ?? key;

    if (field in EMPTY_FORM) mapped[field] = message;
    else unmatched.push(message);
  }

  return { mapped, unmatched };
}

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function repoNameFromUrl(url) {
  try {
    const parsed = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `https://${url}`);
    const [owner, rawRepo] = parsed.pathname.split("/").filter(Boolean);
    if (!owner || !rawRepo) return "";
    return `${owner}/${rawRepo.replace(/\.git$/i, "")}`;
  } catch {
    return "";
  }
}

function initialsFor(name, nickname) {
  const source = (name || nickname || "").trim();
  if (!source) return "YO";

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function yearOf(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
}

function periodLabel(creationDate, lastCommitDate) {
  const start = yearOf(creationDate);
  const end = yearOf(lastCommitDate);
  if (!start && !end) return "";
  return `${start ?? "—"} — ${end ?? start ?? "—"}`;
}

function validate(form, graveyards) {
  const errors = {};

  if (!form.graveyard || !graveyards.some((graveyard) => graveyard.id === form.graveyard)) {
    errors.graveyard = "Choose one of your graveyards";
  }
  if (!form.name.trim()) errors.name = "Project name is required";
  if (!form.epitaph.trim()) errors.epitaph = "Epitaph is required";
  if (!form.description.trim()) errors.description = "Description is required";

  const url = form.repositoryUrl.trim();
  if (url && !GITHUB_URL_PATTERN.test(url)) {
    errors.repositoryUrl =
      "Enter a GitHub repository URL like https://github.com/owner/repo";
  }

  if (form.stars !== "" && !/^\d+$/.test(String(form.stars).trim())) {
    errors.stars = "Stars must be a non-negative whole number";
  }
  if (form.commits !== "" && !/^\d+$/.test(String(form.commits).trim())) {
    errors.commits = "Commits must be a non-negative whole number";
  }
  if (form.lastCommitDate && Number.isNaN(new Date(form.lastCommitDate).getTime())) {
    errors.lastCommitDate = "Enter a valid date";
  }
  if (form.creationDate && Number.isNaN(new Date(form.creationDate).getTime())) {
    errors.creationDate = "Enter a valid date";
  }

  return errors;
}

export default function useBuryProjectController() {
  const { token, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [graveyards, setGraveyards] = useState([]);
  const [graveyardsLoading, setGraveyardsLoading] = useState(Boolean(token));
  const [graveyardsError, setGraveyardsError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState(null);
  const [saving, setSaving] = useState(false);

  const savingRef = useRef(false);
  const importingRef = useRef(false);
  const lastImportedRef = useRef("");

  // Loads only the graveyards the signed-in user owns, for the picker.
  useEffect(() => {
    if (!token) return undefined;

    const controller = new AbortController();

    getDashboardGraveyards(token, {
      limit: GRAVEYARD_LIMIT,
      sort: "created_at",
      order: "desc",
      signal: controller.signal,
    })
      .then((body) => {
        const items = Array.isArray(body?.data) ? body.data : [];
        setGraveyards(items);
        setForm((current) => {
          if (current.graveyard || items.length === 0) return current;
          return { ...current, graveyard: items[0].id };
        });
      })
      .catch((error) => {
        if (error?.name !== "AbortError") {
          setGraveyardsError(error?.message ?? "Could not load your graveyards.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setGraveyardsLoading(false);
      });

    return () => controller.abort();
  }, [token, reloadKey]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    if (name === "repositoryUrl") setImportError(null);
  }

  async function importRepository({ force = false } = {}) {
    const url = form.repositoryUrl.trim();

    if (!token) {
      setImportError("Please sign in to import a repository.");
      return;
    }
    if (!url) {
      setImportError("Paste a GitHub repository URL first.");
      return;
    }
    if (!GITHUB_URL_PATTERN.test(url)) {
      setImportError("Enter a GitHub repository URL like https://github.com/owner/repo");
      return;
    }
    if (importingRef.current) return;
    if (!force && url === lastImportedRef.current) return;

    importingRef.current = true;
    setImporting(true);
    setImportError(null);

    try {
      const body = await importGithubRepository(token, url);
      const github = body?.data?.github ?? {};
      lastImportedRef.current = github.repository_url || url;

      setForm((current) => {
        const next = {
          ...current,
          repositoryUrl: github.repository_url || current.repositoryUrl,
          repoName: github.repo_name || current.repoName,
          readme: github.readme ?? current.readme,
          githubDescription: github.description ?? current.githubDescription,
          mainLanguage: github.main_language ?? current.mainLanguage,
          stars:
            github.stars === undefined || github.stars === null
              ? current.stars
              : String(github.stars),
          lastCommitDate:
            toDateInput(github.last_commit_date) || current.lastCommitDate,
          creationDate: toDateInput(github.creation_date) || current.creationDate,
        };

        // Only pre-fill the written fields when they are still empty, so a
        // re-import never overwrites the owner's own words.
        if (!current.name.trim() && github.repo_name) {
          next.name = github.repo_name.split("/").pop();
        }
        if (!current.description.trim() && github.description) {
          next.description = github.description;
        }

        return next;
      });
    } catch (error) {
      if (error?.status === 401) {
        setImportError("Your session expired. Please sign in again.");
      } else {
        setImportError(error?.message ?? "Could not import this repository.");
      }
    } finally {
      importingRef.current = false;
      setImporting(false);
    }
  }

  function handleRepositoryBlur() {
    const url = form.repositoryUrl.trim();
    if (!url || url === lastImportedRef.current) return;
    if (!GITHUB_URL_PATTERN.test(url)) return;
    importRepository();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (savingRef.current) return;

    if (!token) {
      setFormError("Please sign in to bury a project.");
      return;
    }
    if (graveyards.length === 0) {
      setFormError("Create a graveyard first, then come back to bury a project.");
      return;
    }

    const validationErrors = validate(form, graveyards);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setFormError(null);
    savingRef.current = true;
    setSaving(true);

    const url = form.repositoryUrl.trim();
    const github = {};

    if (url) github.repository_url = url;
    const repoName = form.repoName.trim() || repoNameFromUrl(url);
    if (repoName) github.repo_name = repoName;
    if (form.readme.trim()) github.readme = form.readme;
    if (form.githubDescription.trim()) {
      github.description = form.githubDescription.trim();
    }
    if (form.mainLanguage.trim()) github.main_language = form.mainLanguage.trim();
    if (form.stars !== "") github.stars = Number(form.stars);
    if (form.commits !== "") github.commits = Number(form.commits);
    if (form.lastCommitDate) github.last_commit_date = form.lastCommitDate;
    if (form.creationDate) github.creation_date = form.creationDate;

    try {
      const body = await createProject(token, {
        graveyard: form.graveyard,
        name: form.name.trim(),
        epitaph: form.epitaph.trim(),
        description: form.description.trim(),
        resurrection_enabled: form.resurrection_enabled,
        ...(Object.keys(github).length > 0 ? { github } : {}),
      });

      const id = body?.data?.id;
      // A project inside a private graveyard has no public detail page, so
      // land on the owner's dashboard instead of a page that would 404.
      const graveyard = graveyards.find((item) => item.id === form.graveyard);
      const canViewPublicly = graveyard?.is_public !== false;

      navigate(id && canViewPublicly ? `/projects/${id}` : "/dashboard");
    } catch (error) {
      if (error?.status === 401) {
        setFormError("Your session expired. Please sign in again.");
      } else if (error?.status === 404) {
        setFormError(
          "That graveyard is no longer available. Refresh the page and choose another one.",
        );
      } else if (error?.fields) {
        const { mapped, unmatched } = mapServerErrors(error.fields);
        setErrors(mapped);
        if (unmatched.length > 0) setFormError(unmatched.join(" "));
      } else {
        setFormError(error?.message ?? "Could not bury the project.");
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const previewProject = {
    title: form.name.trim() || "Untitled project",
    period: periodLabel(form.creationDate, form.lastCommitDate),
    // The checkbox only opens the grave to resurrection prayers; the project
    // is still buried until the keeper marks it resurrected later.
    resurrected: false,
    epitaph: form.epitaph.trim() || "No epitaph yet.",
    author: {
      initials: initialsFor(user?.name, user?.nickname),
      handle: user?.nickname || "you",
    },
    flowers: 0,
  };

  const previewMetadata = [];
  if (form.mainLanguage.trim()) {
    previewMetadata.push({ type: "language", label: form.mainLanguage.trim() });
  }
  if (form.stars !== "") {
    previewMetadata.push({ type: "stars", label: String(form.stars) });
  }
  if (form.commits !== "") {
    previewMetadata.push({ type: "commits", label: String(form.commits) });
  }

  return {
    isAuthenticated,
    form,
    graveyards,
    graveyardOptions: graveyards.map((graveyard) => ({
      value: graveyard.id,
      label: graveyard.title,
    })),
    graveyardsLoading,
    graveyardsError,
    errors,
    formError,
    importError,
    importing,
    saving,
    previewProject,
    previewMetadata,
    handleChange,
    handleRepositoryBlur,
    importRepository,
    handleSubmit,
    reloadGraveyards: () => {
      setGraveyardsLoading(true);
      setGraveyardsError(null);
      setReloadKey((value) => value + 1);
    },
  };
}
