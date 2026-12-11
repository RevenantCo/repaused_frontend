import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../../../services/auth";

function validate(form) {
  const errors = {};
  if (form.password !== form.passwordConfirm) {
    errors.passwordConfirm = "Passwords do not match.";
  }
  if (form.password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }
  if (!/[A-Z]/.test(form.password)) {
    errors.password = "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(form.password)) {
    errors.password = "Password must contain at least one lowercase letter.";
  }
  if (!/[0-9]/.test(form.password)) {
    errors.password = "Password must contain at least one number";
  }
  return errors;
}

export default function UseSignUpController() {
  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    githubUser: "",
    password: "",
    passwordConfirm: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors(null);

    const validateErrors = validate(form);
    if (Object.keys(validateErrors).length > 0) {
      setErrors(validateErrors);
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const { passwordConfirm, ...userData } = form;
      await register(userData);
      navigate("/signin");
    } catch (err) {
      if (err.fields) {
        setErrors(err.fields);
      } else {
        setFormError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return { form, errors, formError, saving, handleChange, handleSubmit };
}
