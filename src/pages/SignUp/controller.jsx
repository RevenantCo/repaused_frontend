import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { login as loginRequest, register } from "../../../services/auth";

const success_redirect = "/dashboard";
const redirect_delay = 1500;

const empty_form = {
  username: "",
  name: "",
  email: "",
  githubUser: "",
  password: "",
  passwordConfirm: "",
};

const required_messages = {
  username: "Username is required",
  name: "Full name is required",
  email: "Email is required",
  githubUser: "Github username is required",
  password: "Password is required",
  passwordConfirm: "Please confirm your password",
};

const email_pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const field_convert = {
  nickname: "username",
  github_username: "githubUser",
};

function validate(form) {
  const errors = {};
  
  for (const [field, message] of Object.entries(required_messages)) {
    const value = field.startsWith("password") ? form[field] : form[field].trim();
    if (!value) errors[field] = message;
  }
  
  if (!errors.email && !email_pattern.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!errors.password) {
    if (form.password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    } else if (!/[A-Z]/.test(form.password)) {
      errors.password = "Password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(form.password)) {
      errors.password = "Password must contain at least one lowercase letter.";
    } else if (!/[0-9]/.test(form.password)) {
      errors.password = "Password must contain at least one number";
    } 
  }

  if (!errors.passwordConfirm && form.password !== form.passwordConfirm) {
    errors.passwordConfirm = "Passwords do not match.";
  }
  
  return errors;
}

function mapServerErrors(fields) {
  const mapped = {};
  const unmatched = [];

  for (const [key, value] of Object.entries(fields)) {
    const message = Array.isArray(value)
      ? value.join(" ")
      : typeof value === "string"
        ? value
        : value?.message ?? String(value);
    const formField = field_convert[key] ?? key;

    if (formField in empty_form) {
      mapped[formField] = message;
    } else {
      unmatched.push(message);
    }
  }

  return { mapped, unmatched };
}

export default function UseSignUpController() {
  const [form, setForm] = useState(empty_form);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);
  const { login: storeSession } = useAuth();
  const navigate = useNavigate();

  const submittingRef = useRef(false);
  const redirectTimer = useRef(null);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current || accountCreated) return;

    setFormError(null);

    const cleaned = {
      ...form,
      username: form.username.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      githubUser: form.githubUser.trim(),
    };

    const validateErrors = validate(form);
    if (Object.keys(validateErrors).length > 0) {
      setErrors(validateErrors);
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setSaving(true);
    let created = false;

    try {
      await register({
        name: cleaned.name,
        nickname: cleaned.username,
        github_username: cleaned.githubUser,
        email: cleaned.email,
        password: cleaned.password,
      });
      created = true;
      setAccountCreated(true);

      const response = await loginRequest({
        nickname: cleaned.username,
        password: cleaned.password,
      });
      const token = response?.data?.token;
      if (!token) {
        throw new Error("The login response did not include an authentication token.");
      }

      storeSession(token, response?.data?.user);
      setSuccessMessage("Account created! Taking you to your dashboard.");
      redirectTimer.current = setTimeout(
        () => navigate(success_redirect),
        redirect_delay,
      );
    } catch (err) {
      if (created) {
        setFormError(
          `Your account was created, but automatic sign-in failed: ${err.message}
          Please sign in with your new account.`,
        );
      } else if (err.fields) {
        const { mapped, unmatched } = mapServerErrors(err.fields);
        setErrors(mapped);
        if (unmatched.length > 0) setFormError(unmatched.join(" "));
      } else {
        setFormError(err.message);
      }
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  const submitDisabled = saving || accountCreated;

  return { 
    form, 
    errors, 
    formError, 
    successMessage, 
    saving, 
    submitDisabled, 
    handleChange, 
    handleSubmit
  };
}
