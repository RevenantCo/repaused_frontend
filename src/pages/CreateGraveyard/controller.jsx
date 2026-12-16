import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { createGraveyard } from "../../../services/graveyard";

const INITIAL_FORM = {
  title: "",
  description: "",
  visibility: "public",
};

export const VISIBILITY_OPTIONS = [
  { value: "public", label: "Public — anyone can explore it" },
  { value: "private", label: "Private — only you can see it" },
];

export default function useCreateGraveyardController() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { token, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submittingRef.current || !token) return;

    submittingRef.current = true;
    setSaving(true);
    setError("");

    try {
      await createGraveyard(token, {
        title: form.title.trim(),
        description: form.description.trim(),
        is_public: form.visibility === "public",
      });
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  const handle = user?.nickname || "you";
  const previewGraveyard = {
    id: "preview",
    title: form.title.trim() || "Your graveyard",
    description:
      form.description.trim() || "A quiet place for unfinished projects.",
    owner: { initials: handle.slice(0, 2).toUpperCase(), handle },
    count: 0,
  };

  return {
    form,
    isAuthenticated,
    visibilityOptions: VISIBILITY_OPTIONS,
    previewGraveyard,
    error,
    saving,
    handleChange,
    handleSubmit,
  };
}
