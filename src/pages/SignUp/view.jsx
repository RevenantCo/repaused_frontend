import { Link } from "react-router-dom";

const FIELDS = [
  { name: "username", label: "Username:", type: "text", autoComplete: "username" },
  { name: "name", label: "Full name:", type: "text", autoComplete: "name" },
  { name: "email", label: "Email:", type: "email", autoComplete: "email" },
  { name: "githubUser", label: "Github username:", type: "text", autoComplete: "off" },
  { name: "password", label: "Password:", type: "password", autoComplete: "new-password" },
  { name: "passwordConfirm", label: "Confirm password:", type: "password", autoComplete: "new-password" },
];

export default function SignUpView({
  form,
  errors,
  formError,
  successMessage,
  saving,
  submitDisabled,
  handleChange,
  handleSubmit,
}) {
  return (
    <main className="auth">
      <section className="authCard authSection">
        <div className="authTitleContainer">
          <h2 className="authTitle">Sign up</h2>
        </div>

        <div className="authContent">
          {formError && (
            <p className="authError" role="alert">
              {formError}
            </p>
          )}
          {successMessage && (
            <p className="authSuccess" role="status">
              {successMessage}
            </p>
          )}

          <p className="authRequiredNote">
            <span aria-hidden="true">*</span> All fields are required.
          </p>

          <form onSubmit={handleSubmit} className="authForm" noValidate>
            {FIELDS.map(({ name, label, type, autoComplete }) => (
              <div className="authField" key={name}>
                <label htmlFor={name}>
                  {label}{" "}
                  <span className="authRequired" aria-hidden="true">
                    *
                  </span>
                </label>
                {name === "password" && (
                  <p id="password-hint" className="authFieldHint">
                    Use at least 8 characters, including one uppercase letter,
                    one lowercase letter, and one number.
                  </p>
                )}
                <input
                  id={name}
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  autoComplete={autoComplete}
                  className={errors[name] ? "authInputInvalid" : undefined}
                  aria-required="true"
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={
                    [
                      name === "password" ? "password-hint" : null,
                      errors[name] ? `${name}-error` : null,
                    ]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                />
                {errors[name] && (
                  <p className="authFieldError" id={`${name}-error`}>
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              className="authSubmitButton"
              disabled={submitDisabled}
              aria-busy={saving}
            >
              {saving ? "Creating account..." : "Sign up"}
            </button>
          </form>

          <p className="authSwitch">
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
