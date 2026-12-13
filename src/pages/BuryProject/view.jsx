import { Link } from "react-router-dom";
import Button from "../../../components/Button";
import Input from "../../../components/Input";
import { TombstoneComponent } from "../../../components/Tombstone";
import {
  ArrowLeft,
  Commit,
  Ghost,
  Github,
  Star,
} from "../../../components/icons";
import Select from "../../../components/Select";
import TextArea from "../../../components/TextArea";
import { MoundShovel } from "lucide-react";

export default function BuryProjectView({
  sample,
  graveyards,
  languages,
  previewProject,
  previewMetadata,
  handleSubmit,
}) {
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
              New grave
            </p>
            <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
              Bury a project
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A3A89F]">
              Write an epitaph, plant a tombstone, and finally move on. This page
              is filled with sample data only — nothing is sent to the API yet.
            </p>
          </div>

          <span className="rounded-full border border-[#B3E378]/30 bg-[#B3E378]/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B3E378]">
            Sample data
          </span>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <section className="flex flex-col gap-5 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl text-[#ece8df]">The deceased</h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                Where the project rests and what it was called.
              </p>
            </div>

            <Select
              id="graveyard"
              label="Graveyard"
              options={graveyards}
              defaultValue={sample.graveyard}
            />
            <Input
              id="name"
              label="Project name"
              icon={Ghost}
              defaultValue={sample.name}
              placeholder="Weather or Not"
            />
            <Input
              id="repository-url"
              label="Repository URL"
              type="url"
              icon={Github}
              defaultValue={sample.repositoryUrl}
              placeholder="https://github.com/you/your-repo"
              hint="The GitHub repo you are laying to rest."
            />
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
              label="Epitaph"
              rows={2}
              defaultValue={sample.epitaph}
              hint="One line carved into the tombstone."
            />
            <TextArea
              id="description"
              label="Cause of death"
              rows={5}
              defaultValue={sample.description}
              hint="What killed it, what it almost became, and who was there."
            />
          </section>

          <section className="flex flex-col gap-5 rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-2xl text-[#ece8df]">The autopsy</h2>
              <p className="mt-1 text-xs text-[#6E726A]">
                Numbers from the repo, typed in by hand for now.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                id="main-language"
                label="Main language"
                options={languages}
                defaultValue={sample.language}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="stars"
                  label="Stars"
                  type="number"
                  icon={Star}
                  min="0"
                  defaultValue={sample.stars}
                />
                <Input
                  id="commits"
                  label="Commits"
                  type="number"
                  icon={Commit}
                  min="0"
                  defaultValue={sample.commits}
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <Button type="button" icon={<MoundShovel size={16} />} disabled>
                Bury this project
              </Button>
              <p className="text-xs text-[#6E726A]">
                Sample only — burying is not wired up yet.
              </p>
            </div>
            <Button filled={false} to="/dashboard">
              Cancel
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl text-[#ece8df]">Tombstone preview</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E726A]">
              Sample
            </span>
          </div>

          <div className="flex justify-center rounded-3xl border border-[#232823] bg-[#0D0F0D] p-6">
            <TombstoneComponent
              project={previewProject}
              metadata={previewMetadata}
            />
          </div>

          <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
            Hover the grave to see its flowers
          </p>
        </aside>
      </div>
    </main>
  );
}
