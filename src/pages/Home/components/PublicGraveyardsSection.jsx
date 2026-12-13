import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import GraveyardComponent from "../../../../components/Graveyard";

export default function PublicGraveyardsSection({ graveyards, loading, error }) {
  return (
    <section className="w-full border-b border-[#232823]">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-5 py-16 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E726A]">
              Curated by their owners
            </p>
            <h2 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df]">
              Public graveyards
            </h2>
            <p className="mt-2 text-sm text-[#A3A89F]">
              Collections of the fallen, grouped however their keepers saw fit.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A3A89F] transition-colors hover:text-[#B3E378]"
          >
            View all graveyards
            <ArrowUpRight size={12} />
          </Link>
        </div>

        <div className="flex flex-wrap items-stretch justify-center gap-5">
          {loading ? (
            <p className="py-10 text-center font-serif text-lg italic text-[#6E726A]">
              Gathering public graveyards...
            </p>
          ) : error ? (
            <p role="alert" className="py-10 text-center text-sm text-[#e9a55b]">
              Public graveyards could not be loaded.
            </p>
          ) : graveyards.length > 0 ? (
            graveyards.map((graveyard) => (
              <GraveyardComponent
                key={graveyard._id}
                id={graveyard._id}
                title={graveyard.title}
                description={graveyard.description}
                owner={graveyard.owner}
                count={graveyard.count ?? 0}
              />
            ))
          ) : (
            <p className="py-10 text-center font-serif text-lg italic text-[#6E726A]">
              No public graveyards yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}