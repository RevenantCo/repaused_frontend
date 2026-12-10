import GraveyardComponent from "../../../components/Graveyard";
import { TombstoneComponent } from "../../../components/Tombstone";

const TOMBSTONES = [
  {
    title: "Hello, World",
    period: "2024 — 2024",
    resurrected: false,
    epitaph: '"It printed once. That was enough."',
    author: { initials: "PB", handle: "@pedro" },
    flowers: 0,
  },
  {
    title: "Tamagotchi.js",
    period: "2021 — 2023",
    resurrected: false,
    epitaph: '"It was going to be the next Notion. For pets."',
    author: { initials: "GW", handle: "@ghostwriter" },
    flowers: 2,
  },
  {
    title: "Weather or Not",
    period: "2023 — 2024",
    resurrected: false,
    epitaph: '"Accurate for exactly one neighbourhood."',
    author: { initials: "MK", handle: "@mika.codes" },
    flowers: 5,
  },
  {
    title: "The Great Refactor",
    period: "2022 — 2024",
    resurrected: false,
    epitaph: '"The old version still runs. Somehow."',
    author: { initials: "AR", handle: "@alexrivera" },
    flowers: 7,
  },
  {
    title: "Pixel Garden",
    period: "2020 — 2024",
    resurrected: true,
    epitaph: '"It came back. Nobody knows how."',
    author: { initials: "SL", handle: "@samluna" },
    flowers: 248,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-12 p-5">
      <section className="flex flex-col items-center gap-5">
        <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6E726A]">
          Tombstones — hover to bloom
        </h2>
        <div className="flex flex-wrap gap-5 items-end justify-center">
          {TOMBSTONES.map((project) => (
            <TombstoneComponent key={project.title} project={project} />
          ))}
        </div>
      </section>

      <section className="flex flex-col items-center gap-5">
        <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#6E726A]">
          Graveyards
        </h2>
        <div className="flex flex-wrap gap-5 items-center justify-center">
          <GraveyardComponent
            title="Hackathon Hauntings"
            description="Everything I built in 48 hours and never opened again. Sleep-deprived, over-scoped, beloved."
            owner={{ initials: "JD", handle: "johndoe" }}
            count={12}
          />
          <GraveyardComponent
            title="Weekend Experiments"
            description="Tiny ideas, questionable APIs, and a weather app that only worked in my neighborhood."
            owner={{ initials: "MK", handle: "mika.codes" }}
            count={7}
          />
          <GraveyardComponent
            title="The Great Refactor"
            description="A brave attempt to rewrite the whole stack before the deadline. The old version still runs."
            owner={{ initials: "AR", handle: "alexrivera" }}
            count={3}
          />
          <GraveyardComponent
            title="Pixel Art & Side Quests"
            description="Unfinished game worlds, handmade sprites, and one very ambitious inventory system."
            owner={{ initials: "SL", handle: "samluna" }}
            count={18}
          />
        </div>
      </section>
    </div>
  );
}
