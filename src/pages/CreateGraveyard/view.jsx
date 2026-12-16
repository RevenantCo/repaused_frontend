import { Link } from "react-router-dom";
import Button from "../../../components/Button";
import GraveyardComponent from "../../../components/Graveyard";
import Input from "../../../components/Input";
import Select from "../../../components/Select";
import TextArea from "../../../components/TextArea";
import { Alert, ArrowLeft, Ghost, Plus } from "../../../components/icons";

export default function CreateGraveyardView({
  form,
  isAuthenticated,
  visibilityOptions,
  previewGraveyard,
  error,
  saving,
  handleChange,
  handleSubmit,
}) {
  if (!isAuthenticated) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#ece8df]">Create a graveyard</h1>
        <p className="text-sm text-[#A3A89F]">
          Sign in to open a resting place for your projects.
        </p>
        <Button to="/signin">Sign in</Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-10 sm:py-14">
      <header className="flex flex-col gap-5">
        <Link
          to="/dashboard"
          className="inline-flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6E726A] transition-colors hover:text-[#B3E378]"
        >
          <ArrowLeft size={14} />
          Back to your graveyards
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
              New plot
            </p>
            <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
              Create a graveyard
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A3A89F]">
              Open a new resting place for the projects you are ready to let go
              of.
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-start">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#B85C55]/40 bg-[#B85C55]/10 px-3.5 py-3 text-sm text-[#f0c8c3]"
            >
              <Alert size={16} className="mt-0.5 shrink-0 text-[#E9A55B]" />
              <span>{formError}</span>
            </div>
          )}

          <section className="flex flex-col gap-5 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl text-[#ece8df]">The plot</h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                What the graveyard is called and who should wander in.
              </p>
            </div>

            <Input
              id="title"
              name="title"
              label="Graveyard name"
              icon={Ghost}
              placeholder="Hackathon Hauntings"
              hint="Up to 150 characters. Make it memorable."
              value={form.title}
              onChange={handleChange}
              maxLength={150}
              required
            />
            <TextArea
              id="description"
              name="description"
              label="Description"
              rows={5}
              hint="A short note about the kind of projects buried here."
              value={form.description}
              onChange={handleChange}
            />
          </section>

          <section className="flex flex-col gap-5 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl text-[#ece8df]">Who can visit</h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                Public graveyards appear in Explore. Private ones stay yours.
              </p>
            </div>

            <Select
              id="visibility"
              name="visibility"
              label="Visibility"
              options={visibilityOptions}
              value={form.visibility}
              onChange={handleChange}
              hint="You can change this later. You will be the owner of this graveyard."
              error={errors.visibility}
              disabled={saving}
            />
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#B85C55]/40 bg-[#B85C55]/10 px-4 py-3 text-sm text-[#f0c8c3]"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <Button
                type="submit"
                icon={<Plus size={16} />}
                disabled={saving}
                aria-busy={saving}
              >
                {saving ? "Creating..." : "Create this graveyard"}
              </Button>
            </div>
            <Button filled={false} to="/dashboard">
              Cancel
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl text-[#ece8df]">Card preview</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
              Live preview
            </span>
          </div>

          <div className="pointer-events-none flex justify-center rounded-3xl border border-[#232823] bg-[#0D0F0D] p-5">
            <GraveyardComponent {...preview} />
          </div>

          <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
            How this graveyard will look in Explore
          </p>
        </aside>
      </div>
    </main>
  );
}
