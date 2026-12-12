import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { login as loginRequest } from "../../../services/auth";

const success_redirect = "/dashboard";

const unavailable_codes = ["ACCOUNT_DELETED", "ACCOUNT_UNAVAILABLE", "ACCOUNT_DISABLED"];
const unavailable_statuses = [403, 410];
const unavailable_msg = "This account has been deleted or is no longer available.";

const invalid_credentials_msg = "Incorrect nickname or password.";

function getDestination(from) {
  const path =
  typeof from === "string"
  ? from
  : from?.pathname
    ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`
    : null;

  if (!path || !path.startsWith("/") || path.startsWith("//")) return success_redirect;
  if (path.startsWith("/signin") || path.startsWith("/signup")) return success_redirect;
  return path;
}

function isInvalidCredentials(err) {
  return err.status === 401 || err.code === "UNAUTHORIZED";
}

function isAccountUnavailable(err) {
  return (
    unavailable_codes.includes(err.code) ||
    unavailable_statuses.includes(err.status)
  );
}

export default function useSignInController() {
  const [form, setForm] = useState({ nickname: "", password: "" });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const { login: storeSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const submittingRef = useRef(false);

  function handleChange(e) {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current) return;

    submittingRef.current = true;
    setError(null);
    setSaving(true);

    try {
      const response = await loginRequest({
        nickname: form.nickname.trim(),
        password: form.password,
      });
      storeSession(response.data.token, response.data.user);
      navigate(getDestination(location.state?.from), { replace: true });
    } catch (err) {
      if (isAccountUnavailable(err)) {
        setError(unavailable_msg);
      } else if (isInvalidCredentials(err)) {
        setError(invalid_credentials_msg);
      } else {
      setError(err.message);
      }
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  return { form, error, saving, handleChange, handleSubmit };
}
