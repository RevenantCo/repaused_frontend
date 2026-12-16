import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { createGraveyard } from "../../../services/graveyard";

const TITLE_MAX_LENGTH = 150;

const INITIAL_FORM = {
  title: "",
  description: "",
  visibility: "public",
};

export const VISIBILITY_OPTIONS = [
  { value: "public", label: "Public — anyone can explore it" },
  { value: "private", label: "Private — only you can see it" },
];

// Maps API field names to the form's field names.
const SERVER_FIELD_MAP = {
  title: "title",
  description: "description",
  is_public: "visibility",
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

    if (Object.hasOwn(INITIAL_FORM, field)) mapped[field] = message;
    else unmatched.push(message);
  }

  return { mapped, unmatched };
}

function validate(form) {
  const errors = {};
  const title = form.title.trim();

  if (!title) errors.title = "Graveyard name is required";
  else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Graveyard name must be ${TITLE_MAX_LENGTH} characters or fewer`;
  }

  return errors;
}

export default function useCreateGraveyardController() {
  const { token, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const savingRef = useRef(false);
  const formElRef = useRef(null);
  const pendingFocusRef = useRef(false);

  // After a failed submit, move focus to the first field with an error.
  useEffect(() => {
    if (!pendingFocusRef.current || saving) return;

    const names = Object.keys(errors);
    if (names.length === 0) return;

    pendingFocusRef.current = false;
    const formEl = formElRef.current;
    if (!formEl) return;

    const first = Array.from(formEl.elements).find(
      (element) => element.name && names.includes(element.name),
    );
    first?.focus();
  }, [errors, saving]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (savingRef.current) return;

    formElRef.current = event.currentTarget;

    if (!token) {
      setError("Please sign in to create a graveyard.");
      return;
    }

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      pendingFocusRef.current = true;
      setErrors(validationErrors);
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setErrors({});
    setError("");

    try {
      await createGraveyard(token, {
        title: form.title.trim(),
        description: form.description.trim(),
        is_public: form.visibility === "public",
      });
      navigate("/dashboard");
    } catch (err) {
      if (err?.status === 401) {
        setError("Your session expired. Please sign in again.");
      } else if (err?.fields) {
        const { mapped, unmatched } = mapServerErrors(err.fields);
        const hasMapped = Object.keys(mapped).length > 0;

        pendingFocusRef.current = hasMapped;
        setErrors(mapped);

        if (unmatched.length > 0) {
          setError(unmatched.join(" "));
        } else if (hasMapped) {
          setError("Some fields need attention.");
        } else {
          setError(err?.message ?? "Could not create the graveyard.");
        }
      } else {
        setError(err?.message ?? "Could not create the graveyard.");
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const handle = user?.nickname || "you";
  const previewGraveyard = {
    id: "preview",
    title: form.title.trim() || "No title yet",
    description: form.description.trim() || "No description.",
    owner: { initials: handle.slice(0, 2).toUpperCase(), handle },
    count: 0,
  };

  return {
    form,
    // Require both, so the view and the controller can never disagree.
    isAuthenticated: Boolean(token) && Boolean(isAuthenticated),
    visibilityOptions: VISIBILITY_OPTIONS,
    previewGraveyard,
    errors,
    error,
    saving,
    handleChange,
    handleSubmit,
  };
}