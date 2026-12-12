import { LogIn } from "lucide-react";
import AuthScene from "../../../components/AuthScene";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import {
  Alert,
  Ghost,
  Lock,
  User,
} from "../../../components/icons";

const FIELDS = [
  {
    name: "nickname",
    label: "Nickname",
    type: "text",
    autoComplete: "username",
    icon: User,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "current-password",
    icon: Lock,
  },
];

export default function SignInView({
  form,
  error,
  saving,
  handleChange,
  handleSubmit,
}) {
  return (
    <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden px-5 py-14 sm:py-20">

      <section className="relative z-10 grid w-full max-w-md overflow-hidden rounded-3xl border border-[#232823] bg-[#0D0F0D] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)] lg:max-w-4xl lg:grid-cols-[1.05fr_1fr]">
        <AuthScene />

        {/* Sign-in form. */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
              <LogIn size={14} />
              Log in
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl tracking-[-0.5px] text-[#ece8df]">
            Pick up where you left off.
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#A3A89F]">
            Same graveyard. Same beautiful unfinished dreams.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-[#B85C55]/40 bg-[#B85C55]/10 px-3.5 py-3 text-sm text-[#f0c8c3]"
            >
              <Alert
                size={16}
                className="mt-0.5 shrink-0 text-[#E9A55B]"
              />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {FIELDS.map(({ name, label, type, autoComplete, icon }) => (
              <Input
                key={name}
                id={name}
                name={name}
                label={label}
                type={type}
                icon={icon}
                value={form[name]}
                placeholder={label}
                onChange={handleChange}
                autoComplete={autoComplete}
                required
              />
            ))}

            <Button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              icon={<Ghost size={18} />}
              className="mt-2 w-full"
            >
              {saving ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#232823]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              new here?
            </span>
            <span className="h-px flex-1 bg-[#232823]" />
          </div>

          <Button filled={false} to="/signup" className="mt-4 w-full text-sm">
            Become a graveyard keeper
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-[#6E726A]">
            <Lock size={13} />
            We remember all your regrets.
          </p>
        </div>
      </section>
    </main>
  );
}
