import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GraveyardVisualization } from "../../../components/Graveyard";
import { ArrowLeft } from "../../../components/icons";
import { getGraveyardById } from "../../../services/graveyard";

// Kept for local POC; the page starts empty and only renders API data.
// eslint-disable-next-line no-unused-vars
const MOCK_GRAVEYAND = {
  title: "Hackathon Hauntings",
  description: "Everything I built in 48 hours and never opened again. Sleep-deprived, over-scoped, beloved.",
  projects: [
    {
      _id: "p1",
      name: "Weather or Not",
      epitaph: "Accurate for exactly one neighbourhood.",
    },
    {
      _id: "p2",
      name: "Tamagotchi.js",
      epitaph: "It was going to be the next Notion. For pets.",
    },
  ],
};

export default function Graveyard() {
  const { id } = useParams();
  const [graveyard, setGraveyard] = useState({
    title: "",
    description: "",
    projects: [],
  });

  useEffect(() => {
    let cancelled = false;

    getGraveyardById(id)
      .then((body) => {
        if (!cancelled && body?.data) setGraveyard(body.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [id]);

  const projects = graveyard.projects ?? [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-10 sm:py-14">
      <header className="flex flex-col gap-5">
        <Link
          to="/explore"
          className="inline-flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6E726A] transition-colors hover:text-[#B3E378]"
        >
          <ArrowLeft size={14} />
          Back to explore
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3E378]">
              Graveyard
            </p>
            <h1 className="mt-2 font-serif text-4xl tracking-[-1px] text-[#ece8df] sm:text-5xl">
              {graveyard.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A3A89F]">
              {graveyard.description}
            </p>
          </div>

          <p className="font-mono text-xs text-[#6E726A]">
            {projects.length} {projects.length === 1 ? "grave" : "graves"}
          </p>
        </div>
      </header>

      <GraveyardVisualization projects={projects} />

      <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#6E726A]">
        Click a tombstone to visit the project
      </p>
    </main>
  );
}
