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
      <section className="emailSection authSection">
        <div className="emailTitleContainer">
          <h2 className="emailTitle">Sign up</h2>
        </div>

        <div className="emailContainer">
          {formError && <p className="authError">{formError}</p>}

          <form onSubmit={handleSubmit} className="contactForm">
            {FIELDS.map(({ name, label, type }) => (
              <div className="formField" key={name}>
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  className={errors[name] ? "inputInvalid" : undefined}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                />
                {errors[name] && (
                  <p className="fieldError" id={`${name}-error`}>
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              className="formSubmitButton"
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