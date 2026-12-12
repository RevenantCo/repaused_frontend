import { useEffect, useState } from "react";
import GraveyardComponent from "../../../components/Graveyard";
import { getGraveyards } from "../../../services/graveyard";

// Kept for local POC; the page starts empty and only renders API data.
// eslint-disable-next-line no-unused-vars
const MOCK_GRAVEYARDS = [
  {
    _id: "1",
    title: "Hackathon Hauntings",
    description: "Everything I built in 48 hours and never opened again. Sleep-deprived, over-scoped, beloved.",
    count: 6,
  },
  {
    _id: "2",
    title: "Weekend Experiments",
    description: "Tiny ideas, questionable APIs, and a weather app that only worked in my neighborhood.",
    count: 7,
  },
  {
    _id: "3",
    title: "The Great Refactor",
    description: "A brave attempt to rewrite the whole stack before the deadline. The old version still runs.",
    count: 3,
  },
  {
    _id: "4",
    title: "Pixel Art & Side Quests",
    description: "Unfinished game worlds, handmade sprites, and one very ambitious inventory system.",
    count: 18,
  },
];

function ownerFromTitle(title) {
  return {
    initials: title.slice(0, 2).toUpperCase(),
    handle: title.split(" ")[0].toLowerCase(),
  };
}

export default function Explore() {
  const [graveyards, setGraveyards] = useState([]);

  useEffect(() => {
    let cancelled = false;

    getGraveyards()
      .then((body) => {
        if (!cancelled && body?.data?.length) setGraveyards(body.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-12 p-5">
      <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6E726A]">
        Explore graveyards
      </h2>
      <div className="flex flex-wrap gap-5 items-center justify-center">
        {graveyards.map((graveyard) => (
          <GraveyardComponent
            key={graveyard._id}
            id={graveyard._id}
            title={graveyard.title}
            description={graveyard.description}
            owner={graveyard.owner ?? ownerFromTitle(graveyard.title)}
            count={graveyard.count ?? 0}
          />
        ))}
      </div>
    </div>
  );
}
