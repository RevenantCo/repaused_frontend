import { Link } from "react-router-dom";

const FIELDS = [
  { name: "nickname", label: "Nickname:", type: "text", autoComplete: "username" },
  { name: "password", label: "Password:", type: "password", autoComplete: "current-password" },
];

export default function SignInView({
  form,
  error,
  saving,
  handleChange,
  handleSubmit,
}) {
  return (
    <main className="auth">
      <section className="authCard authSection">
        <div className="authTitleContainer">
          <h2 className="authTitle">Sign in</h2>
        </div>

        <div className="authContent">
          {error && (
            <p className="authError" role="alert">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="authForm">
            {FIELDS.map(({ name, label, type, autoComplete }) => (
              <div className="authField" key={name}>
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  autoComplete={autoComplete}
                  required
                />
              </div>
            ))}

            <button
              type="submit"
              className="authSubmitButton"
              disabled={saving}
              aria-busy={saving}
            >
              {saving ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="authSwitch">
            No account yet? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
