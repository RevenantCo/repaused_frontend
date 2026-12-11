import { Link } from "react-router-dom";

const FIELDS = [
  { name: "username", label: "Username:", type: "text" },
  { name: "name", label: "Full name:", type: "text" },
  { name: "email", label: "Email:", type: "email" },
  { name: "githubUser", label: "Github username:", type: "text" },
  { name: "password", label: "Password:", type: "password" },
  { name: "passwordConfirm", label: "Confirm password:", type: "password" },
];

export default function SignUpView({
  form,
  errors,
  formError,
  saving,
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
          {formError && <p className="authError">{formError}</p>}

          <form onSubmit={handleSubmit} className="authForm">
            {FIELDS.map(({ name, label, type }) => (
              <div className="authField" key={name}>
                <label htmlFor={name}>{label}</label>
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
                  className={errors[name] ? "authInputInvalid" : undefined}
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
              disabled={saving}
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
