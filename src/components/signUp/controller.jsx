import { useState } from "react";
import { useNavigate } from "react-router-dom";
// import { createUser } from "../../services/usersService";

function validate(form) {
  const errors = {};
  if (form.password !== form.passwordConfirm) {
    errors.passwordConfirm = "Passwords do not match.";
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
      // await createUser(userData);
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
