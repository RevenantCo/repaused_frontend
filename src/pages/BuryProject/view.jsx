import { Link } from "react-router-dom";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import Select from "../../../components/Select";
import TextArea from "../../../components/TextArea";
import { TombstoneComponent } from "../../../components/Tombstone";
import {
  Alert,
  ArrowLeft,
  Calendar,
  Commit,
  Ghost,
  Github,
  Refresh,
  Shovel,
  Star,
} from "../../../components/icons";
import { SkeletonBlock, SkeletonText } from "../../../components/Skeleton";

export default function BuryProjectView({
  isAuthenticated,
  form,
  graveyardOptions,
  graveyards,
  graveyardsLoading,
  graveyardsError,
  errors,
  formError,
  importError,
  importing,
  saving,
  previewProject,
  previewMetadata,
  handleChange,
  handleRepositoryBlur,
  importRepository,
  handleSubmit,
  reloadGraveyards,
}) {
  if (!isAuthenticated) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-5 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#ece8df]">Bury a project</h1>
        <p className="text-sm text-[#A3A89F]">
          Sign in to lay one of your abandoned projects to rest.
        </p>
        <Button to="/signin">Sign in</Button>
      </main>
    );
  }

  const pickerOptions = [
    { value: "", label: "Choose a graveyard" },
    ...graveyardOptions,
  ];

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

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
            New grave
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
            Bury a project
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A3A89F]">
            Write an epitaph, plant a tombstone, and finally move on. Link a
            GitHub repository to import its README and metadata, then edit
            anything that needs correcting.
          </p>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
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
              <h2 className="font-serif text-2xl text-[#ece8df]">The deceased</h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                Where the project rests and what it was called.
              </p>
            </div>

            {graveyardsLoading ? (
              <div
                role="status"
                aria-label="Loading your graveyards"
                className="flex flex-col gap-3 rounded-xl border border-[#232823] bg-[#12140f] px-3.5 py-3"
              >
                <SkeletonText className="w-32" />
                <SkeletonBlock className="h-10 w-full" />
              </div>
            ) : graveyardsError ? (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-[#B85C55]/40 bg-[#B85C55]/10 px-3.5 py-3 text-sm text-[#f0c8c3]"
              >
                <span>{graveyardsError}</span>
                <Button
                  filled={false}
                  onClick={reloadGraveyards}
                  className="self-start"
                >
                  Try again
                </Button>
              </div>
            ) : graveyards.length === 0 ? (
              <div className="flex flex-col gap-3 rounded-xl border border-[#B3E378]/30 bg-[#B3E378]/5 px-3.5 py-3 text-sm text-[#A3A89F]">
                <span>You need a graveyard before you can bury a project.</span>
                <Button to="/create-graveyard" filled={false} className="self-start">
                  Create a graveyard
                </Button>
              </div>
            ) : (
              <Select
                id="graveyard"
                name="graveyard"
                label="Graveyard"
                options={pickerOptions}
                value={form.graveyard}
                onChange={handleChange}
                error={errors.graveyard}
                required
                disabled={saving}
              />
            )}

            <Input
              id="name"
              name="name"
              label="Project name"
              icon={Ghost}
              value={form.name}
              onChange={handleChange}
              placeholder="Weather or Not"
              error={errors.name}
              required
              disabled={saving}
            />

            <div className="flex flex-col gap-3">
              <Input
                id="repository-url"
                name="repositoryUrl"
                label="Repository URL"
                type="url"
                icon={Github}
                value={form.repositoryUrl}
                onChange={handleChange}
                onBlur={handleRepositoryBlur}
                placeholder="https://github.com/you/your-repo"
                hint="Paste a public GitHub repo and its details are imported automatically."
                error={errors.repositoryUrl}
                disabled={saving}
              />

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  filled={false}
                  icon={<Refresh size={14} />}
                  onClick={() => importRepository({ force: true })}
                  disabled={importing || saving || !form.repositoryUrl.trim()}
                >
                  {importing ? "Importing..." : "Import / re-import"}
                </Button>
                <span
                  role="status"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]"
                >
                  {importing ? "Talking to GitHub" : "README + metadata"}
                </span>
              </div>

              {importError && (
                <p role="alert" className="text-xs text-[#f0c8c3]">
                  {importError}
                </p>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-5 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl text-[#ece8df]">
                Imported from GitHub
              </h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                Filled in automatically by default. Every value stays editable.
              </p>
            </div>

            <Input
              id="repo-name"
              name="repoName"
              label="Repository name"
              value={form.repoName}
              onChange={handleChange}
              placeholder="owner/repo"
              hint="Defaults to the owner and repo from the URL."
              error={errors.repoName}
              disabled={saving}
            />

            <TextArea
              id="readme"
              name="readme"
              label="README"
              rows={8}
              value={form.readme}
              onChange={handleChange}
              placeholder="Paste or import the repository README..."
              className="font-mono text-xs"
              error={errors.readme}
              disabled={saving}
            />

            <TextArea
              id="github-description"
              name="githubDescription"
              label="Repository description"
              rows={3}
              value={form.githubDescription}
              onChange={handleChange}
              placeholder="The GitHub repo description"
              error={errors.githubDescription}
              disabled={saving}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="main-language"
                name="mainLanguage"
                label="Main language"
                value={form.mainLanguage}
                onChange={handleChange}
                placeholder="JavaScript"
                error={errors.mainLanguage}
                disabled={saving}
              />
              <Input
                id="stars"
                name="stars"
                label="Stars"
                type="number"
                icon={Star}
                min="0"
                step="1"
                value={form.stars}
                onChange={handleChange}
                error={errors.stars}
                disabled={saving}
              />
              <Input
                id="creation-date"
                name="creationDate"
                label="Repository created"
                type="date"
                icon={Calendar}
                value={form.creationDate}
                onChange={handleChange}
                error={errors.creationDate}
                disabled={saving}
              />
              <Input
                id="last-commit-date"
                name="lastCommitDate"
                label="Last commit"
                type="date"
                icon={Calendar}
                value={form.lastCommitDate}
                onChange={handleChange}
                error={errors.lastCommitDate}
                disabled={saving}
              />
              <Input
                id="commits"
                name="commits"
                label="Commits"
                type="number"
                icon={Commit}
                min="0"
                step="1"
                value={form.commits}
                onChange={handleChange}
                hint="Optional, typed in by hand."
                error={errors.commits}
                disabled={saving}
              />
            </div>
          </section>

          <section className="flex flex-col gap-5 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl text-[#ece8df]">The obituary</h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                The part future visitors will read first.
              </p>
            </div>

            <TextArea
              id="epitaph"
              name="epitaph"
              label="Epitaph"
              rows={2}
              value={form.epitaph}
              onChange={handleChange}
              hint="One line carved into the tombstone."
              error={errors.epitaph}
              required
              disabled={saving}
            />
            <TextArea
              id="description"
              name="description"
              label="Cause of death"
              rows={5}
              value={form.description}
              onChange={handleChange}
              hint="What killed it, what it almost became, and who was there."
              error={errors.description}
              required
              disabled={saving}
            />
          </section>

          <div className="flex flex-col gap-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
              <input
                type="checkbox"
                name="resurrection_enabled"
                checked={form.resurrection_enabled}
                onChange={handleChange}
                disabled={saving}
                aria-invalid={Boolean(errors.resurrection_enabled)}
                className="mt-1 size-4 shrink-0 accent-[#B3E378]"
              />
              <span>
                <span className="block text-sm text-[#ece8df]">
                  Enable resurrection
                </span>
                <span className="mt-1 block text-xs leading-5 text-[#6E726A]">
                  Off by default. When enabled, logged-in visitors can send
                  prayers to continue this project.
                </span>
              </span>
            </label>
            {errors.resurrection_enabled && (
              <p role="alert" className="px-2 text-xs text-[#f0c8c3]">
                {errors.resurrection_enabled}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Not disabled while importing: a blur-triggered import would
                disable the button mid-click and swallow the submit. The
                controller blocks submission until the import finishes. */}
            <Button
              type="submit"
              icon={<Shovel size={16} />}
              disabled={saving || graveyardsLoading || graveyards.length === 0}
            >
              {saving ? "Burying project..." : "Bury this project"}
            </Button>
            <Button filled={false} to="/dashboard">
              Cancel
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl text-[#ece8df]">Tombstone preview</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
              Live preview
            </span>
          </div>

          <div className="flex justify-center rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6">
            <TombstoneComponent
              project={previewProject}
              metadata={previewMetadata}
            />
          </div>

          <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
            Flowers left by visitors rest at its base
          </p>
        </aside>
      </div>
    </main>
  );
}