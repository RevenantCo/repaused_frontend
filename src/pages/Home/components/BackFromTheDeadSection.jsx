import { Link } from "react-router-dom";
import Button from "../../../../components/Button";
import { TombstoneComponent } from "../../../../components/Tombstone";
import { Sparkles } from "../../../../components/icons";
import { toTombstone } from "../utils/projectPresentation";

export default function BackFromTheDeadSection({ projects, loading, error }) {
  const resurrectedProjects = projects.map(toTombstone);

  return (
    <section className="relative w-full overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(179,227,120,0.22), transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-10 px-5 py-20 sm:px-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#B3E378]/30 bg-[#B3E378]/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B3E378]">
            <Sparkles size={12} />
            Back from the dead
          </div>

          <h2 className="font-serif text-5xl leading-[1.05] tracking-[-1.5px] text-[#ece8df] sm:text-6xl">
            Back from <br />
            <span className="italic text-[#B3E378]">the Dead</span>
          </h2>

          <p className="max-w-md text-sm leading-6 text-[#A3A89F]">
            Owners can reopen their graves to prayers. When a prayer is
            accepted, the project comes back as a fork, with a new keeper and
            the old epitaph kept as a scar.
          </p>

          <Button
            to="/resurrected"
            filled={false}
            icon={<Sparkles size={16} />}
            className="w-fit border-[#B3E378]/40 text-[#B3E378] hover:border-[#B3E378]"
          >
            See all resurrections
          </Button>
        </div>

        <div className="grid grid-cols-1 justify-items-center gap-x-5 gap-y-8 sm:grid-cols-3">
          {loading ? (
            <p className="col-span-full py-10 text-center font-serif text-lg italic text-[#6E726A]">
              Finding projects that came back...
            </p>
          ) : error ? (
            <p role="alert" className="col-span-full py-10 text-center text-sm text-[#e9a55b]">
              Resurrected projects could not be loaded.
            </p>
          ) : resurrectedProjects.length > 0 ? (
            resurrectedProjects.map(({ id, project, metadata }) => (
              <Link
                key={id}
                to={`/projects/${id}`}
                className="group block rounded-[160px_160px_16px_16px] transition-transform duration-300 hover:-translate-y-1.5"
              >
                <TombstoneComponent
                  project={project}
                  metadata={metadata}
                  className="transition-[filter,border-color] duration-300 group-hover:border-[#B3E378]/70 group-hover:drop-shadow-[0_0_24px_rgba(179,227,120,0.2)]"
                />
              </Link>
            ))
          ) : (
            <p className="col-span-full py-10 text-center font-serif text-lg italic text-[#6E726A]">
              No resurrected projects yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}