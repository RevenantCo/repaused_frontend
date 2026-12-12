import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getGraveyardById } from "../../../services/graveyard";
import { TombstoneComponent } from "../../../components/Tombstone";

// Mock data, used while the backend is not running (POC).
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

function toTombstoneProject(project) {
  return {
    title: project.name,
    period: "",
    resurrected: false,
    epitaph: project.epitaph ?? "",
  };
}

export default function Graveyard() {
  const { id } = useParams();
  const [graveyard, setGraveyard] = useState([]);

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

  return (
    <div className="flex flex-col gap-12 p-5">
      <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6E726A]">
        Graveyard
      </h2>
      <div className="flex flex-col items-center gap-2.5">
        <h1 className="text-2xl font-bold">{graveyard.title}</h1>
        <p className="text-sm text-[#A3A89F]">{graveyard.description}</p>
      </div>
      <div className="flex flex-wrap gap-5 items-end justify-center">
        {graveyard.projects.map((project) => (
          <TombstoneComponent
            key={project._id}
            project={toTombstoneProject(project)}
          />
        ))}
      </div>
    </div>
  );
}
