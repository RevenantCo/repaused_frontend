import { Shovel } from "lucide-react";
import AuthScene from "../../../components/AuthScene";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import {
  Alert,
  Check,
  Ghost,
  Github,
  Lock,
  Sparkles,
  User,
} from "../../../components/icons";

const FIELDS = [
  {
    name: "username",
    label: "Username",
    type: "text",
    autoComplete: "username",
    icon: Ghost,
  },
  {
    name: "name",
    label: "Full name",
    type: "text",
    autoComplete: "name",
    icon: User,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
  },
  {
    name: "githubUser",
    label: "Github username",
    type: "text",
    autoComplete: "off",
    icon: Github,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    icon: Lock,
    hint: "At least 8 characters, with one uppercase, one lowercase and one number.",
    wide: true,
  },
  {
    name: "passwordConfirm",
    label: "Confirm password",
    type: "password",
    autoComplete: "new-password",
    icon: Lock,
    wide: true,
  },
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
    <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden px-5 py-14 sm:py-20">
      <section className="relative z-10 grid w-full max-w-xl overflow-hidden rounded-3xl border border-[#232823] bg-[#0D0F0D] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)] lg:max-w-5xl lg:grid-cols-[0.9fr_1.1fr]">
        <AuthScene
          eyebrow="Burial registration"
          title={
            <>
              Your plot is
              <br />
              waiting.
            </>
          }
          description="One quiet corner of the internet for everything you never finished. We will keep everything you left behind."
        />

        {/* Sign-up form. */}
        <div className="flex flex-col justify-center p-7 sm:p-9">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
              <Sparkles size={14} />
              Sign up
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl tracking-[-0.5px] text-[#ece8df]">
            Make yourself at home.
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[#A3A89F]">
            A plot, a candle, and a place for every idea you never got around
            to finishing.
          </p>
          <p className="mt-3 text-xs text-[#6E726A]">
            <span className="text-[#B85C55]" aria-hidden="true">
              *
            </span>{" "}
            All fields are required.
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-[#B85C55]/40 bg-[#B85C55]/10 px-3.5 py-3 text-sm text-[#f0c8c3]"
            >
              <Alert
                size={16}
                className="mt-0.5 shrink-0 text-[#E9A55B]"
              />
              <span>{formError}</span>
            </div>
          )}
          {successMessage && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-[#B3E378]/40 bg-[#B3E378]/10 px-3.5 py-3 text-sm text-[#d9eecc]"
            >
              <Check
                size={16}
                className="mt-0.5 shrink-0 text-[#B3E378]"
              />
              <span>{successMessage}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
            noValidate
          >
            {FIELDS.map(
              ({ name, label, type, autoComplete, icon, hint, wide }) => (
                <Input
                  key={name}
                  id={name}
                  name={name}
                  label={label}
                  type={type}
                  icon={icon}
                  hint={hint}
                  error={errors[name]}
                  value={form[name]}
                  placeholder={label}
                  onChange={handleChange}
                  autoComplete={autoComplete}
                  className={wide ? "sm:col-span-2" : undefined}
                  required
                />
              ),
            )}

            <Button
              type="submit"
              disabled={submitDisabled}
              aria-busy={saving}
              icon={<Shovel size={18} />}
              className="mt-1 w-full sm:col-span-2"
            >
              {saving ? "Creating account..." : "Register as a graveyard keeper"}
            </Button>
          </form>

          <div className="mt-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#232823]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
              already have a plot?
            </span>
            <span className="h-px flex-1 bg-[#232823]" />
          </div>

          <Button filled={false} to="/signin" className="mt-3 w-full text-sm">
            Sign in
          </Button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#6E726A]">
            <Lock size={13} />
            Your password is secure. Your regrets are not.
          </p>
        </div>
      </section>
    </main>
  );
}
